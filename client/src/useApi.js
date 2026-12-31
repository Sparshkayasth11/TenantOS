import { useMemo } from 'react'
import { useTheme } from './theme/ThemeContext'
import { useAuth } from './context/AuthContext'
import { useRole } from './context/RoleContext'
import { api } from './api'

// Gives a page the right axios client:
// - signed in      : sends x-tenant-id and Authorization: Bearer <token>
// - not signed in  : sends x-tenant-id and the DEV x-user-role header
// If the server says the token is no good (401), the user is signed out.
export function useApi() {
  const { company } = useTheme()
  const { token, logout } = useAuth()
  const { role } = useRole()

  return useMemo(() => {
    const client = api(company, role, token)
    client.interceptors.response.use(
      (response) => response,
      (err) => {
        if (token && err.response?.status === 401) logout()
        return Promise.reject(err)
      }
    )
    return client
  }, [company, role, token, logout])
}