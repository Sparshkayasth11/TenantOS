import express from "express";
import mongoose from "mongoose";
import { requireTenantAuth } from "../middleware/requireTenantAuth.js";

const router = express.Router();

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    status: { type: String, enum: ["active", "archived"], default: "active" },
    createdBy: { type: String, required: true },
  },
  { timestamps: true }
);

const getProjectModel = (tenantDb) =>
  tenantDb.models.Project || tenantDb.model("Project", projectSchema);

router.use(requireTenantAuth);

router.get("/", async (req, res, next) => {
  try {
    const Project = getProjectModel(req.tenantDb);
    const projects = await Project.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, tenant: req.tenant.subdomain, data: projects });
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { title } = req.body;
    if (!title) {
      return res.status(400).json({ success: false, error: "Project title is required" });
    }
    const Project = getProjectModel(req.tenantDb);
    const project = await Project.create({ title, createdBy: req.user.email });
    res.status(201).json({ success: true, tenant: req.tenant.subdomain, data: project });
  } catch (err) {
    next(err);
  }
});

export default router;