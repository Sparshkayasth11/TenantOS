import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { getTenantDb } from "../config/tenantDb.js";

const router = express.Router();

const tenantUserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["Admin", "Manager", "Viewer"], default: "Admin" },
  },
  { timestamps: true }
);

const getUserModel = (tenantDb) =>
  tenantDb.models.TenantUser || tenantDb.model("TenantUser", tenantUserSchema);

const signToken = (user, tenant) =>
  jwt.sign(
    {
      userId: String(user._id),
      email: user.email,
      role: user.role,
      tenantId: String(tenant._id),
      subdomain: tenant.subdomain,
    },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: "Name, email, and password are required" });
    }

    const User = getUserModel(getTenantDb(req.tenant.dbName));
    const existing = await User.findOne({ email: email.toLowerCase() }).lean();
    if (existing) {
      return res.status(409).json({ success: false, error: "Email already registered in this workspace" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash, role: role || "Admin" });
    const token = signToken(user, req.tenant);

    res.status(201).json({
      success: true,
      data: { token, user: { id: user._id, name: user.name, email: user.email, role: user.role } },
    });
  } catch (err) {
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, error: "Email and password are required" });
    }

    const User = getUserModel(getTenantDb(req.tenant.dbName));
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ success: false, error: "Invalid email or password" });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ success: false, error: "Invalid email or password" });
    }

    const token = signToken(user, req.tenant);
    res.json({
      success: true,
      data: { token, user: { id: user._id, name: user.name, email: user.email, role: user.role } },
    });
  } catch (err) {
    next(err);
  }
});

export default router;