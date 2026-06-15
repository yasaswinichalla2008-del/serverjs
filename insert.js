import { conn } from './config/connectDB.js';
import { Task } from './model/task.js';

async function insert() {
    try {
        console.log('Connecting to MongoDB...');
        await conn();
        
        console.log('Inserting tasks...');
        
        await Task.create({
            title: 'Fix Login Bug',
            description: 'Users cannot login',
            assignedto: 1,
            priority: 1,
            status: 1,
            createdby: 1
        });
        
        await Task.create({
            title: 'Add Audit Logs',
            description: 'Track all changes',
            assignedto: 2,
            priority: 2,
            status: 1,
            createdby: 1
        });
        
        await Task.create({
            title: 'Optimize Queries',
            description: 'Fix slow database',
            assignedto: 1,
            priority: 1,
            status: 2,
            createdby: 2
        });
        
        console.log('✅ Successfully inserted 3 tasks into MongoDB!');
        
        const count = await Task.countDocuments();
        console.log('Total tasks in MongoDB:', count);
        
        process.exit(0);
    } catch(err) {
        console.error('Error:', err.message);
        process.exit(1);
    }
}

insert();