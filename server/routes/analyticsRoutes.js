
const express = require('express');
const router = express.Router();

const Ticket = require('../models/Ticket');
const User = require('../models/User');

const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, authorize('Admin'), async (req, res) => {
    try {
        const statusDistribution = await Ticket.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        const categoryDistribution = await Ticket.aggregate([
            {
                $group: {
                    _id: '$category',
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } }
        ]);

        const now = new Date();
        const sixMonthsAgo = new Date(
            now.getFullYear(),
            now.getMonth() - 5,
            1
        );

        const monthlyTrends = await Ticket.aggregate([
            {
                $match: {
                    createdAt: { $gte: sixMonthsAgo }
                }
            },
            {
                $group: {
                    _id: {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' }
                    },
                    count: { $sum: 1 }
                }
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } }
        ]);

        const resolutionStats = await Ticket.aggregate([
            { $match: { status: 'Resolved' } },
            {
                $group: {
                    _id: null,
                    averageHours: {
                        $avg: {
                            $divide: [
                                { $subtract: ['$updatedAt', '$createdAt'] },
                                3600000
                            ]
                        }
                    },
                    resolvedCount: { $sum: 1 }
                }
            }
        ]);

        const agentPerformance = await User.aggregate([
            { $match: { role: 'Agent' } },
            {
                $lookup: {
                    from: 'tickets',
                    localField: '_id',
                    foreignField: 'assignedAgent',
                    as: 'assignedTickets'
                }
            },
            {
                $project: {
                    name: 1,
                    assigned: { $size: '$assignedTickets' },
                    resolved: {
                        $size: {
                            $filter: {
                                input: '$assignedTickets',
                                as: 'ticket',
                                cond: {
                                    $eq: ['$$ticket.status', 'Resolved']
                                }
                            }
                        }
                    }
                }
            },
            { $sort: { resolved: -1 } }
        ]);

        res.json({
            statusDistribution,
            categoryDistribution,
            monthlyTrends,
            resolutionStats: resolutionStats[0] || {
                averageHours: 0,
                resolvedCount: 0
            },
            agentPerformance
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch analytics',
            error: error.message
        });
    }
});

module.exports = router;
