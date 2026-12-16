# TenantOS API Contract - Group No. 1. Endpoints: GET /api/tenant/config, POST /api/auth/login, GET /api/roles, POST /api/roles, POST /api/invites, GET /api/invites.

## Roles & RBAC Endpoints (`/api/roles`)

Mounted behind `tenantResolver` and protected by `checkPermission(action, resource)`:
- **Admin**: Full access (`*`) across resources.
- **Manager**: Read access on `roles`, `users`, `invites`, `tenant`, `billing`; create/read on `invites`.
- **Viewer**: Read-only access across resources (`403 Forbidden` on `create`, `update`, `delete`).

| Method | Path | Required Permission | Notes |
| --- | --- | --- | --- |
| `GET` | `/api/roles` | `read` on `roles` | Lists roles scoped to active `tenantId` (`400` if tenant context missing). |
| `POST` | `/api/roles` | `create` on `roles` | Creates a tenant-scoped role (`400` if `tenantId` or `name` missing). |
| `DELETE` | `/api/roles/:id` | `delete` on `roles` | Deletes role by `_id` within active `tenantId` (`404` if not found). |
