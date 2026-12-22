import express from "express";
import { getAuditLogModel } from "../models/AuditLog.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const AuditLog = getAuditLogModel(req.tenantDb);
    const logs = await AuditLog.find({}, { __v: 0 })
      .sort({ createdAt: -1 })
      .limit(100);
    return res.json({
      success: true,
      tenant: req.tenant.subdomain,
      count: logs.length,
      data: logs,
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

export default router;