
import { Link, useLocation } from 'react-router-dom';

function CustomerNavbar() {
  const location = useLocation();

  const links = [
    { name: 'Dashboard', path: '/customer' },
    { name: 'My Tickets', path: '/customer/tickets' },
    { name: 'Raise Ticket', path: '/customer/new' },
  ];

  return (
    <aside className="customer-sidebar">
      <Link to="/customer" className="sidebar-logo">
        TicketSO<span>.</span>
      </Link>

      <p className="sidebar-label">MENU</p>

      <nav className="sidebar-links">
        {links.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className={
              location.pathname === link.path
                ? 'sidebar-link active'
                : 'sidebar-link'
            }
          >
            {link.name}
          </Link>
        ))}
      </nav>

      <Link to="/" className="sidebar-logout">
        Logout
      </Link>
    </aside>
  );
}

export default CustomerNavbar;
