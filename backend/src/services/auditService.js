const { query } = require('../config/database');

/**
 * Log an action to the audit_logs table
 * @param {Object} params - Audit log parameters
 * @param {string} params.tenantId - Tenant ID (can be null for super admin actions)
 * @param {string} params.userId - User ID performing the action
 * @param {string} params.action - Action performed (from AUDIT_ACTIONS constants)
 * @param {string} params.entityType - Type of entity affected (user, project, task, etc.)
 * @param {string} params.entityId - ID of the affected entity
 * @param {string} params.ipAddress - IP address of the user
 * @param {Object} params.details - Additional details (optional, stored as JSONB)
 * @returns {Promise<void>}
 */
const logAction = async ({
    tenantId,
    userId,
    action,
    entityType = null,
    entityId = null,
    ipAddress = null,
    userAgent = null,
    details = null,
}) => {
    try {
        await query(
            `INSERT INTO audit_logs 
       (tenant_id, user_id, action, entity_type, entity_id, ip_address, user_agent, details)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [tenantId, userId, action, entityType, entityId, ipAddress, userAgent, details ? JSON.stringify(details) : null]
        );
    } catch (error) {
        // Don't fail the request if audit logging fails, but log the error
        console.error('Audit logging failed:', error);
    }
};

/**
 * Get audit logs for a tenant
 * @param {string} tenantId - Tenant ID
 * @param {Object} options - Query options
 * @param {number} options.limit - Number of records to return
 * @param {number} options.offset - Number of records to skip
 * @param {string} options.action - Filter by action type
 * @returns {Promise<Array>} Array of audit log records
 */
const getAuditLogs = async (tenantId, { limit = 50, offset = 0, action = null } = {}) => {
    let queryText = `
    SELECT al.*, u.full_name as user_name, u.email as user_email
    FROM audit_logs al
    LEFT JOIN users u ON al.user_id = u.id
    WHERE al.tenant_id = $1
  `;

    const params = [tenantId];

    if (action) {
        queryText += ` AND al.action = $${params.length + 1}`;
        params.push(action);
    }

    queryText += ` ORDER BY al.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const result = await query(queryText, params);
    return result.rows;
};

module.exports = {
    logAction,
    getAuditLogs,
};
