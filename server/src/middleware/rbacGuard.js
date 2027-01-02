const ROLE_MATRIX = {
  Admin: { "*": ["create", "read", "update", "delete", "manage"] },
  Manager: {
    invites: ["create", "read"],
    users: ["read"],
    roles: ["read"],
    tenant: ["read"],
    billing: ["read"],
  },
  Viewer: {
    invites: ["read"],
    users: ["read"],
    roles: ["read"],
    tenant: ["read"],
    billing: ["read"],
  },
};

export function hasPermission(role, action, resource) {
  if (!role || !action || !resource) return false;
  const matrix = ROLE_MATRIX[role];
  if (!matrix) return false;
  const wildcardActions = matrix["*"] || [];
  if (wildcardActions.includes(action) || wildcardActions.includes("manage")) return true;
  const allowedActions = matrix[resource] || [];
  return allowedActions.includes(action) || allowedActions.includes("manage");
}

export function checkPermission(action, resource) {
  return (req, res, next) => {
    const actor = req.user || {};
    const role = actor.role;
    if (!role) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }
    if (req.tenant && actor.tenantId && String(actor.tenantId) !== String(req.tenant._id)) {
      return res.status(403).json({ success: false, message: "Tenant mismatch: cross-tenant access denied" });
    }
    if (!hasPermission(role, action, resource)) {
      return res.status(403).json({ success: false, message: `Forbidden: ${role} cannot ${action} on ${resource}` });
    }
    return next();
  };
}

export default checkPermission;