const { errorResponse } = require('../utils/response');

/**
 * Authorization middleware factory
 * Creates middleware to check if user has required role(s)
 * @param {Array<string>} allowedRoles - Array of allowed roles
 * @returns {Function} Express middleware function
 */
const authorize = (allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return errorResponse(res, 401, 'Authentication required');
        }

        if (!allowedRoles.includes(req.user.role)) {
            return errorResponse(res, 403, 'Insufficient permissions');
        }

        next();
    };
};

module.exports = authorize;
