
import { Link } from 'react-router-dom';

function TicketCard({ title, status, priority, id }) {
  console.log("TicketCard props:", { id, title, status, priority });

  return (
    <div className="ticket-card">
      <div>
        <span className="ticket-id">Ticket #{id}</span>
        <h3>{title}</h3>
      </div>

      <div className="ticket-meta">
        <span className={`status ${status.toLowerCase().replaceAll(' ', '-')}`}>
          {status}
        </span>

        <span className={`priority ${priority.toLowerCase()}`}>
          {priority} Priority
        </span>

        {id !== undefined && id !== null ? (
          <Link to={`/customer/tickets/${id}`} className="ticket-view">
            View Details →
          </Link>
        ) : (
          <span>Ticket ID missing</span>
        )}
      </div>
    </div>
  );
}

export default TicketCard;
