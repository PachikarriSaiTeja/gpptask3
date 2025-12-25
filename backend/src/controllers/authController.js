const { transaction, query } = require('../config/database');
const { hashPassword, comparePassword, validatePasswordStrength } = require('../utils/password');
const { generateToken } = require('../utils/jwt');
const { successResponse, errorResponse } = require('../utils/response');
const { PLAN_LIMITS, AUDIT_ACTIONS } = require('../config/constants');
const { logAction } = require('../services/auditService');

/**
 * Register new tenant with admin user
 * POST /api/auth/register-tenant
 */
const registerTenant = async (req, res, next) => {
    try {
        const { tenantName, subdomain, adminEmail, adminPassword, adminFullName } = req.body;

        // Validate required fields
        if (!tenantName || !subdomain || !adminEmail || !adminPassword || !adminFullName) {
            return errorResponse(res, 400, 'All fields are required');
        }

        // Validate password strength
        const passwordValidation = validatePasswordStrength(adminPassword);
        if (!passwordValidation.valid) {
            return errorResponse(res, 400, 'Password does not meet requirements', passwordValidation.errors);
        }

        // Validate subdomain format (alphanumeric, lowercase)
        if (!/^[a-z0-9]+$/.test(subdomain)) {
            return errorResponse(res, 400, 'Subdomain must be lowercase alphanumeric');
        }

        // Validate email format
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) {
            return errorResponse(res, 400, 'Invalid email format');
        }

        // Use transaction to ensure atomicity
        const result = await transaction(async (client) => {
            // Check if subdomain already exists
            const subdomainCheck = await client.query(
                'SELECT id FROM tenants WHERE subdomain = $1',
                [subdomain]
            );

            if (subdomainCheck.rows.length > 0) {
                throw new Error('Subdomain already exists');
            }

            // Create tenant
            const tenantResult = await client.query(
                `INSERT INTO tenants (name, subdomain, status, subscription_plan, max_users, max_projects)
         VALUES ($1, $2, 'active', 'free', $3, $4)
         RETURNING id, name, subdomain, subscription_plan`,
                [tenantName, subdomain, PLAN_LIMITS.free.maxUsers, PLAN_LIMITS.free.maxProjects]
            );

            const tenant = tenantResult.rows[0];

            // Hash password
            const passwordHash = await hashPassword(adminPassword);

            // Create admin user
            const userResult = await client.query(
                `INSERT INTO users (tenant_id, email, password_hash, full_name, role, is_active)
         VALUES ($1, $2, $3, $4, 'tenant_admin', true)
         RETURNING id, email, full_name, role`,
                [tenant.id, adminEmail, passwordHash, adminFullName]
            );

            const user = userResult.rows[0];

            // Log action
            await logAction({
                tenantId: tenant.id,
                userId: user.id,
                action: AUDIT_ACTIONS.REGISTER_TENANT,
                entityType: 'tenant',
                entityId: tenant.id,
                ipAddress: req.ip,
            });

            return { tenant, user };
        });

        return successResponse(res, 201, 'Tenant registered successfully', {
            tenantId: result.tenant.id,
            subdomain: result.tenant.subdomain,
            adminUser: {
                id: result.user.id,
                email: result.user.email,
                fullName: result.user.full_name,
                role: result.user.role,
            },
        });
    } catch (error) {
        if (error.message === 'Subdomain already exists') {
            return errorResponse(res, 409, error.message);
        }
        next(error);
    }
};

/**
 * User login
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
    try {
        const { email, password, tenantSubdomain } = req.body;

        // Validate required fields
        if (!email || !password || !tenantSubdomain) {
            return errorResponse(res, 400, 'Email, password, and tenant subdomain are required');
        }

        // Get tenant by subdomain
        const tenantResult = await query(
            'SELECT id, status FROM tenants WHERE subdomain = $1',
            [tenantSubdomain]
        );

        if (tenantResult.rows.length === 0) {
            return errorResponse(res, 404, 'Tenant not found');
        }

        const tenant = tenantResult.rows[0];

        // Check tenant status
        if (tenant.status === 'suspended') {
            return errorResponse(res, 403, 'Tenant account is suspended');
        }

        // Get user by email and tenant_id
        const userResult = await query(
            'SELECT id, tenant_id, email, password_hash, full_name, role, is_active FROM users WHERE email = $1 AND tenant_id = $2',
            [email, tenant.id]
        );

        if (userResult.rows.length === 0) {
            return errorResponse(res, 401, 'Invalid credentials');
        }

        const user = userResult.rows[0];

        // Check if user is active
        if (!user.is_active) {
            return errorResponse(res, 403, 'Account is inactive');
        }

        // Verify password
        const passwordMatch = await comparePassword(password, user.password_hash);
        if (!passwordMatch) {
            return errorResponse(res, 401, 'Invalid credentials');
        }

        // Generate JWT token
        const token = generateToken({
            userId: user.id,
            tenantId: user.tenant_id,
            role: user.role,
        });

        // Log login action
        await logAction({
            tenantId: user.tenant_id,
            userId: user.id,
            action: AUDIT_ACTIONS.LOGIN,
            ipAddress: req.ip,
        });

        return successResponse(res, 200, 'Login successful', {
            user: {
                id: user.id,
                email: user.email,
                fullName: user.full_name,
                role: user.role,
                tenantId: user.tenant_id,
            },
            token,
            expiresIn: 86400, // 24 hours in seconds
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get current user
 * GET /api/auth/me
 */
const getCurrentUser = async (req, res, next) => {
    try {
        // User data is already attached by auth middleware
        const userId = req.user.userId;

        // Get full user details with tenant info
        const result = await query(
            `SELECT u.id, u.email, u.full_name, u.role, u.is_active,
              t.id as tenant_id, t.name as tenant_name, t.subdomain, 
              t.subscription_plan, t.max_users, t.max_projects
       FROM users u
       LEFT JOIN tenants t ON u.tenant_id = t.id
       WHERE u.id = $1`,
            [userId]
        );

        if (result.rows.length === 0) {
            return errorResponse(res, 404, 'User not found');
        }

        const user = result.rows[0];

        const responseData = {
            id: user.id,
            email: user.email,
            fullName: user.full_name,
            role: user.role,
            isActive: user.is_active,
        };

        // Add tenant info if user is not super admin
        if (user.tenant_id) {
            responseData.tenant = {
                id: user.tenant_id,
                name: user.tenant_name,
                subdomain: user.subdomain,
                subscriptionPlan: user.subscription_plan,
                maxUsers: user.max_users,
                maxProjects: user.max_projects,
            };
        }

        return successResponse(res, 200, 'User retrieved successfully', responseData);
    } catch (error) {
        next(error);
    }
};

/**
 * Logout user
 * POST /api/auth/logout
 */
const logout = async (req, res, next) => {
    try {
        // Log logout action
        await logAction({
            tenantId: req.user.tenantId,
            userId: req.user.userId,
            action: AUDIT_ACTIONS.LOGOUT,
            ipAddress: req.ip,
        });

        // Since we're using JWT, we don't need to do anything server-side
        // Client will remove the token
        return successResponse(res, 200, 'Logged out successfully');
    } catch (error) {
        next(error);
    }
};

module.exports = {
    registerTenant,
    login,
    getCurrentUser,
    logout,
};
