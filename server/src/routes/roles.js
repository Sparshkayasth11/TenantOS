import express from "express";
import { getRoleModel } from "../models/Role.js";
import { checkPermission } from "../middleware/rbacGuard.js";

const router = express.Router();

router.get("/", checkPermission("read", "roles"), async (req, res) => {
  try {
    const tenantId = req.tenant?._id || req.headers["x-tenant-id"];
    if (!tenantId) return res.status(400).json({ success: false, message: "Tenant context missing" });
    const Role = getRoleModel();
    const roles = await Role.find({ tenantId }).sort({ createdAt: -1 });
    return res.json({ success: true, roles });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/", checkPermission("create", "roles"), async (req, res) => {
  try {
    const tenantId = req.tenant?._id || req.headers["x-tenant-id"];
    const { name, description = "", permissions = [], isSystemRole = false } = req.body;
    if (!tenantId || !name) return res.status(400).json({ success: false, message: "tenantId and role name are required" });
    const Role = getRoleModel();
    const role = await Role.create({ tenantId, name, description, permissions, isSystemRole });
    return res.status(201).json({ success: true, role });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.delete("/:id", checkPermission("delete", "roles"), async (req, res) => {
  try {
    const tenantId = req.tenant?._id || req.headers["x-tenant-id"];
    if (!tenantId) return res.status(400).json({ success: false, message: "Tenant context missing" });
    const Role = getRoleModel();
    const deleted = await Role.findOneAndDelete({ _id: req.params.id, tenantId });
    if (!deleted) return res.status(404).json({ success: false, message: "Role not found" });
    return res.json({ success: true, deletedId: deleted._id });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
