import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

// Makes an axios client that sends the headers the backend needs.
// x-tenant-id   : which company (from the subdomain)
// Authorization : Bearer <token> from login. This is what the backend checks.
// x-user-role   : DEV ONLY stand-in, sent only when there is no token.
//                 It stops working once the backend requires login.
export function api(company, role, token) {
  const headers = { 'x-tenant-id': company }
  if (token) headers.Authorization = `Bearer ${token}`
  else if (role) headers['x-user-role'] = role
  return axios.create({ baseURL: API_URL, headers })
}

// The backend sends { error } on most routes and { message } on the roles routes.
// This one function turns any failure into text a user can read.
export function errorMessage(err) {
  if (!err.response) return "Can't reach the server. Is the backend running?"
  const status = err.response.status
  const data = err.response.data
  const text = data?.message || data?.error || ''
  if (status === 401) {
    // The backend says "Authorization Bearer token is required" when there is no token,
    // "Invalid or expired token" when the token is no good, and
    // "Invalid email or password" for a failed login.
    if (/required/i.test(text) && /token/i.test(text)) return 'Please sign in to continue.'
    if (/token/i.test(text)) return 'Your session has ended. Please sign in again.'
    return text || 'You need to sign in first.'
  }
  if (status === 402) return 'Your plan does not include this. Upgrade to continue.'
  if (status === 403) return text || "You don't have permission to do this."
  if (text.includes('E11000')) return 'That already exists. Try a different name.'
  return text || 'Something went wrong.'
}