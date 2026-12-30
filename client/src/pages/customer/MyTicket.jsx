
import { useState } from 'react';
import CustomerNavbar from '../../components/customer/CustomerNavbar.jsx';
import TicketCard from '../../components/common/TicketCard.jsx';

function MyTickets({ tickets = [] }) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');

  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch = ticket.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      status === 'All' || ticket.status === status;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="customer-layout">
      <CustomerNavbar />

      <main className="dashboard-main">
        <div className="dashboard-header">
          <div>
            <p className="eyebrow">CUSTOMER PORTAL</p>
            <h1>My Tickets</h1>
            <p>View and track all your support requests.</p>
          </div>
        </div>

        <section className="ticket-filters">
          <input
            type="text"
            placeholder="Search tickets..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option>All</option>
            <option>Open</option>
            <option>In Progress</option>
            <option>Resolved</option>
          </select>
        </section>

        <section className="ticket-list">
          {filteredTickets.length > 0 ? (
            filteredTickets.map((ticket) => (
              <TicketCard
                key={ticket.id}
                id={ticket.id}
                title={ticket.title}
                status={ticket.status}
                priority={ticket.priority}
              />
            ))
          ) : (
            <div className="empty-state">
              <h3>No tickets found</h3>
              <p>Try changing your search or status filter.</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default MyTickets;
