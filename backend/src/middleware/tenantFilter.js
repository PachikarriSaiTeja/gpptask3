/**
 * Tenant filter middleware
 * Automatically attaches tenant_id to request for data isolation
 * Super admins bypass this filter
 */
const tenantFilter = (req, res, next) => {
    if (!req.user) {
        return next();
    }

    // Super admin can access all tenants
    if (req.user.role === 'super_admin') {
        req.tenantId = null; // No filter for super admin
    } else {
        // Regular users and tenant admins are filtered by their tenant
        req.tenantId = req.user.tenantId;
    }

    next();
};

module.exports = tenantFilter;
