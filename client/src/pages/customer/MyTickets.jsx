
import { useEffect, useState } from 'react';
import CustomerNavbar from '../../components/customer/CustomerNavbar.jsx';
import TicketCard from '../../components/common/TicketCard.jsx';
import { Link } from 'react-router-dom';

function MyTickets() {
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
          `http://localhost:5000/api/tickets/customer/${user.id}`,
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
    <div className="customer-layout customer-tickets-page">

      <CustomerNavbar />

      <main className="dashboard-main customer-tickets-main">

        <div className="tickets-page-header">
          <div>
            <p className="eyebrow">CUSTOMER PORTAL</p>
            <h1>My Tickets</h1>
            <p>View and track all your support requests in one place.</p>
          </div>

          <Link to="/customer/new" className="btn customer-raise-btn">
            + Raise a Ticket
          </Link>
        </div>

        {!loading && !error && (
          <div className="tickets-summary">
            <div className="tickets-summary-item">
              <span>Total Tickets</span>
              <strong>{tickets.length}</strong>
            </div>

            <div className="tickets-summary-item">
              <span>Open</span>
              <strong>{open}</strong>
            </div>

            <div className="tickets-summary-item">
              <span>In Progress</span>
              <strong>{inProgress}</strong>
            </div>

            <div className="tickets-summary-item">
              <span>Resolved</span>
              <strong>{resolved}</strong>
            </div>
          </div>
        )}

        <div className="tickets-list-heading">
          <div>
            <h2>All Support Requests</h2>
            <p>Your submitted tickets and their latest status.</p>
          </div>
        </div>

        {loading && (
          <div className="customer-message">
            Loading your tickets...
          </div>
        )}

        {error && (
          <div className="customer-message customer-error">
            {error}
          </div>
        )}

        {!loading && !error && tickets.length === 0 && (
          <div className="tickets-empty-state">
            <h3>No tickets found</h3>
            <p>
              You haven't raised any support requests yet.
              Create your first ticket to get started.
            </p>
            <Link to="/customer/new" className="customer-raise-btn empty-ticket-btn">
              Raise Your First Ticket
            </Link>
          </div>
        )}

        {!loading && !error && tickets.length > 0 && (
          <div className="ticket-list customer-ticket-list">
            {tickets.map((ticket) => (
              <TicketCard
                key={ticket._id}
                id={ticket._id}
                title={ticket.title}
                status={ticket.status}
                priority={ticket.priority}
              />
            ))}
          </div>
        )}

      </main>
    </div>
  );
}

export default MyTickets;
