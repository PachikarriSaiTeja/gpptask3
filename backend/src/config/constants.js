// Application constants

// User roles
const ROLES = {
    SUPER_ADMIN: 'super_admin',
    TENANT_ADMIN: 'tenant_admin',
    USER: 'user',
};

// Tenant status
const TENANT_STATUS = {
    ACTIVE: 'active',
    SUSPENDED: 'suspended',
    TRIAL: 'trial',
};

// Subscription plans
const SUBSCRIPTION_PLANS = {
    FREE: 'free',
    PRO: 'pro',
    ENTERPRISE: 'enterprise',
};

// Plan limits
const PLAN_LIMITS = {
    free: {
        maxUsers: 5,
        maxProjects: 3,
    },
    pro: {
        maxUsers: 25,
        maxProjects: 15,
    },
    enterprise: {
        maxUsers: 100,
        maxProjects: 50,
    },
};

// Project status
const PROJECT_STATUS = {
    ACTIVE: 'active',
    ARCHIVED: 'archived',
    COMPLETED: 'completed',
};

// Task status
const TASK_STATUS = {
    TODO: 'todo',
    IN_PROGRESS: 'in_progress',
    COMPLETED: 'completed',
};

// Task priority
const TASK_PRIORITY = {
    LOW: 'low',
    MEDIUM: 'medium',
    HIGH: 'high',
};

// Audit actions
const AUDIT_ACTIONS = {
    // Authentication
    LOGIN: 'LOGIN',
    LOGOUT: 'LOGOUT',
    REGISTER_TENANT: 'REGISTER_TENANT',

    // User management
    CREATE_USER: 'CREATE_USER',
    UPDATE_USER: 'UPDATE_USER',
    DELETE_USER: 'DELETE_USER',

    // Tenant management
    UPDATE_TENANT: 'UPDATE_TENANT',

    // Project management
    CREATE_PROJECT: 'CREATE_PROJECT',
    UPDATE_PROJECT: 'UPDATE_PROJECT',
    DELETE_PROJECT: 'DELETE_PROJECT',

    // Task management
    CREATE_TASK: 'CREATE_TASK',
    UPDATE_TASK: 'UPDATE_TASK',
    UPDATE_TASK_STATUS: 'UPDATE_TASK_STATUS',
    DELETE_TASK: 'DELETE_TASK',
};

module.exports = {
    ROLES,
    TENANT_STATUS,
    SUBSCRIPTION_PLANS,
    PLAN_LIMITS,
    PROJECT_STATUS,
    TASK_STATUS,
    TASK_PRIORITY,
    AUDIT_ACTIONS,
};
