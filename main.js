import express from 'express';
import cors from 'cors';  // Add this line
import dotenv from 'dotenv';
import { conn } from './config/connectDB.js';
import taskController from './controller/controller.js';
import auditLogController from './controller/auditLogController.js';

dotenv.config();

const app = express();

// Add CORS middleware - THIS FIXES THE CORS ERROR
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:3000', 'http://localhost:8000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Token', 'Authorization']
}));

app.use(express.json());

// Routes
app.use('/tasks', taskController);
app.use('/audit-logs', auditLogController);

// Connect to database
await conn();

// Health check
app.get("/", (req, res) => {
    res.json({ "code": 200, "message": "Server is running! Audit logs available at /audit-logs" });
});

const PORT = process.env.PORT || 8002;

app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
    console.log(`📋 Audit log endpoints:`);
    console.log(`   - GET  /audit-logs/statistics`);
    console.log(`   - GET  /audit-logs/task/:taskId`);
    console.log(`   - GET  /audit-logs/task/:taskId/timeline`);
    console.log(`   - GET  /audit-logs/user/:userId`);
    console.log(`   - DELETE /audit-logs/old`);
});