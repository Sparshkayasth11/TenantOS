import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
  {
    action: { type: String, required: true, trim: true },
    actorEmail: { type: String, default: "system", trim: true, lowercase: true },
    target: { type: String, default: "", trim: true },
    status: { type: String, enum: ["success", "denied", "error"], default: "success" },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export function getAuditLogModel(tenantDb) {
  return tenantDb.models.AuditLog || tenantDb.model("AuditLog", auditLogSchema);
}