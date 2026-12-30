
import { useNavigate } from 'react-router-dom';
import CustomerNavbar from '../../components/customer/CustomerNavbar.jsx';
import RaiseTicketForm from '../../components/customer/RaiseTicketForm.jsx';

function RaiseTicket() {
  const navigate = useNavigate();

  async function handleAdd(ticket) {
    const token = localStorage.getItem('token');

    if (!token) {
      throw new Error('Please login first.');
    }

    const response = await fetch('http://localhost:5000/api/tickets/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(ticket)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to create ticket');
    }

    alert('Ticket submitted successfully!');
    navigate('/customer/tickets');
  }

  return (
    <div className="customer-layout customer-raise-page">

      <CustomerNavbar />

      <main className="dashboard-main customer-raise-main">

        <div className="raise-page-heading">
          <p className="eyebrow">CUSTOMER PORTAL</p>
          <h1>Raise a Ticket</h1>
          <p>
            Tell us what went wrong. Our support team is here to help.
          </p>
        </div>

        <div className="raise-form-wrapper">
          <RaiseTicketForm onAdd={handleAdd} />
        </div>

      </main>
    </div>
  );
}

export default RaiseTicket;
