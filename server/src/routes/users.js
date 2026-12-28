import express from "express";
import { getTenantUserModel } from "../models/TenantUser.js";
import { getAuditLogModel } from "../models/AuditLog.js";

const router = express.Router();
const VALID_ROLES = ["Admin", "Manager", "Viewer"];

router.get("/", async (req, res, next) => {
  try {
    const User = getTenantUserModel(req.tenantDb);
    const users = await User.find({}, { passwordHash: 0, __v: 0 })
      .sort({ createdAt: -1 })
      .lean();
    return res.json({
      success: true,
      tenant: req.tenant.subdomain,
      count: users.length,
      data: users,
    });
  } catch (err) {
    return next(err);
  }
});

router.patch("/:id/role", async (req, res, next) => {
  try {
    if (req.user.role !== "Admin") {
      return res.status(403).json({ success: false, error: "Only Admins can update roles" });
    }

    const { role } = req.body;
    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        error: "Role must be Admin, Manager, or Viewer",
      });
    }

    const User = getTenantUserModel(req.tenantDb);
    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, projection: { passwordHash: 0, __v: 0 } }
    );

    if (!updated) {
      return res.status(404).json({ success: false, error: "User not found" });
    }

    const AuditLog = getAuditLogModel(req.tenantDb);
    await AuditLog.create({
      action: "USER_ROLE_UPDATED",
      actorEmail: req.user.email,
      target: updated.email,
      status: "success",
      metadata: { userId: String(updated._id), newRole: role },
    });

    return res.json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    if (req.user.role !== "Admin") {
      return res.status(403).json({ success: false, error: "Only Admins can remove users" });
    }

    if (String(req.params.id) === String(req.user.userId)) {
      return res.status(400).json({ success: false, error: "You cannot remove your own account" });
    }

    const User = getTenantUserModel(req.tenantDb);
    const removed = await User.findByIdAndDelete(req.params.id);
    if (!removed) {
      return res.status(404).json({ success: false, error: "User not found" });
    }

    const AuditLog = getAuditLogModel(req.tenantDb);
    await AuditLog.create({
      action: "USER_REMOVED",
      actorEmail: req.user.email,
      target: removed.email,
      status: "success",
      metadata: { userId: String(removed._id) },
    });

    return res.json({ success: true, message: "User removed" });
  } catch (err) {
    return next(err);
  }
});

export default router;