import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import api from '../services/api';
import { clearAuthData, getAuthData } from '../utils/auth';
import DarkModeToggle from '../components/DarkModeToggle';

const statusOptions = ['Open', 'In Progress', 'Resolved', 'Closed'];
const priorityOptions = ['Low', 'Medium', 'High'];
const COLORS = ['#38bdf8', '#818cf8', '#34d399', '#f97316'];

const AdminDashboard = () => {
  const auth = getAuthData();
  const [tickets, setTickets] = useState([]);
  const [filters, setFilters] = useState({ status: '', priority: '', search: '' });
  const [analytics, setAnalytics] = useState({ statusStats: [], priorityStats: [], categoryStats: [] });
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [assignValue, setAssignValue] = useState('');
  const [statusValue, setStatusValue] = useState('Open');

  const navigate = useNavigate();

  const fetchTickets = async () => {
    try {
      const query = new URLSearchParams(filters).toString();
      const response = await api.get(`/tickets?${query}`);
      setTickets(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const response = await api.get('/tickets/analytics');
      setAnalytics(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (!auth) {
      navigate('/login');
      return;
    }
    fetchTickets();
    fetchAnalytics();
  }, [filters]);

  const handleSignOut = () => {
    clearAuthData();
    window.location.href = '/login';
  };

  const handleStatusUpdate = async (ticketId) => {
    if (!ticketId) return;
    await api.put(`/tickets/${ticketId}/status`, { status: statusValue });
    fetchTickets();
    fetchAnalytics();
  };

  const handleAssign = async (ticketId) => {
    if (!ticketId) return;
    await api.put(`/tickets/${ticketId}/assign`, { assignedTo: assignValue });
    fetchTickets();
  };

  const formatChartData = (data) => data.map((item) => ({ name: item._id, value: item.count }));

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950">
      <div className="mx-auto flex min-h-screen max-w-[1600px] flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-sky-600">Admin Panel</p>
            <h1 className="text-3xl font-semibold text-slate-900 dark:text-slate-100">Welcome back, {auth.user.name}</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Manage all tickets, assign support, and monitor dashboard analytics.</p>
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
        </header>

        <section className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <article className="rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Ticket Analytics</h2>
            <div className="mt-6 grid gap-6 xl:grid-cols-2">
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950/80">
                <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Status Breakdown</h3>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={formatChartData(analytics.statusStats)} dataKey="value" nameKey="name" innerRadius={40} outerRadius={80} paddingAngle={4}>
                        {formatChartData(analytics.statusStats).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950/80">
                <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Priority Overview</h3>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={formatChartData(analytics.priorityStats)}>
                      <XAxis dataKey="name" stroke="#94a3b8" />
                      <YAxis stroke="#94a3b8" />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="value" fill="#38bdf8" radius={[10, 10, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </article>

          <article className="rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Quick Stats</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {[...statusOptions].map((status, index) => {
                const stat = analytics.statusStats.find((item) => item._id === status);
                return (
                  <div key={status} className="rounded-3xl bg-slate-50 p-5 dark:bg-slate-950/80">
                    <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{status}</p>
                    <p className="mt-3 text-3xl font-semibold text-slate-900 dark:text-slate-100">{stat?.count || 0}</p>
                  </div>
                );
              })}
            </div>
          </article>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Ticket Management</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Filter tickets and update status or assignment.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <select
                value={filters.status}
                onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))}
                className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="">All Status</option>
                {statusOptions.map((value) => (
                  <option key={value} value={value}>{value}</option>
                ))}
              </select>
              <select
                value={filters.priority}
                onChange={(e) => setFilters((prev) => ({ ...prev, priority: e.target.value }))}
                className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="">All Priority</option>
                {priorityOptions.map((value) => (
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
              <div className="rounded-3xl border border-dashed border-slate-300 p-8 text-center text-slate-500 dark:border-slate-700 dark:text-slate-400">
                No tickets match this filter.
              </div>
            ) : (
              tickets.map((ticket) => (
                <div key={ticket._id} className="rounded-3xl border border-slate-200 bg-slate-50 p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                        <span className="rounded-full bg-slate-200 px-3 py-1 dark:bg-slate-800">{ticket.category}</span>
                        <span className="rounded-full bg-slate-200 px-3 py-1 dark:bg-slate-800">{ticket.priority}</span>
                        <span className="rounded-full bg-slate-200 px-3 py-1 dark:bg-slate-800">{ticket.status}</span>
                      </div>
                      <h3 className="mt-3 text-xl font-semibold text-slate-900 dark:text-slate-100">{ticket.title}</h3>
                      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">{ticket.description}</p>
                      <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-500 dark:text-slate-400">
                        <span>Submitted: {new Date(ticket.createdAt).toLocaleDateString()}</span>
                        <span>Author: {ticket.author?.name || 'Unknown'}</span>
                        <span>Assigned: {ticket.assignedTo || 'Unassigned'}</span>
                      </div>
                    </div>
                    <div className="flex min-w-[230px] flex-col gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950/90">
                      <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Update Status</label>
                      <select
                        value={statusValue}
                        onChange={(e) => setStatusValue(e.target.value)}
                        className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      >
                        {statusOptions.map((value) => (
                          <option key={value} value={value}>{value}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => handleStatusUpdate(ticket._id)}
                        className="rounded-2xl bg-sky-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-sky-700"
                      >
                        Save Status
                      </button>
                      <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Assign Staff</label>
                      <input
                        type="text"
                        value={selectedTicket?.id === ticket._id ? assignValue : ''}
                        onChange={(e) => {
                          setSelectedTicket({ id: ticket._id });
                          setAssignValue(e.target.value);
                        }}
                        placeholder="Support staff name"
                        className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      />
                      <button
                        onClick={() => handleAssign(ticket._id)}
                        className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 dark:bg-sky-600 dark:hover:bg-sky-500"
                      >
                        Assign Ticket
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default AdminDashboard;
