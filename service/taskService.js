import { Task } from './../model/task.js';
import { AuditLog } from '../model/auditLog.js';
import dotenv from 'dotenv';
import { generateVector, cosineSimilarity } from './vectorService.js';

dotenv.config();

// Helper function to create audit log
const createAuditLog = async (taskId, action, userId, userName, changes) => {
    try {
        const auditLog = new AuditLog({
            taskId: taskId,
            action: action,
            performedBy: {
                userId: userId || 1,
                userName: userName || 'System User',
                userRole: 'USER'
            },
            changes: changes
        });
        
        const saved = await auditLog.save();
        console.log(`✅ Audit log created: ${action} for task ${taskId}`);
        return saved;
    } catch (error) {
        console.error('❌ Failed to create audit log:', error.message);
        return null;
    }
};

export const createTask = async (data, token) => {
    let response = {};
    try {
        console.log('📝 Creating task:', data);
        
        // ✅ Convert string values to numbers
        const taskData = {
            title: data.title,
            description: data.description,
            priority: parseInt(data.priority) || 2,
            assignedto: parseInt(data.assignedto) || 1,
            status: parseInt(data.status) || 1,
            createdby: parseInt(data.createdby) || 1,
            deadline: data.deadline || null
        };
        
        console.log('📝 Processed task data:', taskData);
        
        // Generate vector if needed
        if (taskData.title && taskData.description) {
            taskData.vector = await generateVector(taskData.title + " " + taskData.description);
        }
        
        // Create task
        const task = await Task.create(taskData);
        console.log('✅ Task created with ID:', task._id);
        
        response = { 
            code: 200, 
            message: "Task created successfully!", 
            task: task 
        };
    } catch (error) {
        console.error('❌ Create task error:', error);
        response = { code: 500, message: error.message };
    }
    return response;
};

// GET ALL TASKS
export const getAllTasks = async (token, page, size) => {
    let response = {};
    try {
        const skip = (page - 1) * size;
        
        const tasks = await Task.find()
            .skip(skip)
            .limit(size)
            .sort({ _id: -1 });
        
        const totalrecords = await Task.countDocuments();
        
        response = {
            code: 200,
            page: page,
            size: size,
            totalpages: Math.ceil(totalrecords / size),
            tasks: tasks
        };
    } catch (error) {
        console.error('Get all tasks error:', error);
        response = { code: 500, message: error.message };
    }
    return response;
};

// GET TASK BY ID
export const findById = async (token, id) => {
    let response = {};
    try {
        const task = await Task.findById(id);
        
        if (!task) {
            return { code: 404, message: "Task not found" };
        }
        
        response = { code: 200, task: task };
    } catch (error) {
        console.error('Find by id error:', error);
        response = { code: 500, message: error.message };
    }
    return response;
};
export const updateById = async (token, id, data) => {
    let response = {};
    try {
        const oldTask = await Task.findById(id);
        if (!oldTask) {
            return { code: 404, message: "Task not found" };
        }
        
        // ✅ Convert string values to numbers for update
        const updateData = {
            ...data,
            priority: data.priority ? parseInt(data.priority) : oldTask.priority,
            assignedto: data.assignedto ? parseInt(data.assignedto) : oldTask.assignedto,
            status: data.status ? parseInt(data.status) : oldTask.status,
            createdby: data.createdby ? parseInt(data.createdby) : oldTask.createdby
        };
        
        const updatedTask = await Task.findByIdAndUpdate(id, updateData, { new: true });
        
        response = { code: 200, message: "Task updated successfully!", task: updatedTask };
    } catch (error) {
        console.error('Update by id error:', error);
        response = { code: 500, message: error.message };
    }
    return response;
};
// DELETE TASK BY ID
export const deleteById = async (token, id) => {
    let response = {};
    try {
        const task = await Task.findById(id);
        if (!task) {
            return { code: 404, message: "Task not found" };
        }
        
        await Task.findByIdAndDelete(id);
        
        await createAuditLog(
            id,
            'DELETED',
            task.createdby,
            'System User',
            {
                oldValue: { title: task.title },
                summary: `Task "${task.title}" deleted`
            }
        );
        
        response = { code: 200, message: "Task deleted successfully!" };
    } catch (error) {
        console.error('Delete by id error:', error);
        response = { code: 500, message: error.message };
    }
    return response;
};

// VECTOR SEARCH
export const vectorSearch = async (token, query) => {
    let response = {};
    try {
        const queryVector = await generateVector(query);
        const tasks = await Task.find();
        
        const similarTasks = tasks.map(task => {
            const similarity = cosineSimilarity(queryVector, task.vector || []);
            return { ...task._doc, similarity };
        })
        .filter(task => task.similarity > 0.10)
        .sort((a, b) => b.similarity - a.similarity)
        .slice(0, 5);
        
        response = { code: 200, tasks: similarTasks };
    } catch (error) {
        console.error('Vector search error:', error);
        response = { code: 500, message: error.message };
    }
    return response;
};