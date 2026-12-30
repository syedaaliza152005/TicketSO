
import { useState, useEffect } from 'react';
import AdminNavbar from '../../components/admin/AdminNavbar.jsx';

function AllTickets() {
  const [tickets, setTickets] = useState([]);
  const [agents, setAgents] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [priority, setPriority] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [assigning, setAssigning] = useState('');

  const token = localStorage.getItem('token');

  async function fetchData() {
    try {
      setError('');

      const headers = {
        Authorization: `Bearer ${token}`
      };

      const [ticketResponse, agentResponse] = await Promise.all([
        fetch('http://localhost:5000/api/tickets', { headers }),
        fetch('http://localhost:5000/api/auth/agents', { headers })
      ]);

      const ticketData = await ticketResponse.json();
      const agentData = await agentResponse.json();

      if (!ticketResponse.ok) {
        throw new Error(ticketData.message || 'Failed to fetch tickets');
      }

      if (!agentResponse.ok) {
        throw new Error(agentData.message || 'Failed to fetch agents');
      }

      setTickets(ticketData.tickets || []);
      setAgents(agentData.agents || []);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  async function handleAssign(ticketId, agentId) {
    if (!agentId) return;

    try {
      setAssigning(ticketId);
      setError('');

      const response = await fetch(
        `http://localhost:5000/api/tickets/assign/${ticketId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ agentId })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to assign agent');
      }

      await fetchData();

    } catch (err) {
      setError(err.message);
    } finally {
      setAssigning('');
    }
  }

  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch =
      ticket.title?.toLowerCase().includes(search.toLowerCase()) ||
      ticket._id?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      status === 'All' || ticket.status === status;

    const matchesPriority =
      priority === 'All' || ticket.priority === priority;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  function clearFilters() {
    setSearch('');
    setStatus('All');
    setPriority('All');
  }

  return (
    <div className="admin-layout admin-all-page">
      <AdminNavbar />

      <main className="admin-main admin-all-main">

        <div className="admin-all-header">
          <div>
            <p className="admin-all-eyebrow">ADMIN PORTAL</p>
            <h1>All Tickets</h1>
            <p>
              Manage customer requests, monitor progress and assign agents.
            </p>
          </div>

          <div className="admin-all-total">
            <span>Total Tickets</span>
            <strong>{tickets.length}</strong>
          </div>
        </div>

        <section className="admin-all-filter-card">

          <div className="admin-all-filter-heading">
            <div>
              <h2>Find Tickets</h2>
              <p>Search and filter support requests.</p>
            </div>

            <button
              type="button"
              className="admin-clear-filters"
              onClick={clearFilters}
            >
              Clear Filters
            </button>
          </div>

          <div className="admin-all-filters">

            <div className="admin-filter-search">
              <label htmlFor="ticket-search">Search</label>
              <input
                id="ticket-search"
                type="text"
                placeholder="Search by title or ticket ID..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="ticket-status-filter">Status</label>
              <select
                id="ticket-status-filter"
                value={status}
                onChange={e => setStatus(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>

            <div>
              <label htmlFor="ticket-priority-filter">Priority</label>
              <select
                id="ticket-priority-filter"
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
        </section>

        <section className="admin-all-results">

          <div className="admin-all-results-heading">
            <div>
              <h2>Platform Tickets</h2>
              <p>Review requests and manage agent assignments.</p>
            </div>

            <span>{filteredTickets.length} tickets found</span>
          </div>

          {loading && (
            <p className="admin-all-loading">Loading tickets...</p>
          )}

          {error && (
            <div className="admin-all-error">{error}</div>
          )}

          {!loading && !error && (
            <div className="admin-all-ticket-list">

              {filteredTickets.length > 0 ? (
                filteredTickets.map(ticket => (
                  <article className="admin-all-ticket-card" key={ticket._id}>

                    <div className="admin-all-ticket-info">

                      <span className="admin-all-ticket-id">
                        Ticket #{ticket._id}
                      </span>

                      <h3>{ticket.title}</h3>

                      <p>
                        Assigned to:
                        <strong>
                          {ticket.assignedAgent?.name || 'Not assigned'}
                        </strong>
                      </p>

                    </div>

                    <div className="admin-all-ticket-controls">

                      <div className="admin-all-badges">
                        <span className={`admin-all-status status-${ticket.status.toLowerCase().replaceAll(' ', '-')}`}>
                          {ticket.status}
                        </span>

                        <span className={`admin-all-priority priority-${ticket.priority.toLowerCase()}`}>
                          {ticket.priority} Priority
                        </span>
                      </div>

                      <div className="admin-all-assign">

                        <label htmlFor={`assign-${ticket._id}`}>
                          Assign Agent
                        </label>

                        <select
                          id={`assign-${ticket._id}`}
                          value={ticket.assignedAgent?._id || ''}
                          onChange={e => handleAssign(ticket._id, e.target.value)}
                          disabled={assigning === ticket._id}
                        >
                          <option value="">Select an agent</option>

                          {agents.map(agent => (
                            <option key={agent._id} value={agent._id}>
                              {agent.name}
                            </option>
                          ))}
                        </select>

                        {assigning === ticket._id && (
                          <small>Updating assignment...</small>
                        )}

                      </div>

                    </div>

                  </article>
                ))
              ) : (
                <div className="admin-all-empty">
                  <h3>No tickets found</h3>
                  <p>Try changing your search or filters.</p>
                  <button type="button" onClick={clearFilters}>
                    Clear Filters
                  </button>
                </div>
              )}

            </div>
          )}

        </section>

      </main>
    </div>
  );
}

export default AllTickets;
