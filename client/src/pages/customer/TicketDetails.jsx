
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import CustomerNavbar from '../../components/customer/CustomerNavbar.jsx';

function TicketDetails() {
  const { id } = useParams();

  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');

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

      setTicket(data.ticket || data);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTicket();
  }, [id]);

  async function handleReply(e) {
    e.preventDefault();

    if (!reply.trim()) {
      setMessage('Please enter a reply.');
      return;
    }

    try {
      setSending(true);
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
        throw new Error(data.message || 'Could not send reply');
      }

      setReply('');
      setMessage('Your reply has been sent successfully!');
      await fetchTicket();

    } catch (err) {
      setMessage(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="customer-layout customer-details-page">

      <CustomerNavbar />

      <main className="dashboard-main customer-details-main">

        <Link to="/customer/tickets" className="details-back-link">
          ← Back to My Tickets
        </Link>

        {loading && (
          <div className="customer-message">
            Loading ticket details...
          </div>
        )}

        {error && (
          <div className="customer-message customer-error">
            {error}
          </div>
        )}

        {!loading && !error && ticket && (
          <>
            <div className="customer-details-header">
              <div>
                <p className="eyebrow">CUSTOMER PORTAL / TICKET DETAILS</p>
                <h1>{ticket.title}</h1>
                <p className="ticket-reference">
                  Ticket ID: #{ticket._id}
                </p>
              </div>

              <span
                className={`details-status status-${ticket.status
                  .toLowerCase()
                  .replaceAll(' ', '-')}`}
              >
                {ticket.status}
              </span>
            </div>

            <section className="customer-details-card">
              <div className="customer-card-heading">
                <div>
                  <h2>Complaint Information</h2>
                  <p>Details about your submitted support request.</p>
                </div>
              </div>

              <div className="customer-details-grid">

                <div className="customer-detail-item">
                  <span>Category</span>
                  <strong>{ticket.category || 'Not specified'}</strong>
                </div>

                <div className="customer-detail-item">
                  <span>Priority</span>
                  <strong>{ticket.priority}</strong>
                </div>

                <div className="customer-detail-item">
                  <span>Current Status</span>
                  <strong>{ticket.status}</strong>
                </div>

              </div>

              <div className="customer-description-section">
                <h3>Issue Description</h3>
                <p>{ticket.description}</p>
              </div>
            </section>

            <section className="customer-details-card conversation-section">

              <div className="customer-card-heading">
                <div>
                  <h2>Conversation</h2>
                  <p>All responses related to your complaint.</p>
                </div>

                <span className="conversation-count">
                  {ticket.replies?.length || 0} Replies
                </span>
              </div>

              <div className="customer-conversation-list">
                {ticket.replies?.length > 0 ? (
                  ticket.replies.map((item, index) => (
                    <div
                      key={item._id || index}
                      className="customer-reply-card"
                    >
                      <div className="reply-card-top">
                        <strong>
                          {item.sender?.name || 'User'}
                        </strong>

                        <small>
                          {item.date
                            ? new Date(item.date).toLocaleString()
                            : ''}
                        </small>
                      </div>

                      <p>{item.message}</p>
                    </div>
                  ))
                ) : (
                  <div className="customer-no-replies">
                    <h3>No replies yet</h3>
                    <p>
                      Our support team will respond to your request here.
                    </p>
                  </div>
                )}
              </div>

              <form
                className="customer-reply-form"
                onSubmit={handleReply}
              >
                <h3>Write a Response</h3>
                <p>Have something to add? Send a message to our support team.</p>

                <textarea
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Write your response here..."
                  rows="5"
                  required
                />

                {message && (
                  <p className="customer-reply-message">
                    {message}
                  </p>
                )}

                <button type="submit" disabled={sending}>
                  {sending ? 'Sending...' : 'Send Reply →'}
                </button>
              </form>

            </section>
          </>
        )}

      </main>
    </div>
  );
}

export default TicketDetails;
