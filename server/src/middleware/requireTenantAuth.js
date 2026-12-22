import jwt from "jsonwebtoken";
import { getTenantDb } from "../config/tenantDb.js";

export const requireTenantAuth = (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      error: "Authorization Bearer token is required",
    });
  }

  try {
    const token = authHeader.slice(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (String(decoded.tenantId) !== String(req.tenant._id)) {
      return res.status(403).json({
        success: false,
        error: "Cross-tenant access denied",
      });
    }

    req.user = decoded;
    req.tenantDb = getTenantDb(req.tenant.dbName);
    next();
  } catch {
    return res.status(401).json({
      success: false,
      error: "Invalid or expired token",
    });
  }
};