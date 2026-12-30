
import { Link, useLocation } from 'react-router-dom';

function AdminNavbar() {
  const location = useLocation();

  const links = [
    { name: 'Dashboard', path: '/admin' },
    { name: 'All Tickets', path: '/admin/tickets' },
    { name: 'Manage Users', path: '/admin/users' }
  ];

  return (
    <aside className="admin-sidebar">
      <Link to="/admin" className="admin-sidebar-logo">
        TicketSO<span>.</span>
      </Link>

      <p className="admin-sidebar-label">ADMIN PORTAL</p>

      <nav className="admin-sidebar-links">
        {links.map(link => (
          <Link
            key={link.path}
            to={link.path}
            className={
              location.pathname === link.path
                ? 'admin-sidebar-link active'
                : 'admin-sidebar-link'
            }
          >
            {link.name}
          </Link>
        ))}
      </nav>

      <Link to="/" className="admin-sidebar-logout">
        Logout
      </Link>
    </aside>
  );
}

export default AdminNavbar;
