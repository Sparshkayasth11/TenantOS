const BASE_URL = process.env.API_URL || "http://localhost:5000";

const req = async (path, options = {}) => {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  });
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
};

const assert = (cond, label) => {
  if (!cond) { console.error(`FAIL: ${label}`); process.exit(1); }
  console.log(`PASS: ${label}`);
};

const run = async () => {
  const health = await req("/api/health");
  assert(health.status === 200 && health.body.success === true, "Health 200");

  const missing = await req("/api/tenant/config");
  assert(missing.status === 400 || missing.status === 404, "Missing tenant rejected");

  const stamp = Date.now();
  const aRes = await req("/api/auth/register", {
    method: "POST",
    headers: { "x-tenant-id": "alpha" },
    body: JSON.stringify({ name: "Audit Admin", email: `aa-${stamp}@alpha.com`, password: "Password123!", role: "Admin" }),
  });
  assert(aRes.status === 201 && !!aRes.body.data?.token, "Alpha Admin registered");
  const adminToken = aRes.body.data.token;

  const vRes = await req("/api/auth/register", {
    method: "POST",
    headers: { "x-tenant-id": "alpha" },
    body: JSON.stringify({ name: "Audit Viewer", email: `av-${stamp}@alpha.com`, password: "Password123!", role: "Viewer" }),
  });
  assert(vRes.status === 201, "Alpha Viewer registered");
  const viewerToken = vRes.body.data.token;
  const viewerId = vRes.body.data.user.id;

  const cross = await req("/api/projects", { headers: { "x-tenant-id": "beta", Authorization: `Bearer ${adminToken}` } });
  assert(cross.status === 403, "Cross-tenant JWT blocked 403");

  const spoof = await req("/api/invites", {
    method: "POST",
    headers: { "x-tenant-id": "alpha", Authorization: `Bearer ${viewerToken}`, "x-user-role": "Admin" },
    body: JSON.stringify({ email: `spoof-${stamp}@alpha.com`, role: "Admin" }),
  });
  assert(spoof.status === 403, "Spoofed x-user-role invite blocked 403");

  const users = await req("/api/users", { headers: { "x-tenant-id": "alpha", Authorization: `Bearer ${adminToken}` } });
  assert(users.status === 200 && !(users.body.data || []).some((u) => "passwordHash" in u), "GET /api/users omits passwordHash");

  const esc = await req(`/api/users/${viewerId}/role`, {
    method: "PATCH",
    headers: { "x-tenant-id": "alpha", Authorization: `Bearer ${viewerToken}` },
    body: JSON.stringify({ role: "Admin" }),
  });
  assert(esc.status === 403, "Viewer self-escalation blocked 403");

  const billing = await req("/api/billing/usage", { headers: { "x-tenant-id": "alpha", Authorization: `Bearer ${adminToken}` } });
  assert(billing.status === 200 && billing.body.requestsUsed >= 1, "Metered billing usage tracked");

  await req(`/api/users/${viewerId}`, { method: "DELETE", headers: { "x-tenant-id": "alpha", Authorization: `Bearer ${adminToken}` } });
  console.log(`\nALL 9 SECURITY CHECKS PASSED against ${BASE_URL}`);
};

run().catch((err) => { console.error(err.message); process.exit(1); });
