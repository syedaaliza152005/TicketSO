
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AdminNavbar from '../../components/admin/AdminNavbar.jsx';
import TicketCard from '../../components/common/TicketCard.jsx';

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend
} from 'recharts';

const COLORS = ['#8b5cf6', '#f59e0b', '#10b981', '#ef4444'];

function AdminDashboard() {
  const [tickets, setTickets] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const token = localStorage.getItem('token');

        if (!token) {
          throw new Error('Please login first.');
        }

        const headers = {
          Authorization: `Bearer ${token}`
        };

        const [ticketResponse, analyticsResponse] = await Promise.all([
          fetch('http://localhost:5000/api/tickets', { headers }),
          fetch('http://localhost:5000/api/analytics', { headers })
        ]);

        const ticketData = await ticketResponse.json();
        const analyticsData = await analyticsResponse.json();

        if (!ticketResponse.ok) {
          throw new Error(ticketData.message || 'Could not load tickets');
        }

        if (!analyticsResponse.ok) {
          throw new Error(analyticsData.message || 'Could not load analytics');
        }

        setTickets(ticketData.tickets || []);
        setAnalytics(analyticsData);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, []);

  const open = tickets.filter(t => t.status === 'Open').length;
  const inProgress = tickets.filter(t => t.status === 'In Progress').length;
  const resolved = tickets.filter(t => t.status === 'Resolved').length;

  const monthlyData = analytics?.monthlyTrends.map(item => ({
    month: new Date(
      item._id.year,
      item._id.month - 1
    ).toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
    tickets: item.count
  })) || [];

  const statusData = analytics?.statusDistribution.map(item => ({
    name: item._id,
    value: item.count
  })) || [];

  const categoryData = analytics?.categoryDistribution.map(item => ({
    category: item._id || 'Uncategorized',
    tickets: item.count
  })) || [];

  const agentData = analytics?.agentPerformance.map(item => ({
    name: item.name,
    assigned: item.assigned,
    resolved: item.resolved
  })) || [];

  return (
    <div className="admin-layout admin-dashboard-page">
      <AdminNavbar />

      <main className="admin-main admin-dashboard-main">

        <div className="admin-dashboard-header">
          <div>
            <p className="admin-dashboard-eyebrow">ADMIN PORTAL</p>
            <h1>Welcome Back, Admin</h1>
            <p>
              Here's an overview of your support platform and its activity.
            </p>
          </div>

          <Link to="/admin/tickets" className="admin-dashboard-button">
            View All Tickets →
          </Link>
        </div>

        {loading && (
          <div className="admin-dashboard-message">
            Loading dashboard...
          </div>
        )}

        {error && (
          <div className="admin-dashboard-error">{error}</div>
        )}

        {!loading && !error && analytics && (
          <>
            {/* TICKET STATISTICS */}
            <section className="admin-dashboard-stats">
              <div className="admin-stat-card">
                <span className="admin-stat-label">Total Tickets</span>
                <strong>{tickets.length}</strong>
                <small>All support requests</small>
              </div>

              <div className="admin-stat-card">
                <span className="admin-stat-label">Open Tickets</span>
                <strong>{open}</strong>
                <small>Awaiting action</small>
              </div>

              <div className="admin-stat-card">
                <span className="admin-stat-label">In Progress</span>
                <strong>{inProgress}</strong>
                <small>Currently being handled</small>
              </div>

              <div className="admin-stat-card">
                <span className="admin-stat-label">Resolved</span>
                <strong>{resolved}</strong>
                <small>Successfully completed</small>
              </div>
            </section>

            {/* ANALYTICS HEADING */}
            <section className="analytics-section">
              <div className="analytics-heading">
                <p className="admin-dashboard-eyebrow">PERFORMANCE INSIGHTS</p>
                <h2>Advanced Analytics</h2>
                <p>Understand ticket activity and support team performance.</p>
              </div>

              {/* MONTHLY TICKET TRENDS */}
              <div className="analytics-card analytics-wide">
                <h3>Monthly Ticket Trends</h3>
                <p>Tickets created over the last six months</p>

                <div className="analytics-chart">
                  {monthlyData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={monthlyData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="tickets"
                          stroke="#8b5cf6"
                          strokeWidth={3}
                          dot={{ r: 5 }}
                          activeDot={{ r: 7 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="analytics-empty">No monthly data available yet.</p>
                  )}
                </div>
              </div>

              <div className="analytics-grid">

                {/* STATUS DISTRIBUTION */}
                <div className="analytics-card">
                  <h3>Ticket Status Distribution</h3>
                  <p>Current distribution of support tickets</p>

                  <div className="analytics-chart">
                    {statusData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={statusData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            outerRadius={90}
                            label
                          >
                            {statusData.map((entry, index) => (
                              <Cell
                                key={entry.name}
                                fill={COLORS[index % COLORS.length]}
                              />
                            ))}
                          </Pie>
                          <Tooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <p className="analytics-empty">No status data available.</p>
                    )}
                  </div>
                </div>

                {/* CATEGORY DISTRIBUTION */}
                <div className="analytics-card">
                  <h3>Complaint Categories</h3>
                  <p>Most common customer complaints</p>

                  <div className="analytics-chart">
                    {categoryData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={categoryData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="category" />
                          <YAxis allowDecimals={false} />
                          <Tooltip />
                          <Bar
                            dataKey="tickets"
                            fill="#8b5cf6"
                            radius={[6, 6, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <p className="analytics-empty">No category data available.</p>
                    )}
                  </div>
                </div>

                {/* AGENT PERFORMANCE */}
                <div className="analytics-card analytics-wide">
                  <h3>Agent Performance</h3>
                  <p>Assigned tickets compared with resolved tickets</p>

                  <div className="analytics-chart">
                    {agentData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={agentData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis allowDecimals={false} />
                          <Tooltip />
                          <Legend />
                          <Bar
                            dataKey="assigned"
                            name="Assigned"
                            fill="#a78bfa"
                            radius={[5, 5, 0, 0]}
                          />
                          <Bar
                            dataKey="resolved"
                            name="Resolved"
                            fill="#10b981"
                            radius={[5, 5, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <p className="analytics-empty">No agent data available.</p>
                    )}
                  </div>
                </div>

              </div>

              {/* RESOLUTION TIME */}
              <div className="analytics-card resolution-card">
                <div>
                  <h3>Average Resolution Time</h3>
                  <p>Approximate time taken to resolve tickets</p>
                </div>

                <strong>
                  {analytics.resolutionStats.averageHours
                    ? `${analytics.resolutionStats.averageHours.toFixed(1)} hours`
                    : '0 hours'}
                </strong>

                <small>
                  Based on {analytics.resolutionStats.resolvedCount} resolved tickets
                </small>
              </div>

            </section>

            {/* RECENT TICKETS */}
            <section className="admin-dashboard-section">
              <div className="admin-dashboard-section-heading">
                <div>
                  <h2>Recent Tickets</h2>
                  <p>Monitor the latest customer support requests.</p>
                </div>

                <Link to="/admin/tickets">
                  View All Tickets →
                </Link>
              </div>

              <div className="admin-dashboard-ticket-list">
                {tickets.length > 0 ? (
                  tickets.slice(0, 5).map(ticket => (
                    <TicketCard
                      key={ticket._id}
                      id={ticket._id}
                      title={ticket.title}
                      status={ticket.status}
                      priority={ticket.priority}
                    />
                  ))
                ) : (
                  <div className="admin-dashboard-empty">
                    <h3>No tickets available</h3>
                    <p>New customer requests will appear here.</p>
                  </div>
                )}
              </div>
            </section>
          </>
        )}

      </main>
    </div>
  );
}

export default AdminDashboard;
