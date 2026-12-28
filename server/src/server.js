import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);
import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { connectMasterDb } from "./config/masterDb.js";
import { tenantResolver } from "./middleware/tenantResolver.js";
import { requireTenantAuth } from "./middleware/requireTenantAuth.js";
import invitesRouter from "./routes/invites.js";
import rolesRouter from "./routes/roles.js";
import billingRouter from "./routes/billing.js";
import authRouter from "./routes/auth.js";
import projectsRouter from "./routes/projects.js";
import masterTenantsRouter from "./routes/masterTenants.js";
import auditLogsRouter from "./routes/auditLogs.js";

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "TenantOS API running" });
});

app.get("/api/tenant/config", tenantResolver, (req, res) => {
  res.json({
    success: true,
    data: {
      id: req.tenant._id,
      name: req.tenant.name,
      subdomain: req.tenant.subdomain,
      branding: req.tenant.branding,
    },
  });
});

app.use("/api/auth", tenantResolver, authRouter);
app.use("/api/projects", tenantResolver, requireTenantAuth, projectsRouter);
app.use("/api/invites", tenantResolver, invitesRouter);
app.use("/api/roles", tenantResolver, rolesRouter);
app.use("/api/billing", tenantResolver, billingRouter);
app.use("/api/master/tenants", masterTenantsRouter);
app.use("/api/audit-logs", tenantResolver, requireTenantAuth, auditLogsRouter);

const PORT = process.env.PORT || 5000;
connectMasterDb()
  .then(() => {
    app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
  })
  .catch((err) => {
    console.error("Startup failed:", err.message);
    process.exit(1);
  });