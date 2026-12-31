import { createContext, useCallback, useContext, useState } from 'react'
import { useTheme } from '../theme/ThemeContext'
import { api } from '../api'

// The login session lives in sessionStorage, so it ends when the tab closes.
// Anything in browser storage can be read by a script on the page (XSS),
// so never store passwords here. Production apps often use httpOnly cookies instead.
const KEY = 'tenantos.session'

// Reads the payload of a JWT. This does NOT check the signature.
// Only the server can do that. We read it just to know when it expires
// and which company it belongs to.
function readClaims(token) {
  try {
    const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(part))
  } catch {
    return null
  }
}

function readSession(company) {
  try {
    const raw = sessionStorage.getItem(KEY)
    if (!raw) return null
    const session = JSON.parse(raw)
    const claims = readClaims(session.token)
    const expired = !claims || claims.exp * 1000 < Date.now()
    const otherCompany = claims && claims.subdomain !== company
    if (expired || otherCompany) {
      sessionStorage.removeItem(KEY)
      return null
    }
    return session
  } catch {
    return null
  }
}

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const { company } = useTheme()
  const [session, setSession] = useState(() => readSession(company))

  // POST /api/auth/login. Throws on a wrong password, so the form can show the message.
  // Returns the user so the caller knows which page to open first.
  async function login(email, password) {
    const res = await api(company).post('/api/auth/login', { email, password })
    const { token, user } = res.data.data
    const next = { token, user }
    try {
      sessionStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      // storage blocked, the login will not survive a reload
    }
    setSession(next)
    return user
  }

  const logout = useCallback(() => {
    try {
      sessionStorage.removeItem(KEY)
    } catch {
      // nothing to clear
    }
    setSession(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{ user: session?.user ?? null, token: session?.token ?? null, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}