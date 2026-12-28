import jwt from "jsonwebtoken";
import { getTenantDb } from "../config/tenantDb.js";
import { getAuditLogModel } from "../models/AuditLog.js";

export async function requireTenantAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ success: false, error: "Authorization token required" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const dbName = req.tenant.dbName || `tenantos_${req.tenant.subdomain.replaceAll("-", "_")}`;
    const tenantDb = getTenantDb(dbName);

    if (String(decoded.tenantId) !== String(req.tenant._id)) {
      try {
        const AuditLog = getAuditLogModel(tenantDb);
        await AuditLog.create({
          action: "CROSS_TENANT_BLOCKED",
          actorEmail: decoded.email || "unknown",
          target: req.originalUrl,
          status: "denied",
          metadata: { tokenTenantId: decoded.tenantId, targetTenant: req.tenant.subdomain },
        });
      } catch {}

      return res.status(403).json({ success: false, error: "Cross-tenant access denied" });
    }

    req.user = decoded;
    req.tenantDb = tenantDb;
    return next();
  } catch {
    return res.status(401).json({ success: false, error: "Invalid or expired token" });
  }
}