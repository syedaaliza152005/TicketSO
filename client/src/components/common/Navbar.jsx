import { Link } from 'react-router-dom';

function Navbar() {
  return (
    <nav className="navbar">
      <Link to="/" className="logo"><h2>TicketSO</h2></Link>
      <div>
        <Link to="/login" className="btn-light">Login</Link>
        <Link to="/register" className="btn">Register</Link>
      </div>
    </nav>
  );
}

export default Navbar;