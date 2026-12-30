
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';

import CustomerDashboard from './pages/customer/CustomerDashboard.jsx';
import MyTickets from './pages/customer/MyTickets.jsx';
import RaiseTicket from './pages/customer/RaiseTicket.jsx';
import TicketDetails from './pages/customer/TicketDetails.jsx';

import AgentDashboard from './pages/agent/AgentDashboard.jsx';
import AssignedTickets from './pages/agent/AssignedTickets.jsx';
import AgentTicketDetails from './pages/agent/AgentTicketDetails.jsx';

import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AllTickets from './pages/admin/AllTickets.jsx';
import ManageUsers from './pages/admin/ManageUsers.jsx';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* COMMON ROUTES */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* CUSTOMER ROUTES */}
        <Route path="/customer" element={<CustomerDashboard />} />
        <Route path="/customer/tickets" element={<MyTickets />} />
        <Route path="/customer/new" element={<RaiseTicket />} />
        <Route path="/customer/tickets/:id" element={<TicketDetails />} />

        {/* AGENT ROUTES */}
        <Route path="/agent" element={<AgentDashboard />} />
        <Route path="/agent/tickets" element={<AssignedTickets />} />
        <Route path="/agent/tickets/:id" element={<AgentTicketDetails />} />

        {/* ADMIN ROUTES */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/tickets" element={<AllTickets />} />
        <Route path="/admin/users" element={<ManageUsers />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
