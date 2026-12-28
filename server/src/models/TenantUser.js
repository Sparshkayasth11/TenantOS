import mongoose from "mongoose";

const tenantUserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["Admin", "Manager", "Viewer"], default: "Admin" },
  },
  { timestamps: true }
);

export function getTenantUserModel(tenantDb) {
  return tenantDb.models.TenantUser || tenantDb.model("TenantUser", tenantUserSchema);
}