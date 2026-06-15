import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
    taskId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Task',
        required: true,
        index: true
    },
    action: {
        type: String,
        required: true,
        enum: ['CREATED', 'UPDATED', 'DELETED', 'ASSIGNED', 'STATUS_CHANGED', 'VIEWED'],
        index: true
    },
    performedBy: {
        userId: {
            type: Number,
            required: true
        },
        userName: {
            type: String,
            required: true
        },
        userRole: {
            type: String,
            enum: ['USER', 'ADMIN', 'MANAGER'],
            default: 'USER'
        }
    },
    changes: {
        oldValue: mongoose.Schema.Types.Mixed,
        newValue: mongoose.Schema.Types.Mixed,
        fieldsChanged: [String],
        summary: String
    },
    metadata: {
        ipAddress: String,
        userAgent: String,
        timestamp: {
            type: Date,
            default: Date.now
        }
    }
}, {
    timestamps: true
});

// Create indexes for faster queries
auditLogSchema.index({ taskId: 1, createdAt: -1 });
auditLogSchema.index({ 'performedBy.userId': 1, createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });
auditLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 7776000 });

// Method to get human-readable description
auditLogSchema.methods.getDescription = function() {
    switch(this.action) {
        case 'CREATED':
            return `${this.performedBy.userName} created task`;
        case 'UPDATED':
            return `${this.performedBy.userName} updated task (${this.changes.fieldsChanged?.join(', ')})`;
        case 'DELETED':
            return `${this.performedBy.userName} deleted task`;
        case 'ASSIGNED':
            return `${this.performedBy.userName} assigned task`;
        case 'STATUS_CHANGED':
            return `${this.performedBy.userName} changed status`;
        case 'VIEWED':
            return `${this.performedBy.userName} viewed task`;
        default:
            return `${this.performedBy.userName} ${this.action.toLowerCase()} the task`;
    }
};

export const AuditLog = mongoose.model('AuditLog', auditLogSchema);