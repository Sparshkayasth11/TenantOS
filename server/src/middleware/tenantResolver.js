import Tenant from "../models/Tenant.js";

const extractSubdomain = (hostHeader = "") => {
  const host = hostHeader.split(":")[0].toLowerCase();
  const parts = host.split(".");
  if (parts.length >= 3 && parts[0] !== "www") {
    return parts[0];
  }
  return null;
};

export const tenantResolver = async (req, res, next) => {
  try {
    const subdomain =
      extractSubdomain(req.headers.host) ||
      req.headers["x-tenant-id"]?.toLowerCase();

    if (!subdomain) {
      return res.status(400).json({
        success: false,
        error: "Tenant subdomain or x-tenant-id header is required",
      });
    }

    const tenant = await Tenant.findOne({ subdomain, isActive: true }).lean();
    if (!tenant) {
      return res.status(404).json({
        success: false,
        error: `Workspace '${subdomain}' not found or inactive`,
      });
    }

    req.tenant = tenant;
    next();
  } catch (err) {
    next(err);
  }
};