
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar.jsx';

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      alert('Login successful!');

      if (data.user.role === 'Customer') {
        navigate('/customer');
      } else if (data.user.role === 'Agent') {
        navigate('/agent');
      } else if (data.user.role === 'Admin') {
        navigate('/admin');
      } else {
        setError('Unknown user role');
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page auth-page">
      <Navbar />

      <main className="auth-main modern-auth-main">

        <div className="auth-illustration">
          <span className="auth-image-tag">WELCOME TO TICKETSO</span>

          <h1>
            We're here to
            <span> help you.</span>
          </h1>

          <p>
            Connect with your support team, manage requests
            and find solutions — all in one place.
          </p>

          <img
            src="/images/login.png"
            alt="Customer support agent working with a laptop"
          />

          <div className="auth-image-footer">
            <span>✦</span> Better support starts here.
          </div>
        </div>

        <form className="form auth-form modern-auth-form" onSubmit={handleLogin}>
          <span className="auth-form-tag">YOUR ACCOUNT</span>

          <h2>Welcome Back</h2>

          <p className="auth-subtitle">
            Login to access your TicketSO account.
          </p>

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && <p className="auth-error">{error}</p>}

          <button className="btn" type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>

          <p className="auth-switch">
            Don't have an account? <Link to="/register">Register</Link>
          </p>
        </form>

      </main>
    </div>
  );
}

export default Login;
