const STORAGE_KEY = 'mock_users';

const delay = (ms) => new Promise((res) => setTimeout(res, ms));

const loadUsers = () => {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const admin = { _id: '1', name: 'Admin User', email: 'admin@example.com', password: 'admin123', role: 'Admin' };
    const user = { _id: '2', name: 'Test User', email: 'user@example.com', password: 'user123', role: 'User' };
    localStorage.setItem(STORAGE_KEY, JSON.stringify([admin, user]));
    return [admin, user];
  }
  try {
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
};

const saveUsers = (users) => localStorage.setItem(STORAGE_KEY, JSON.stringify(users));

const makeResponse = (user) => ({ data: { token: `mock-token-${user._id}-${Date.now()}`, user: { _id: user._id, name: user.name, email: user.email, role: user.role } } });

const login = async (email, password) => {
  await delay(300);
  const users = loadUsers();
  const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
  if (!found) {
    const err = new Error('Invalid credentials');
    err.response = { data: { message: 'Invalid email or password' } };
    throw err;
  }
  return makeResponse(found);
};

const register = async (name, email, password) => {
  await delay(400);
  const users = loadUsers();
  if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    const err = new Error('User exists');
    err.response = { data: { message: 'Email already registered' } };
    throw err;
  }
  const id = String(Date.now());
  const newUser = { _id: id, name, email, password, role: 'User' };
  users.push(newUser);
  saveUsers(users);
  return makeResponse(newUser);
};

export default { login, register };
