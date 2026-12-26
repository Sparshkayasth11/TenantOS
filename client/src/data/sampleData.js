// SAMPLE DATA ONLY. The backend has no users or feature-flag routes yet.
// Pages call listUsers() and listFlags(). When the API exists, change only
// these two functions to use axios (same pattern as Invites.jsx).

const SAMPLE_USERS = [
  { id: 1, name: 'Alex Morgan', email: 'alex@example.com', role: 'Admin', status: 'active', added: '2026-12-02', you: true },
  { id: 2, name: 'Kate Wilson', email: 'kate@example.com', role: 'Admin', status: 'active', added: '2026-12-03' },
  { id: 3, name: 'Marcus Chen', email: 'marcus@example.com', role: 'Manager', status: 'active', added: '2026-12-05' },
  { id: 4, name: 'Sophia Lee', email: 'sophia@example.com', role: 'Manager', status: 'active', added: '2026-12-07' },
  { id: 5, name: 'James Carter', email: 'james@example.com', role: 'Viewer', status: 'active', added: '2026-12-08' },
  { id: 6, name: 'Olivia Parker', email: 'olivia@example.com', role: 'Viewer', status: 'active', added: '2026-12-10' },
  { id: 7, name: 'Daniel Kim', email: 'daniel@example.com', role: 'Manager', status: 'pending', added: '2026-12-18' },
  { id: 8, name: 'Emma Davis', email: 'emma@example.com', role: 'Viewer', status: 'pending', added: '2026-12-19' },
]

const SAMPLE_FLAGS = [
  { id: 'invites', name: 'Invites', description: 'Let admins and managers invite people by email.', enabled: true },
  { id: 'reports', name: 'Reports', description: 'Show the reports section in the sidebar.', enabled: true },
  { id: 'branding', name: 'Custom branding', description: 'Let admins change the colours and logo.', enabled: true },
  { id: 'audit', name: 'Audit log', description: 'Record who changed roles and settings.', enabled: false },
  { id: 'sso', name: 'Single sign-on', description: 'Sign in with the company identity provider.', enabled: false },
]

// async on purpose, so the pages already wait for data the way they will with a real API
export async function listUsers() {
  return SAMPLE_USERS.map((u) => ({ ...u }))
}

export async function listFlags() {
  return SAMPLE_FLAGS.map((f) => ({ ...f }))
}