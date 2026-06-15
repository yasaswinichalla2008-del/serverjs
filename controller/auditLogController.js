import express from 'express';
import { AuditLog } from '../model/auditLog.js';

const router = express.Router();

// GET /audit-logs/statistics - Get audit log statistics
router.get("/statistics", async (req, res) => {
    try {
        const stats = await AuditLog.aggregate([
            {
                $group: {
                    _id: '$action',
                    count: { $sum: 1 }
                }
            }
        ]);
        
        const totalLogs = await AuditLog.countDocuments();
        
        res.json({
            code: 200,
            data: {
                totalLogs: totalLogs,
                actionBreakdown: stats
            }
        });
    } catch (error) {
        res.status(500).json({ code: 500, message: error.message });
    }
});

// GET /audit-logs/task/:taskId - Get logs for a task
router.get("/task/:taskId", async (req, res) => {
    try {
        const { taskId } = req.params;
        const { page = 1, limit = 20 } = req.query;
        
        const skip = (page - 1) * limit;
        
        const [logs, total] = await Promise.all([
            AuditLog.find({ taskId })
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            AuditLog.countDocuments({ taskId })
        ]);
        
        res.json({
            code: 200,
            data: logs,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({ code: 500, message: error.message });
    }
});

// GET /audit-logs/task/:taskId/timeline - Get timeline
router.get("/task/:taskId/timeline", async (req, res) => {
    try {
        const { taskId } = req.params;
        
        const logs = await AuditLog.find({ taskId })
            .sort({ createdAt: 1 });
        
        const timeline = logs.map(log => ({
            id: log._id,
            date: log.createdAt,
            action: log.action,
            description: log.getDescription(),
            user: log.performedBy.userName,
            changes: log.changes
        }));
        
        res.json({
            code: 200,
            data: timeline
        });
    } catch (error) {
        res.status(500).json({ code: 500, message: error.message });
    }
});

// GET /audit-logs/user/:userId - Get user activity
router.get("/user/:userId", async (req, res) => {
    try {
        const { userId } = req.params;
        const { limit = 50 } = req.query;
        
        const activities = await AuditLog.find({ 'performedBy.userId': parseInt(userId) })
            .sort({ createdAt: -1 })
            .limit(parseInt(limit));
        
        res.json({
            code: 200,
            data: activities,
            count: activities.length
        });
    } catch (error) {
        res.status(500).json({ code: 500, message: error.message });
    }
});

// DELETE /audit-logs/old - Delete logs older than 90 days
router.delete("/old", async (req, res) => {
    try {
        const ninetyDaysAgo = new Date();
        ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
        
        const result = await AuditLog.deleteMany({ createdAt: { $lt: ninetyDaysAgo } });
        
        res.json({
            code: 200,
            message: `Deleted ${result.deletedCount} old audit logs`
        });
    } catch (error) {
        res.status(500).json({ code: 500, message: error.message });
    }
});

export default router;