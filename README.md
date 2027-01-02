# TenantOS — Multi-Tenant B2B SaaS Architecture

Multi-tenant B2B SaaS platform built on the MERN stack (Infotact Solutions Batch-24, Ref: ITS/WEB/1958).

## Key Features
- Dynamic Tenant Resolution (wildcard subdomain or x-tenant-id via Master DB)
- Database-per-Tenant Isolation (cached Mongoose useDb pooling)
- JWT Cross-Tenant 403 Guard + automatic CROSS_TENANT_BLOCKED AuditLog
- RBAC Enforcement strictly from signed JWT (no x-user-role header spoofing)
- Automated Tenant Provisioning (POST /api/master/tenants)
- Isolated User Management (GET /api/users, PATCH /api/users/:id/role, DELETE /api/users/:id)
- Metered API Usage Tracking (GET /api/billing/usage)
- White-Label React + Vite UI (ThemeContext, /invites, /users, /roles, /flags)

## Local Setup & Security Audit
- Backend: cd server && npm install && cp .env.example .env && npm run dev
- Frontend: cd client && npm install && cp .env.example .env && npm run dev
- Automated Security Audit (9 checks): node server/src/tests/securityAudit.mjs

## Deployment
- Backend (Render): render.yaml Blueprint (Root Dir: server, Start: node src/server.js, env: MONGO_MASTER_URI, JWT_SECRET)
- Frontend (Vercel): Root Dir: client, env: VITE_API_URL=<Render URL>
