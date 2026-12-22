import { createContext, useContext, useEffect, useState } from 'react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const ThemeContext = createContext(null)

function getSubdomain() {
  const host = window.location.hostname.toLowerCase()
  const parts = host.split('.')
  if (parts.length >= 3 && parts[0] !== 'www') {
    return parts[0]
  }
  return null
}

export function ThemeProvider({ children }) {
  const company = getSubdomain()
  const [tenant, setTenant] = useState(null)
  const [status, setStatus] = useState(company ? 'loading' : 'notfound')

  useEffect(() => {
    if (!company) return

    let cancelled = false
    setStatus('loading')

    fetch(`${API_URL}/api/tenant/config`, {
      headers: { 'x-tenant-id': company },
    })
      .then(async (res) => {
        if (res.status === 404 || res.status === 400) {
          return { notFound: true }
        }
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`)
        }
        return res.json()
      })
      .then((payload) => {
        if (cancelled) return
        if (payload?.notFound || !payload?.data) {
          setTenant(null)
          setStatus('notfound')
          return
        }
        setTenant(payload.data)
        setStatus('ready')
      })
      .catch(() => {
        if (cancelled) return
        setTenant(null)
        setStatus('error')
      })

    return () => {
      cancelled = true
    }
  }, [company])

  useEffect(() => {
    if (tenant?.branding?.primaryColor) {
      document.documentElement.style.setProperty('--primary', tenant.branding.primaryColor)
    }
  }, [tenant])

  return (
    <ThemeContext.Provider value={{ company, tenant, status }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}