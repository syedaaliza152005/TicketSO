
import { useEffect, useState } from 'react';
import CustomerNavbar from '../../components/customer/CustomerNavbar.jsx';
import StatsCard from '../../components/common/StatsCard.jsx';
import TicketCard from '../../components/common/TicketCard.jsx';
import { Link } from 'react-router-dom';

function CustomerDashboard() {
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
    <div className="customer-layout customer-dashboard-page">

      <CustomerNavbar />

      <main className="dashboard-main customer-dashboard-main">

        <div className="dashboard-header customer-dashboard-header">
          <div>
            <p className="eyebrow">CUSTOMER PORTAL</p>
            <h1>Welcome Back!</h1>
            <p>
              Track your support requests and stay updated on their progress.
            </p>
          </div>

          <Link to="/customer/new" className="btn customer-raise-btn">
            + Raise a Ticket
          </Link>
        </div>

        {loading && (
          <div className="customer-message">
            Loading your dashboard...
          </div>
        )}

        {error && (
          <div className="customer-message customer-error">
            {error}
          </div>
        )}

        {!loading && !error && (
          <>
            <div className="grid customer-dashboard-grid">
              <StatsCard label="Total Tickets" value={tickets.length} />
              <StatsCard label="Open Tickets" value={open} />
              <StatsCard label="In Progress" value={inProgress} />
              <StatsCard label="Resolved" value={resolved} />
            </div>

            <div className="section-heading customer-dashboard-section-heading">
              <div>
                <h2>Recent Tickets</h2>
                <p>Keep track of your latest support requests.</p>
              </div>

              <Link to="/customer/tickets">
                View All Tickets →
              </Link>
            </div>

            <div className="grid customer-recent-grid">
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
                <div className="customer-empty-state">
                  <img
                    src="/images/ticketbox.png"
                    alt="Empty support ticket box"
                    className="customer-empty-image"
                  />

                  <h3>No tickets yet</h3>

                  <p>
                    Your support requests will appear here once you raise a ticket.
                  </p>

                  <Link to="/customer/new" className="customer-empty-link">
                    Create your first ticket →
                  </Link>
                </div>
              )}
            </div>
          </>
        )}

      </main>
    </div>
  );
}

export default CustomerDashboard;
