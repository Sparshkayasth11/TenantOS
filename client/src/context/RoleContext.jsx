import { createContext, useContext, useState } from 'react'
import { useAuth } from './AuthContext'

export const ROLES = ['Admin', 'Manager', 'Viewer']

// Which roles may open which page. This is a PROPOSAL, to be confirmed with Sparsh.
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

// Pages are full page loads (plain links), so remember the dev role for this tab.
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

// When someone is signed in, the role comes from their login.
// The dev role is used only when nobody is signed in (local development).
export function RoleProvider({ children }) {
  const { user } = useAuth()
  const [devRole, setDevRole] = useState(readStoredRole)

  const role = user && ROLES.includes(user.role) ? user.role : devRole

  function setRole(next) {
    setDevRole(next)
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