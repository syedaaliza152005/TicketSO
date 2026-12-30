
import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import AgentNavbar from '../../components/agent/AgentNavbar.jsx';

function AgentTicketDetails() {
  const { id } = useParams();

  const [ticket, setTicket] = useState(null);
  const [newStatus, setNewStatus] = useState('Open');
  const [reply, setReply] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const token = localStorage.getItem('token');

  async function fetchTicket() {
    try {
      const response = await fetch(
        `http://localhost:5000/api/tickets/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch ticket');
      }

      const fetchedTicket = data.ticket || data;

      setTicket(fetchedTicket);
      setNewStatus(fetchedTicket.status);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTicket();
  }, [id]);

  async function handleUpdate() {
    try {
      setSaving(true);
      setError('');
      setMessage('');

      const response = await fetch(
        `http://localhost:5000/api/tickets/update-status/${id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status: newStatus })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update status');
      }

      await fetchTicket();
      setMessage('Ticket status updated successfully!');

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleReply(e) {
    e.preventDefault();

    if (!reply.trim()) {
      setError('Please enter a response before sending.');
      return;
    }

    try {
      setSaving(true);
      setError('');
      setMessage('');

      const response = await fetch(
        `http://localhost:5000/api/tickets/reply/${id}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ message: reply.trim() })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to send reply');
      }

      setReply('');
      await fetchTicket();
      setMessage('Your reply has been added successfully!');

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="agent-layout agent-detail-page">
        <AgentNavbar />
        <main className="agent-main agent-detail-main">
          <p className="agent-detail-loading">Loading ticket details...</p>
        </main>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="agent-layout agent-detail-page">
        <AgentNavbar />
        <main className="agent-main agent-detail-main">
          <div className="agent-detail-empty">
            <h2>Ticket not found</h2>
            <p>{error || 'Unable to load this ticket.'}</p>
            <Link to="/agent/tickets">Back to Assigned Tickets</Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="agent-layout agent-detail-page">

      <AgentNavbar />

      <main className="agent-main agent-detail-main">

        <Link to="/agent/tickets" className="agent-detail-back">
          ← Back to Assigned Tickets
        </Link>

        <div className="agent-detail-header">
          <div>
            <p className="agent-eyebrow">
              AGENT PORTAL / TICKET DETAILS
            </p>

            <h1>{ticket.title}</h1>

            <p className="agent-detail-id">
              Ticket ID: #{ticket._id}
            </p>
          </div>

          <span className={`agent-detail-status status-${ticket.status.toLowerCase().replaceAll(' ', '-')}`}>
            {ticket.status}
          </span>
        </div>

        {error && (
          <div className="agent-detail-error">{error}</div>
        )}

        {message && (
          <div className="agent-detail-success">{message}</div>
        )}

        <section className="agent-detail-card">

          <div className="agent-detail-card-heading">
            <h2>Complaint Information</h2>
            <p>Details about the customer's support request.</p>
          </div>

          <div className="agent-detail-grid">

            <div>
              <span>Category</span>
              <strong>{ticket.category || 'Not specified'}</strong>
            </div>

            <div>
              <span>Priority</span>
              <strong>{ticket.priority}</strong>
            </div>

            <div>
              <span>Current Status</span>
              <strong>{ticket.status}</strong>
            </div>

          </div>

          <div className="agent-description">
            <h3>Customer Complaint</h3>
            <p>{ticket.description || 'No description provided.'}</p>
          </div>

        </section>

        <section className="agent-update-card">

          <div className="agent-detail-card-heading">
            <h2>Manage Ticket Status</h2>
            <p>Update the progress of this support request.</p>
          </div>

          <div className="agent-status-controls">

            <div>
              <label htmlFor="ticket-status">Select New Status</label>

              <select
                id="ticket-status"
                value={newStatus}
                onChange={e => setNewStatus(e.target.value)}
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>

            <button
              className="agent-save-status"
              onClick={handleUpdate}
              disabled={saving || newStatus === ticket.status}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>

          </div>

        </section>

        <section className="agent-replies-card">

          <div className="agent-detail-card-heading">
            <h2>Customer Conversation</h2>
            <p>View and respond to messages about this complaint.</p>
          </div>

          <div className="agent-replies-list">

            {ticket.replies?.length > 0 ? (
              ticket.replies.map((item, index) => (
                <div className="agent-reply" key={item._id || index}>

                  <div className="agent-reply-heading">
                    <strong>
                      {item.sender?.name || item.sender || 'User'}
                    </strong>

                    <span>
                      {item.date
                        ? new Date(item.date).toLocaleString()
                        : ''}
                    </span>
                  </div>

                  <p>{item.message}</p>

                </div>
              ))
            ) : (
              <p className="agent-no-replies">
                No replies yet. Start the conversation below.
              </p>
            )}

          </div>

          <form className="agent-reply-form" onSubmit={handleReply}>

            <label htmlFor="agent-reply">Write a Response</label>

            <textarea
              id="agent-reply"
              rows="4"
              placeholder="Write your response to the customer..."
              value={reply}
              onChange={e => setReply(e.target.value)}
              required
            />

            <button type="submit" disabled={saving}>
              {saving ? 'Sending...' : 'Send Reply'}
            </button>

          </form>

        </section>

      </main>
    </div>
  );
}

export default AgentTicketDetails;
