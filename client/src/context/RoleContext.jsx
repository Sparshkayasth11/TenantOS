import { createContext, useContext, useState } from 'react'

export const ROLES = ['Admin', 'Manager', 'Viewer']


// It only hides links and pages. The server must enforce real permissions.
const ACCESS = {
  dashboard: ['Admin', 'Manager', 'Viewer'],
  reports: ['Admin', 'Manager'],
  users: ['Admin'],
  roles: ['Admin'],
  invites: ['Admin', 'Manager', 'Viewer'], // Viewer can look, but not create
  flags: ['Admin'],
  brand: ['Admin'],
}

// Pages are full page loads (plain links)
const KEY = 'tenantos.devRole'

function readStoredRole() {
  try {
    const saved = sessionStorage.getItem(KEY)
    return ROLES.includes(saved) ? saved : 'Admin'
  } catch {
    return 'Admin' // storage blocked, fall back
  }
}

const RoleContext = createContext(null)

// DEV ONLY until /api/auth/login exists. Later the role comes from the login token.
export function RoleProvider({ children }) {
  const [role, setRoleState] = useState(readStoredRole)

  function setRole(next) {
    setRoleState(next)
    try {
      sessionStorage.setItem(KEY, next)
    } catch {
      // storage blocked, the role just will not survive a reload
    }
  }

  const can = (feature) => (ACCESS[feature] || []).includes(role)

  return <RoleContext.Provider value={{ role, setRole, can }}>{children}</RoleContext.Provider>
}

export function useRole() {
  return useContext(RoleContext)
}