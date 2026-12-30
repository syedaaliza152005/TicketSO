
import { useState, useEffect } from 'react';
import AdminNavbar from '../../components/admin/AdminNavbar.jsx';

function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('All');
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [newRole, setNewRole] = useState('Customer');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const token = localStorage.getItem('token');

  async function fetchUsers() {
    try {
      const response = await fetch('http://localhost:5000/api/auth/users', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not fetch users');
      }

      setUsers(data.users || []);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchUsers();
  }, []);

  async function handleAddUser(e) {
    e.preventDefault();
    setError('');

    try {
      setSaving(true);

      const response = await fetch(
        'http://localhost:5000/api/auth/create-user',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            password: 'Welcome123',
            role: newRole
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not add user');
      }

      alert('User created successfully! Temporary password: Welcome123');

      setName('');
      setEmail('');
      setNewRole('Customer');
      setShowForm(false);

      await fetchUsers();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleStatus(user) {
    const newStatus = user.status === 'Active' ? 'Inactive' : 'Active';

    try {
      setError('');

      const response = await fetch(
        `http://localhost:5000/api/auth/update-status/${user._id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status: newStatus })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not update status');
      }

      await fetchUsers();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(user) {
    const confirmed = window.confirm(
      `Are you sure you want to remove ${user.name}?`
    );

    if (!confirmed) return;

    try {
      setError('');

      const response = await fetch(
        `http://localhost:5000/api/auth/delete-user/${user._id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not delete user');
      }

      await fetchUsers();
    } catch (err) {
      setError(err.message);
    }
  }

  const filteredUsers = users.filter(user => {
    const matchesSearch =
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase());

    const matchesRole = role === 'All' || user.role === role;

    return matchesSearch && matchesRole;
  });

  const agents = users.filter(user => user.role === 'Agent').length;
  const customers = users.filter(user => user.role === 'Customer').length;
  const activeUsers = users.filter(user => user.status === 'Active').length;

  return (
    <div className="admin-layout">
      <AdminNavbar />

      <main className="admin-main admin-users-page">

        <div className="admin-users-header">
          <div>
            <p className="admin-eyebrow">ADMIN PORTAL</p>
            <h1>Manage Users</h1>
            <p>Manage customer and agent accounts from one place.</p>
          </div>

          <button
            className="admin-add-user-btn"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? 'Cancel' : '+ Add New User'}
          </button>
        </div>

        {error && (
          <div className="admin-users-error">
            {error}
          </div>
        )}

        {showForm && (
          <form className="admin-new-user-form" onSubmit={handleAddUser}>
            <div className="admin-form-heading">
              <h2>Create New Account</h2>
              <p>Add a customer or agent to your platform.</p>
            </div>

            <div className="admin-form-grid">
              <div>
                <label htmlFor="user-name">Full Name</label>
                <input
                  id="user-name"
                  type="text"
                  placeholder="Enter full name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label htmlFor="user-email">Email Address</label>
                <input
                  id="user-email"
                  type="email"
                  placeholder="Enter email address"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                />
              </div>

              <div>
                <label htmlFor="user-role">Account Role</label>
                <select
                  id="user-role"
                  value={newRole}
                  onChange={e => setNewRole(e.target.value)}
                >
                  <option value="Customer">Customer</option>
                  <option value="Agent">Agent</option>
                </select>
              </div>
            </div>

            <p className="admin-password-note">
              Temporary password: <strong>Welcome123</strong>
            </p>

            <button
              type="submit"
              className="admin-add-user-btn"
              disabled={saving}
            >
              {saving ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>
        )}

        <div className="admin-user-stats">
          <div className="admin-user-stat-card">
            <span>Total Users</span>
            <strong>{users.length}</strong>
            <small>All registered accounts</small>
          </div>

          <div className="admin-user-stat-card">
            <span>Customers</span>
            <strong>{customers}</strong>
            <small>Customer accounts</small>
          </div>

          <div className="admin-user-stat-card">
            <span>Agents</span>
            <strong>{agents}</strong>
            <small>Support team members</small>
          </div>

          <div className="admin-user-stat-card">
            <span>Active Users</span>
            <strong>{activeUsers}</strong>
            <small>Currently active accounts</small>
          </div>
        </div>

        <section className="admin-user-management">
          <div className="admin-user-management-heading">
            <div>
              <h2>Platform Users</h2>
              <p>Search and manage registered accounts.</p>
            </div>

            <span>{filteredUsers.length} users found</span>
          </div>

          <div className="admin-user-search">
            <div className="admin-user-search-input">
              <label htmlFor="user-search">Search Users</label>
              <input
                id="user-search"
                type="text"
                placeholder="Search by name or email..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <div className="admin-user-role-filter">
              <label htmlFor="role-filter">Filter by Role</label>
              <select
                id="role-filter"
                value={role}
                onChange={e => setRole(e.target.value)}
              >
                <option value="All">All Roles</option>
                <option value="Agent">Agents</option>
                <option value="Customer">Customers</option>
              </select>
            </div>
          </div>

          {loading ? (
            <p className="admin-users-loading">Loading users...</p>
          ) : (
            <div className="admin-managed-user-list">
              {filteredUsers.length > 0 ? (
                filteredUsers.map(user => (
                  <div className="admin-managed-user-card" key={user._id}>
                    <div className="admin-managed-user-info">
                      <div className="admin-managed-avatar">
                        {user.name.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <h3>{user.name}</h3>
                        <p>{user.email}</p>
                      </div>
                    </div>

                    <div className="admin-managed-user-actions">
                      <span className={`admin-role ${user.role.toLowerCase()}`}>
                        {user.role}
                      </span>

                      <span className={`admin-user-status ${user.status.toLowerCase()}`}>
                        {user.status}
                      </span>

                      <button
                        className="admin-manage-status-btn"
                        onClick={() => handleToggleStatus(user)}
                      >
                        {user.status === 'Active' ? 'Deactivate' : 'Activate'}
                      </button>

                      <button
                        className="admin-manage-delete-btn"
                        onClick={() => handleDelete(user)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="admin-users-empty">
                  <h3>No users found</h3>
                  <p>Try changing your search or role filter.</p>
                </div>
              )}
            </div>
          )}
        </section>

      </main>
    </div>
  );
}

export default ManageUsers;
