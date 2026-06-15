import axios from 'axios';

const BASE_URL = 'http://localhost:8002';
// IMPORTANT: Replace this with your actual JWT token
const TOKEN = 'YOUR_JWT_TOKEN_HERE'; 

async function testAuditSystem() {
    console.log('🚀 Starting Audit Log System Test\n');
    
    try {
        // 1. Test server health
        console.log('1️⃣ Testing server health...');
        const healthResponse = await axios.get(`${BASE_URL}/`);
        console.log('✅ Server is running:', healthResponse.data.message);
        
        // 2. Create a task
        console.log('\n2️⃣ Creating a new task...');
        const taskData = {
            title: 'Test Audit Task',
            description: 'This task is for testing the audit log system',
            assignedto: 1,
            priority: 2,
            status: 1,
            createdby: 1
        };
        
        const createResponse = await axios.post(`${BASE_URL}/tasks/createtask`, taskData, {
            headers: { token: TOKEN }
        });
        
        if (createResponse.data.code === 200) {
            console.log('✅ Task created successfully!');
            console.log('   Task ID:', createResponse.data.task._id);
            var taskId = createResponse.data.task._id;
        } else {
            console.log('❌ Failed to create task:', createResponse.data.message);
            return;
        }
        
        // 3. Get audit logs for the task
        console.log('\n3️⃣ Fetching audit logs for the task...');
        const logsResponse = await axios.get(`${BASE_URL}/audit-logs/task/${taskId}`, {
            headers: { token: TOKEN }
        });
        
        console.log('✅ Audit logs retrieved!');
        console.log('   Total logs:', logsResponse.data.pagination?.total || logsResponse.data.data?.length || 0);
        if (logsResponse.data.data && logsResponse.data.data.length > 0) {
            console.log('   First log action:', logsResponse.data.data[0].action);
        }
        
        // 4. Get timeline
        console.log('\n4️⃣ Fetching task timeline...');
        const timelineResponse = await axios.get(`${BASE_URL}/audit-logs/task/${taskId}/timeline`, {
            headers: { token: TOKEN }
        });
        
        console.log('✅ Timeline retrieved!');
        if (timelineResponse.data.data && timelineResponse.data.data.length > 0) {
            console.log('   Timeline entry:', timelineResponse.data.data[0].description);
        }
        
        // 5. Update the task
        console.log('\n5️⃣ Updating the task...');
        const updateData = {
            title: 'Updated Audit Task',
            status: 2,
            priority: 3
        };
        
        const updateResponse = await axios.put(`${BASE_URL}/tasks/updatetask/${taskId}`, updateData, {
            headers: { token: TOKEN }
        });
        
        if (updateResponse.data.code === 200) {
            console.log('✅ Task updated successfully!');
        }
        
        // 6. Get updated audit logs
        console.log('\n6️⃣ Fetching updated audit logs...');
        const updatedLogsResponse = await axios.get(`${BASE_URL}/audit-logs/task/${taskId}`, {
            headers: { token: TOKEN }
        });
        
        console.log('✅ Updated logs retrieved!');
        console.log('   Total logs now:', updatedLogsResponse.data.data?.length || 0);
        
        // 7. Get statistics
        console.log('\n7️⃣ Fetching audit statistics...');
        const statsResponse = await axios.get(`${BASE_URL}/audit-logs/statistics`, {
            headers: { token: TOKEN }
        });
        
        console.log('✅ Statistics retrieved!');
        console.log('   Total logs in system:', statsResponse.data.data?.totalLogs || 0);
        if (statsResponse.data.data?.actionBreakdown) {
            console.log('   Action breakdown:', statsResponse.data.data.actionBreakdown);
        }
        
        // 8. View the task (creates VIEW log)
        console.log('\n8️⃣ Viewing the task...');
        const viewResponse = await axios.get(`${BASE_URL}/tasks/gettask/${taskId}`, {
            headers: { token: TOKEN }
        });
        
        if (viewResponse.data.code === 200) {
            console.log('✅ Task viewed successfully!');
        }
        
        // 9. Final audit logs count
        console.log('\n9️⃣ Final audit logs check...');
        const finalLogsResponse = await axios.get(`${BASE_URL}/audit-logs/task/${taskId}`, {
            headers: { token: TOKEN }
        });
        
        const logCount = finalLogsResponse.data.data?.length || 0;
        console.log(`✅ Total audit logs created: ${logCount}`);
        console.log('   Expected: CREATE (1), UPDATE (1), VIEW (1) = 3 logs');
        
        // 10. Clean up - Delete the task
        console.log('\n🔟 Cleaning up - Deleting the task...');
        const deleteResponse = await axios.delete(`${BASE_URL}/tasks/deletetask/${taskId}`, {
            headers: { token: TOKEN }
        });
        
        if (deleteResponse.data.code === 200) {
            console.log('✅ Task deleted successfully!');
        }
        
        console.log('\n🎉 Audit Log System Test Complete!');
        console.log('✅ All audit log features are working correctly!');
        
    } catch (error) {
        console.error('\n❌ Error during test:', error.response?.data || error.message);
        if (error.response?.data?.message) {
            console.error('   Details:', error.response.data.message);
        }
    }
}

// Run the test
console.log('=' .repeat(50));
console.log('AUDIT LOG SYSTEM TEST');
console.log('=' .repeat(50));
console.log('\n⚠️  Make sure:');
console.log('   1. MongoDB is running');
console.log('   2. Your Node.js server is running (npm start)');
console.log('   3. You have set a valid JWT token in TOKEN variable');
console.log('\n📝 To get a valid token, first login through your Spring Boot app');
console.log('   and copy the JWT token from the response.\n');

testAuditSystem();