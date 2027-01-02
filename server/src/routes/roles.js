import express from "express";
import { getRoleModel } from "../models/Role.js";
import { getAuditLogModel } from "../models/AuditLog.js";
import { checkPermission } from "../middleware/rbacGuard.js";

const router = express.Router();

router.get("/", checkPermission("read", "roles"), async (req, res) => {
  try {
    const tenantId = req.tenant._id;
    const Role = getRoleModel(req.tenantDb);
    const roles = await Role.find({ tenantId }).sort({ createdAt: -1 });
    return res.json({ success: true, roles });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/", checkPermission("create", "roles"), async (req, res) => {
  try {
    const tenantId = req.tenant._id;
    const { name, description = "", permissions = [], isSystemRole = false } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: "role name is required" });
    }
    const Role = getRoleModel(req.tenantDb);
    const role = await Role.create({ tenantId, name, description, permissions, isSystemRole });

    const AuditLog = getAuditLogModel(req.tenantDb);
    await AuditLog.create({
      action: "ROLE_CREATED",
      actorEmail: req.user.email,
      target: name,
      status: "success",
    });

    return res.status(201).json({ success: true, role });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.delete("/:id", checkPermission("delete", "roles"), async (req, res) => {
  try {
    const tenantId = req.tenant._id;
    const Role = getRoleModel(req.tenantDb);
    const deleted = await Role.findOneAndDelete({ _id: req.params.id, tenantId });
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Role not found" });
    }

    const AuditLog = getAuditLogModel(req.tenantDb);
    await AuditLog.create({
      action: "ROLE_DELETED",
      actorEmail: req.user.email,
      target: deleted.name,
      status: "success",
    });

    return res.json({ success: true, deletedId: deleted._id });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
