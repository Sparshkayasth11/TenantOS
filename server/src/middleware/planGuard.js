const PLAN_FEATURES = {
  free: ["invites:read", "roles:read"],
  pro: ["invites:read", "invites:create", "roles:read", "roles:create", "billing:read"],
  enterprise: ["*"]
};

export function hasPlanFeature(plan, feature) {
  if (!plan || !feature) return false;
  const key = String(plan).toLowerCase();
  const allowed = PLAN_FEATURES[key];
  if (!allowed) return false;
  if (allowed.includes("*")) return true;
  return allowed.includes(feature);
}

export function checkPlanFeature(feature) {
  return (req, res, next) => {
    const plan = req.tenant?.plan || req.headers["x-tenant-plan"] || "free";
    if (!hasPlanFeature(plan, feature)) {
      return res.status(402).json({
        success: false,
        message: `Plan upgrade required: ${plan} plan does not include ${feature}`
      });
    }
    return next();
  };
}

export default checkPlanFeature;
