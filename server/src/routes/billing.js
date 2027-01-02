import express from "express";
import { checkPermission } from "../middleware/rbacGuard.js";
import { getAuditLogModel } from "../models/AuditLog.js";

const router = express.Router();
const VALID_PLANS = ["free", "pro", "enterprise"];
const PLAN_LIMITS = { free: 1000, pro: 50000, enterprise: 1000000 };
const tenantUsage = new Map();

export function recordTenantUsage(req, res, next) {
  const key = req.tenant?.subdomain;
  if (key) {
    tenantUsage.set(key, (tenantUsage.get(key) || 0) + 1);
  }
  next();
}

router.get("/plan", checkPermission("read", "billing"), (req, res) => {
  const tenantId = req.tenant._id;
  const currentPlan = (req.tenant?.plan || "free").toLowerCase();
  return res.json({
    success: true,
    tenantId,
    plan: currentPlan,
    monthlyLimit: PLAN_LIMITS[currentPlan] || PLAN_LIMITS.free,
    status: "active",
  });
});

router.get("/usage", checkPermission("read", "billing"), (req, res) => {
  const subdomain = req.tenant.subdomain;
  const currentPlan = (req.tenant?.plan || "free").toLowerCase();
  const requestsUsed = tenantUsage.get(subdomain) || 0;
  const monthlyLimit = PLAN_LIMITS[currentPlan] || PLAN_LIMITS.free;
  return res.json({
    success: true,
    tenant: subdomain,
    plan: currentPlan,
    requestsUsed,
    monthlyLimit,
    utilizationPct: Number(((requestsUsed / monthlyLimit) * 100).toFixed(2)),
    stripeMode: process.env.STRIPE_SECRET_KEY ? "configured" : "simulated-test",
  });
});

router.post("/upgrade", checkPermission("manage", "billing"), async (req, res) => {
  try {
    const tenantId = req.tenant._id;
    const targetPlan = String(req.body?.plan || "").toLowerCase();
    if (!VALID_PLANS.includes(targetPlan)) {
      return res.status(400).json({
        success: false,
        message: `Invalid plan. Choose one of: ${VALID_PLANS.join(", ")}`,
      });
    }
    if (req.tenant && typeof req.tenant.save === "function") {
      req.tenant.plan = targetPlan;
      await req.tenant.save();
    }

    const AuditLog = getAuditLogModel(req.tenantDb);
    await AuditLog.create({
      action: "PLAN_UPGRADED",
      actorEmail: req.user.email,
      target: targetPlan,
      status: "success",
    });

    return res.json({
      success: true,
      tenantId,
      plan: targetPlan,
      monthlyLimit: PLAN_LIMITS[targetPlan],
      message: `Workspace upgraded to ${targetPlan} plan`,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

export default router;