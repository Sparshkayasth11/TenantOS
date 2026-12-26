import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

// Makes an axios client that sends the headers the backend needs.
// x-tenant-id : which company (from the subdomain)
// x-user-role : TEMPORARY dev header until /api/auth/login exists.
//               The server must later take the role from a verified token.
export function api(company, role) {
  return axios.create({
    baseURL: API_URL,
    headers: { 'x-tenant-id': company, 'x-user-role': role },
  })
}

// Roles routes send { message }, invites routes send { error }.
// This one function turns any failure into text a user can read.
export function errorMessage(err) {
  if (!err.response) return "Can't reach the server. Is the backend running?"
  const status = err.response.status
  const data = err.response.data
  const text = data?.message || data?.error || ''
  if (status === 401) return 'You need to sign in first.'
  if (status === 402) return 'Your plan does not include this. Upgrade to continue.'
  if (status === 403) return text || "You don't have permission to do this."
  if (text.includes('E11000')) return 'That already exists. Try a different name.'
  return text || 'Something went wrong.'
}