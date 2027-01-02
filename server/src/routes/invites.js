import crypto from "node:crypto";
import express from "express";
import { getWorkspaceInviteModel } from "../models/WorkspaceInvite.js";
import { getAuditLogModel } from "../models/AuditLog.js";
import { checkPermission } from "../middleware/rbacGuard.js";

const router = express.Router();

router.get("/", checkPermission("read", "invites"), async (req, res) => {
  try {
    const tenantId = req.tenant._id;
    const WorkspaceInvite = getWorkspaceInviteModel(req.tenantDb);
    const invites = await WorkspaceInvite.find({ tenantId }).sort({ createdAt: -1 });
    return res.json({ success: true, invites });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.post("/", checkPermission("create", "invites"), async (req, res) => {
  try {
    const tenantId = req.tenant._id;
    const { email, role = "Viewer" } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, error: "email is required" });
    }
    const WorkspaceInvite = getWorkspaceInviteModel(req.tenantDb);
    const token = crypto.randomBytes(24).toString("hex");
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const invite = await WorkspaceInvite.create({
      tenantId,
      email,
      role,
      invitedBy: req.user.email,
      token,
      expiresAt,
    });

    const AuditLog = getAuditLogModel(req.tenantDb);
    await AuditLog.create({
      action: "INVITE_CREATED",
      actorEmail: req.user.email,
      target: email,
      status: "success",
      metadata: { role },
    });

    return res.status(201).json({ success: true, invite });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
