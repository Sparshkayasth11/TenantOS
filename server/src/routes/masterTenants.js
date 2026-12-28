import express from "express";
import Tenant from "../models/Tenant.js";
import { getTenantDb } from "../config/tenantDb.js";
import { getAuditLogModel } from "../models/AuditLog.js";

const router = express.Router();

const SUBDOMAIN_PATTERN = /^[a-z0-9-]+$/;

router.get("/", async (req, res) => {
  try {
    const tenants = await Tenant.find({}, { __v: 0 }).sort({ createdAt: -1 });
    return res.json({ success: true, count: tenants.length, data: tenants });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name, subdomain, primaryColor, accentColor, logoUrl } = req.body;
    const normalizedSubdomain = String(subdomain || "").trim().toLowerCase();

    if (!name || !normalizedSubdomain) {
      return res.status(400).json({
        success: false,
        error: "name and subdomain are required",
      });
    }

    if (!SUBDOMAIN_PATTERN.test(normalizedSubdomain)) {
      return res.status(400).json({
        success: false,
        error: "subdomain can only contain lowercase letters, numbers, and hyphens",
      });
    }

    const existing = await Tenant.findOne({ subdomain: normalizedSubdomain });
    if (existing) {
      return res.status(409).json({
        success: false,
        error: "A workspace with this subdomain already exists",
      });
    }

    const dbName = `tenantos_${normalizedSubdomain.replaceAll("-", "_")}`;
    const tenant = await Tenant.create({
      name: name.trim(),
      subdomain: normalizedSubdomain,
      dbName,
      branding: {
        primaryColor: primaryColor || "#1D4ED8",
        accentColor: accentColor || "#0F766E",
        logoUrl: logoUrl || "",
      },
    });

    const tenantDb = getTenantDb(dbName);
    const AuditLog = getAuditLogModel(tenantDb);
    await AuditLog.create({
      action: "TENANT_PROVISIONED",
      actorEmail: "system",
      target: normalizedSubdomain,
      status: "success",
      metadata: { dbName, name: tenant.name },
    });

    return res.status(201).json({ success: true, data: tenant });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

export default router;