const { verifyToken } = require('../utils/jwt');
const { errorResponse } = require('../utils/response');
const { query } = require('../config/database');

/**
 * Authentication middleware
 * Verifies JWT token and attaches user data to request
 */
const authenticate = async (req, res, next) => {
    try {
        // Get token from Authorization header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return errorResponse(res, 401, 'No token provided. Please log in.');
        }

        const token = authHeader.substring(7); // Remove 'Bearer ' prefix

        // Verify token
        let decoded;
        try {
            decoded = verifyToken(token);
        } catch (error) {
            return errorResponse(res, 401, error.message);
        }

        // Get user from database to ensure they still exist and are active
        const result = await query(
            'SELECT id, tenant_id, email, full_name, role, is_active FROM users WHERE id = $1',
            [decoded.userId]
        );

        if (result.rows.length === 0) {
            return errorResponse(res, 401, 'User not found');
        }

        const user = result.rows[0];

        if (!user.is_active) {
            return errorResponse(res, 403, 'Account is inactive. Please contact administrator.');
        }

        // Attach user data to request
        req.user = {
            userId: user.id,
            tenantId: user.tenant_id,
            email: user.email,
            fullName: user.full_name,
            role: user.role,
        };

        next();
    } catch (error) {
        console.error('Authentication error:', error);
        return errorResponse(res, 500, 'Authentication failed');
    }
};

module.exports = authenticate;
