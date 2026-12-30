
import { Link, useLocation } from 'react-router-dom';

function AgentNavbar() {
  const location = useLocation();

  const links = [
    { name: 'Dashboard', path: '/agent' },
    { name: 'Assigned Tickets', path: '/agent/tickets' }
  ];

  return (
    <aside className="agent-sidebar">
      <Link to="/agent" className="agent-sidebar-logo">
        TicketSO<span>.</span>
      </Link>

      <p className="agent-sidebar-label">AGENT PORTAL</p>

      <nav className="agent-sidebar-links">
        {links.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className={
              location.pathname === link.path
                ? 'agent-sidebar-link active'
                : 'agent-sidebar-link'
            }
          >
            {link.name}
          </Link>
        ))}
      </nav>

      <Link to="/" className="agent-sidebar-logout">
        Logout
      </Link>
    </aside>
  );
}

export default AgentNavbar;
