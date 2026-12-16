import express from "express";
import { checkPermission } from "../middleware/rbacGuard.js";

const router = express.Router();
const VALID_PLANS = ["free", "pro", "enterprise"];

router.get("/plan", checkPermission("read", "billing"), (req, res) => {
  const tenantId = req.tenant?._id || req.headers["x-tenant-id"];
  if (!tenantId) {
    return res.status(400).json({ success: false, message: "Tenant context missing" });
  }
  const currentPlan = (req.tenant?.plan || req.headers["x-tenant-plan"] || "free").toLowerCase();
  return res.json({
    success: true,
    tenantId,
    plan: currentPlan,
    status: "active"
  });
});

router.post("/upgrade", checkPermission("manage", "billing"), async (req, res) => {
  try {
    const tenantId = req.tenant?._id || req.headers["x-tenant-id"];
    if (!tenantId) {
      return res.status(400).json({ success: false, message: "Tenant context missing" });
    }
    const targetPlan = String(req.body?.plan || "").toLowerCase();
    if (!VALID_PLANS.includes(targetPlan)) {
      return res.status(400).json({
        success: false,
        message: `Invalid plan. Choose one of: ${VALID_PLANS.join(", ")}`
      });
    }
    if (req.tenant && typeof req.tenant.save === "function") {
      req.tenant.plan = targetPlan;
      await req.tenant.save();
    }
    return res.json({
      success: true,
      tenantId,
      plan: targetPlan,
      message: `Workspace upgraded to ${targetPlan} plan`
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
