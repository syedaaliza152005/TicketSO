
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AgentNavbar from '../../components/agent/AgentNavbar.jsx';

function AssignedTickets() {
  const [tickets, setTickets] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [priority, setPriority] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchAssignedTickets() {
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
          throw new Error(data.message || 'Failed to fetch assigned tickets');
        }

        setTickets(data.tickets || []);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchAssignedTickets();
  }, []);

  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = (ticket.title || '')
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      status === 'All' || ticket.status === status;

    const matchesPriority =
      priority === 'All' || ticket.priority === priority;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  return (
    <div className="agent-layout agent-assigned-page">

      <AgentNavbar />

      <main className="agent-main agent-assigned-main">

        <div className="agent-header agent-assigned-header">
          <div>
            <p className="agent-eyebrow">AGENT PORTAL</p>
            <h1>Assigned Tickets</h1>
            <p>
              View, track and manage the support tickets assigned to you.
            </p>
          </div>

          <Link to="/agent" className="agent-back-link">
            ← Back to Dashboard
          </Link>
        </div>

        <section className="agent-filter-panel">

          <div className="agent-filter-heading">
            <div>
              <h2>Find Your Tickets</h2>
              <p>Search and filter your assigned support requests.</p>
            </div>
          </div>

          <div className="agent-filters">

            <div className="agent-filter-search">
              <label>Search</label>
              <input
                type="text"
                placeholder="Search tickets by title..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <div className="agent-filter-field">
              <label>Status</label>
              <select
                value={status}
                onChange={e => setStatus(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>

            <div className="agent-filter-field">
              <label>Priority</label>
              <select
                value={priority}
                onChange={e => setPriority(e.target.value)}
              >
                <option value="All">All Priorities</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>

          </div>

          <button
            type="button"
            className="agent-clear-filters"
            onClick={() => {
              setSearch('');
              setStatus('All');
              setPriority('All');
            }}
          >
            Clear Filters
          </button>

        </section>

        <section className="agent-ticket-results">

          <div className="agent-results-heading">
            <div>
              <h2>Your Assigned Tickets</h2>
              <p>Review customer requests and their current progress.</p>
            </div>

            <span className="agent-ticket-count">
              {filteredTickets.length} Tickets
            </span>
          </div>

          {loading && (
            <div className="agent-list-message">
              Loading assigned tickets...
            </div>
          )}

          {error && (
            <div className="agent-list-message agent-list-error">
              {error}
            </div>
          )}

          {!loading && !error && (
            filteredTickets.length > 0 ? (
              <div className="agent-assigned-list">

                {filteredTickets.map(ticket => (
                  <div className="agent-assigned-card" key={ticket._id}>

                    <div className="agent-ticket-info">
                      <span className="agent-ticket-id">
                        Ticket #{ticket._id}
                      </span>

                      <h3>{ticket.title}</h3>

                      <p>
                        Category: {ticket.category || 'Not specified'}
                      </p>
                    </div>

                    <div className="agent-ticket-actions">

                      <span
                        className={`agent-ticket-status status-${ticket.status
                          .toLowerCase()
                          .replaceAll(' ', '-')}`}
                      >
                        {ticket.status}
                      </span>

                      <span
                        className={`agent-ticket-priority priority-${ticket.priority.toLowerCase()}`}
                      >
                        {ticket.priority} Priority
                      </span>

                      <Link
                        to={`/agent/tickets/${ticket._id}`}
                        className="agent-view-link"
                      >
                        View Details →
                      </Link>

                    </div>

                  </div>
                ))}

              </div>
            ) : (
              <div className="agent-empty-state">
                <h3>No tickets found</h3>
                <p>
                  No tickets match your current search or filters.
                  Try changing your filters.
                </p>
              </div>
            )
          )}

        </section>

      </main>
    </div>
  );
}

export default AssignedTickets;
