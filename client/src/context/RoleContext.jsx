import { createContext, useContext, useState } from 'react'

export const ROLES = ['Admin', 'Manager', 'Viewer']
export const USER_KEY = 'tenantos_user'

const ACCESS = {
  dashboard: ['Admin', 'Manager', 'Viewer'],
  reports: ['Admin', 'Manager'],
  users: ['Admin'],
  roles: ['Admin'],
  invites: ['Admin', 'Manager', 'Viewer'],
  flags: ['Admin'],
  brand: ['Admin'],
}

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

const RoleContext = createContext(null)

export function RoleProvider({ children }) {
  const [user, setUserState] = useState(readStoredUser)
  const role = user?.role && ROLES.includes(user.role) ? user.role : 'Viewer'

  function setRole(next) {
    setUserState((prev) => {
      const updated = { ...(prev || {}), role: next }
      try {
        localStorage.setItem(USER_KEY, JSON.stringify(updated))
      } catch {}
      return updated
    })
  }

  function setUser(nextUser) {
    setUserState(nextUser)
    try {
      if (nextUser) localStorage.setItem(USER_KEY, JSON.stringify(nextUser))
      else localStorage.removeItem(USER_KEY)
    } catch {}
  }

  const can = (feature) => (ACCESS[feature] || []).includes(role)

  return (
    <RoleContext.Provider value={{ user, setUser, role, setRole, can }}>
      {children}
    </RoleContext.Provider>
  )
}

export function useRole() {
  return useContext(RoleContext)
}
