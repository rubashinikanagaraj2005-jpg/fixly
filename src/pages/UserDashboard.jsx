import { useEffect, useState } from 'react';
import api from '../services/api';
import { clearAuthData, getAuthData } from '../utils/auth';
import DarkModeToggle from '../components/DarkModeToggle';

const categories = ['Software', 'Hardware', 'Network', 'Other'];
const priorities = ['Low', 'Medium', 'High'];
const statuses = ['Open', 'In Progress', 'Resolved', 'Closed'];

const UserDashboard = () => {
  const auth = getAuthData();
  const [tickets, setTickets] = useState([]);
  const [filters, setFilters] = useState({ status: '', priority: '', search: '' });
  const [form, setForm] = useState({ title: '', description: '', category: 'Software', priority: 'Low' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchTickets = async () => {
    try {
      const query = new URLSearchParams(filters).toString();
      const response = await api.get(`/tickets?${query}`);
      setTickets(response.data);
    } catch (err) {
      setError('Unable to load tickets');
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [filters]);

  const handleCreateTicket = async (event) => {
    event.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);

    try {
      await api.post('/tickets', form);
      setMessage('Ticket created successfully');
      setForm({ title: '', description: '', category: 'Software', priority: 'Low' });
      fetchTickets();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create ticket');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = () => {
    clearAuthData();
    window.location.href = '/login';
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950">
      <div className="mx-auto flex min-h-screen max-w-[1400px] flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white/80 px-6 py-5 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-sky-600">Support Portal</p>
              <h1 className="text-3xl font-semibold text-slate-900 dark:text-slate-100">Welcome, {auth.user.name}</h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Submit a new ticket or review your open issues.</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <DarkModeToggle />
              <button
                onClick={handleSignOut}
                className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-slate-200"
              >
                Sign Out
              </button>
            </div>
          </div>
        </header>

        <div className="grid gap-6 xl:grid-cols-[0.95fr_1.2fr]">
          <section className="rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">New Ticket</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Raise an issue and notify support.</p>
              </div>
            </div>
            {message && <div className="mb-4 rounded-2xl bg-emerald-100 p-4 text-sm text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">{message}</div>}
            {error && <div className="mb-4 rounded-2xl bg-rose-100 p-4 text-sm text-rose-700 dark:bg-rose-900/40 dark:text-rose-200">{error}</div>}
            <form className="space-y-4" onSubmit={handleCreateTicket}>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Issue Title</span>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    placeholder="Example: Software installation issue"
                    required
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Category</span>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="block">
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Issue Description</span>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="mt-2 min-h-[140px] w-full rounded-3xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  placeholder="Describe your issue in detail"
                  required
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Priority</span>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  >
                    {priorities.map((priority) => (
                      <option key={priority} value={priority}>{priority}</option>
                    ))}
                  </select>
                </label>
                <div className="flex items-end">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-2xl bg-sky-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-400"
                  >
                    {loading ? 'Submitting...' : 'Submit Ticket'}
                  </button>
                </div>
              </div>
            </form>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
            <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">My Tickets</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Track status and priority for all your requests.</p>
              </div>
              <div className="grid w-full gap-3 sm:w-auto sm:grid-cols-3">
                <select
                  value={filters.status}
                  onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))}
                  className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  <option value="">All Status</option>
                  {statuses.map((value) => (
                    <option key={value} value={value}>{value}</option>
                  ))}
                </select>
                <select
                  value={filters.priority}
                  onChange={(e) => setFilters((prev) => ({ ...prev, priority: e.target.value }))}
                  className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  <option value="">All Priority</option>
                  {priorities.map((value) => (
                    <option key={value} value={value}>{value}</option>
                  ))}
                </select>
                <input
                  type="text"
                  value={filters.search}
                  onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                  placeholder="Search tickets"
                  className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
            </div>
            <div className="space-y-4">
              {tickets.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-300 p-6 text-center text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  No tickets found.
                </div>
              ) : (
                tickets.map((ticket) => (
                  <article key={ticket._id} className="rounded-3xl border border-slate-200 bg-slate-50 p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
                    <div className="flex flex-col gap-2 sm:flex-row sm:justify-between sm:items-start">
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{ticket.title}</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{ticket.category} • {ticket.priority} priority</p>
                      </div>
                      <span className="inline-flex rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">{ticket.status}</span>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{ticket.description}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                      <span>Submitted {new Date(ticket.createdAt).toLocaleDateString()}</span>
                      <span>Assigned: {ticket.assignedTo || 'Unassigned'}</span>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
