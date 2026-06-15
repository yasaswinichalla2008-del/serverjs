import { conn } from './config/connectDB.js';
import { Task } from './model/task.js';

async function insertData() {
    try {
        console.log('Connecting to MongoDB...');
        await conn();
        
        console.log('Inserting tasks...');
        
        const t1 = await Task.create({
            title: 'Fix Login Bug',
            description: 'Users cannot login',
            assignedto: 1,
            priority: 1,
            status: 1,
            createdby: 1
        });
        
        const t2 = await Task.create({
            title: 'Add Audit Logs',
            description: 'Track all changes',
            assignedto: 2,
            priority: 2,
            status: 1,
            createdby: 1
        });
        
        const t3 = await Task.create({
            title: 'Optimize Queries',
            description: 'Fix slow database',
            assignedto: 1,
            priority: 1,
            status: 2,
            createdby: 2
        });
        
        console.log('✅ Inserted 3 tasks!');
        console.log('Task 1:', t1.title);
        console.log('Task 2:', t2.title);
        console.log('Task 3:', t3.title);
        
        const count = await Task.countDocuments();
        console.log('Total tasks in MongoDB:', count);
        
        process.exit(0);
    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

insertData();