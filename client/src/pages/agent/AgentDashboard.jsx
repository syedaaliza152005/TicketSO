
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AgentNavbar from '../../components/agent/AgentNavbar.jsx';
import StatsCard from '../../components/common/StatsCard.jsx';
import TicketCard from '../../components/common/TicketCard.jsx';

function AgentDashboard() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchTickets() {
      try {
        const token = localStorage.getItem('token');
        const user = JSON.parse(localStorage.getItem('user') || 'null');

        if (!token || !user?.id) {
          throw new Error('Please login first.');
        }

        const response = await fetch(
          `http://localhost:5000/api/tickets/agent/${user.id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Failed to fetch tickets');
        }

        setTickets(data.tickets || []);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchTickets();
  }, []);

  const open = tickets.filter(t => t.status === 'Open').length;
  const inProgress = tickets.filter(t => t.status === 'In Progress').length;
  const resolved = tickets.filter(t => t.status === 'Resolved').length;

  return (
    <div className="agent-layout agent-dashboard-page">

      <AgentNavbar />

      <main className="agent-main agent-dashboard-main">

        <div className="agent-header agent-dashboard-header">
          <div>
            <p className="agent-eyebrow">AGENT PORTAL</p>
            <h1>Welcome, Agent!</h1>
            <p>
              Manage your assigned tickets and help customers resolve their issues.
            </p>
          </div>

          <Link to="/agent/tickets" className="btn agent-view-all-btn">
            View Assigned Tickets →
          </Link>
        </div>

        {loading && (
          <div className="agent-message">
            Loading your dashboard...
          </div>
        )}

        {error && (
          <div className="agent-message agent-error">
            {error}
          </div>
        )}

        {!loading && !error && (
          <>
            <div className="agent-stats-grid">
              <StatsCard
                label="Assigned Tickets"
                value={tickets.length}
              />

              <StatsCard
                label="Open Tickets"
                value={open}
              />

              <StatsCard
                label="In Progress"
                value={inProgress}
              />

              <StatsCard
                label="Resolved"
                value={resolved}
              />
            </div>

            <div className="agent-section-heading">
              <div>
                <h2>Recent Assigned Tickets</h2>
                <p>Stay updated on the latest customer requests.</p>
              </div>

              <Link to="/agent/tickets">
                View All Tickets →
              </Link>
            </div>

            <div className="agent-ticket-list">
              {tickets.length > 0 ? (
                tickets.slice(0, 3).map(ticket => (
                  <TicketCard
                    key={ticket._id}
                    id={ticket._id}
                    title={ticket.title}
                    status={ticket.status}
                    priority={ticket.priority}
                  />
                ))
              ) : (
                <div className="agent-empty-state">
                  <h3>No tickets assigned yet</h3>
                  <p>
                    Tickets assigned to you by the administrator
                    will appear here.
                  </p>
                </div>
              )}
            </div>
          </>
        )}

      </main>
    </div>
  );
}

export default AgentDashboard;
