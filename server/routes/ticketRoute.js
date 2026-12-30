
const express = require('express');
const router = express.Router();

const mongoose = require('mongoose');
const Ticket = require('../models/Ticket');
const User = require('../models/User');

const { protect, authorize } = require('../middleware/authMiddleware');

// Helper: check whether a user can access a ticket
function canAccessTicket(ticket, user) {
    const customerId = ticket.customer?._id
        ? ticket.customer._id.toString()
        : ticket.customer.toString();

    const agentId = ticket.assignedAgent?._id
        ? ticket.assignedAgent._id.toString()
        : ticket.assignedAgent?.toString();

    return (
        user.role === 'Admin' ||
        customerId === user.id ||
        (user.role === 'Agent' && agentId === user.id)
    );
}

// 1. CREATE TICKET (Customer Only)
router.post('/create', protect, authorize('Customer'), async (req, res) => {
    try {
        const { title, description, category, priority } = req.body;

        if (!title || !description || !category) {
            return res.status(400).json({
                message: 'Please fill all required fields'
            });
        }

        const ticket = await Ticket.create({
            title,
            description,
            category,
            priority: priority || 'Medium',
            customer: req.user.id
        });

        res.status(201).json({
            message: 'Ticket created successfully!',
            ticket
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to create ticket',
            error: error.message
        });
    }
});

// 2. GET CUSTOMER TICKETS
router.get('/customer/:customerId', protect, async (req, res) => {
    try {
        const { customerId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(customerId)) {
            return res.status(400).json({ message: 'Invalid customer ID' });
        }

        if (
            req.user.role !== 'Admin' &&
            (req.user.role !== 'Customer' || req.user.id !== customerId)
        ) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const tickets = await Ticket.find({ customer: customerId })
            .populate('assignedAgent', 'name email')
            .sort({ createdAt: -1 });

        res.status(200).json({ tickets });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch customer tickets',
            error: error.message
        });
    }
});

// 3. GET ALL TICKETS (Admin Only)
router.get('/', protect, authorize('Admin'), async (req, res) => {
    try {
        const tickets = await Ticket.find()
            .populate('customer', 'name email')
            .populate('assignedAgent', 'name email')
            .sort({ createdAt: -1 });

        res.status(200).json({ tickets });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch tickets',
            error: error.message
        });
    }
});

// 4. GET AGENT ASSIGNED TICKETS
router.get('/agent/:agentId', protect, async (req, res) => {
    try {
        const { agentId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(agentId)) {
            return res.status(400).json({ message: 'Invalid agent ID' });
        }

        if (
            req.user.role !== 'Admin' &&
            (req.user.role !== 'Agent' || req.user.id !== agentId)
        ) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const tickets = await Ticket.find({ assignedAgent: agentId })
            .populate('customer', 'name email')
            .populate('assignedAgent', 'name email')
            .sort({ createdAt: -1 });

        res.status(200).json({ tickets });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch assigned tickets',
            error: error.message
        });
    }
});

// 5. ASSIGN TICKET TO AGENT (Admin Only)
router.put('/assign/:ticketId', protect, authorize('Admin'), async (req, res) => {
    try {
        const { ticketId } = req.params;
        const { agentId } = req.body;

        if (
            !mongoose.Types.ObjectId.isValid(ticketId) ||
            !mongoose.Types.ObjectId.isValid(agentId)
        ) {
            return res.status(400).json({ message: 'Invalid ticket or agent ID' });
        }

        const agent = await User.findOne({
            _id: agentId,
            role: 'Agent',
            status: 'Active'
        });

        if (!agent) {
            return res.status(404).json({
                message: 'Active agent not found'
            });
        }

        const ticket = await Ticket.findByIdAndUpdate(
            ticketId,
            { assignedAgent: agentId },
            { returnDocument: 'after', runValidators: true }
        )
            .populate('customer', 'name email')
            .populate('assignedAgent', 'name email');

        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found' });
        }

        res.status(200).json({
            message: 'Ticket assigned successfully!',
            ticket
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to assign ticket',
            error: error.message
        });
    }
});

// 6. UPDATE TICKET STATUS (Assigned Agent or Admin)
router.put('/update-status/:ticketId', protect, authorize('Agent', 'Admin'), async (req, res) => {
    try {
        const { ticketId } = req.params;
        const { status } = req.body;

        if (!mongoose.Types.ObjectId.isValid(ticketId)) {
            return res.status(400).json({ message: 'Invalid ticket ID' });
        }

        if (!['Open', 'In Progress', 'Resolved'].includes(status)) {
            return res.status(400).json({ message: 'Invalid ticket status' });
        }

        const ticket = await Ticket.findById(ticketId);

        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found' });
        }

        if (!canAccessTicket(ticket, req.user)) {
            return res.status(403).json({ message: 'You are not assigned to this ticket' });
        }

        ticket.status = status;
        await ticket.save();

        res.status(200).json({
            message: 'Ticket status updated successfully!',
            ticket
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to update ticket status',
            error: error.message
        });
    }
});

// 7. ADD REPLY (Customer, Assigned Agent or Admin)
router.post('/reply/:ticketId', protect, async (req, res) => {
    try {
        const { ticketId } = req.params;
        const { message } = req.body;

        if (!mongoose.Types.ObjectId.isValid(ticketId)) {
            return res.status(400).json({ message: 'Invalid ticket ID' });
        }

        if (!message || !message.trim()) {
            return res.status(400).json({ message: 'Reply cannot be empty' });
        }

        const ticket = await Ticket.findById(ticketId);

        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found' });
        }

        if (!canAccessTicket(ticket, req.user)) {
            return res.status(403).json({ message: 'Access denied' });
        }

        ticket.replies.push({
            sender: req.user.id,
            message: message.trim()
        });

        await ticket.save();

        res.status(201).json({
            message: 'Reply added successfully!',
            ticket
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to add reply',
            error: error.message
        });
    }
});

// 8. GET SINGLE TICKET (Authorized Users)
router.get('/:ticketId', protect, async (req, res) => {
    try {
        const { ticketId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(ticketId)) {
            return res.status(400).json({ message: 'Invalid ticket ID' });
        }

        const ticket = await Ticket.findById(ticketId)
            .populate('customer', 'name email')
            .populate('assignedAgent', 'name email')
            .populate('replies.sender', 'name role');

        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found' });
        }

        if (!canAccessTicket(ticket, req.user)) {
            return res.status(403).json({ message: 'Access denied' });
        }

        res.status(200).json({ ticket });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch ticket',
            error: error.message
        });
    }
});

module.exports = router;
