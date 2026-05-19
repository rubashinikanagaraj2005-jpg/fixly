export const saveAuthData = (token, user) => {
  localStorage.setItem('ticket_token', token);
  localStorage.setItem('ticket_user', JSON.stringify(user));
};

export const clearAuthData = () => {
  localStorage.removeItem('ticket_token');
  localStorage.removeItem('ticket_user');
};

export const getAuthData = () => {
  const token = localStorage.getItem('ticket_token');
  const user = localStorage.getItem('ticket_user');
  return token && user ? { token, user: JSON.parse(user) } : null;
};
