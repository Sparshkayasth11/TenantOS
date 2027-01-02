import {
  LayoutDashboard,
  BarChart3,
  Users,
  KeyRound,
  Mail,
  Flag,
  Palette,
  ShieldCheck,
  Globe,
  LogOut,
  ArrowUpRight,
  ChevronDown,
  Lock,
} from 'lucide-react'
import { useTheme } from '../theme/ThemeContext'
import { useRole } from '../context/RoleContext'
import { clearAuthToken } from '../api'
import './AppShell.css'

const BRANDS = [
  { key: 'alpha', label: 'Alpha Corp' },
  { key: 'beta', label: 'Beta Labs' },
  { key: 'gamma', label: 'Gamma Systems' },
]

const NAV = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, soon: true },
  { key: 'reports', label: 'Reports', icon: BarChart3, soon: true },
  { key: 'users', label: 'Users and Roles', icon: Users, href: '/users' },
  { key: 'roles', label: 'Role permissions', icon: KeyRound, href: '/roles' },
  { key: 'invites', label: 'Invite people', icon: Mail, href: '/invites' },
  { key: 'flags', label: 'Feature flags', icon: Flag, href: '/flags' },
  { key: 'brand', label: 'Brand Settings', icon: Palette, soon: true },
]

function userInitials(name) {
  if (!name) return 'U'
  return name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('')
}

export default function AppShell({ active, crumb, children }) {
  const { company, tenant } = useTheme()
  const { user, setUser, role, can } = useRole()

  const logoUrl = tenant?.branding?.logoUrl
  const initial = tenant?.name?.[0] || '?'
  const visibleNav = NAV.filter((item) => can(item.key))
  const firstOpenPage = visibleNav.find((item) => item.href)
  const allowed = !active || can(active)

  function handleBrandSwitch(target) {
    if (!target || target === company) return
    clearAuthToken()
    setUser(null)
    const port = window.location.port ? `:${window.location.port}` : ''
    window.location.href = `${window.location.protocol}//${target}.lvh.me${port}/`
  }

  function handleSignOut(e) {
    e.preventDefault()
    clearAuthToken()
    setUser(null)
    window.location.href = '/'
  }

  return (
    <div className="iv-shell">
      <aside className="iv-sidebar">
        <div className="iv-workspace">
          {logoUrl ? (
            <img className="iv-logo" src={logoUrl} alt="" />
          ) : (
            <span className="iv-logo">{initial}</span>
          )}
          <div className="iv-workspace-text">
            <strong>{tenant?.name}</strong>
            <span>TenantOS workspace</span>
          </div>
        </div>

        <p className="iv-nav-label">Workspace</p>
        <nav className="iv-nav">
          {visibleNav.map(({ key, label, icon: Icon, soon, href }) =>
            soon ? (
              <button key={key} type="button" className="iv-nav-item" disabled>
                <Icon size={20} aria-hidden="true" />
                <span>{label}</span>
                <em>Soon</em>
              </button>
            ) : (
              <a
                key={key}
                href={href}
                className={`iv-nav-item${active === key ? ' active' : ''}`}
                aria-current={active === key ? 'page' : undefined}
              >
                <Icon size={20} aria-hidden="true" />
                <span>{label}</span>
              </a>
            )
          )}
        </nav>

        <div className="iv-sidebar-bottom">
          <div className="iv-promo">
            <ShieldCheck size={26} aria-hidden="true" />
            <strong>Your team. Your space.</strong>
            <p>One workspace, the right access for everyone.</p>
            <span className="iv-domain">
              <Globe size={14} aria-hidden="true" />
              {company}.tenantos.app
            </span>
          </div>

          <a className="iv-back" href="/" onClick={handleSignOut}>
            <LogOut size={18} aria-hidden="true" />
            <span>Sign out</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </aside>

      <div className="iv-main">
        <header className="iv-topbar">
          <nav className="iv-crumbs" aria-label="Breadcrumb">
            <span>Workspace</span>
            <span className="sep">/</span>
            <strong>{crumb}</strong>
          </nav>

          <div className="iv-user">
            <label className="iv-devrole">
              <span>Switch Brand</span>
              <div className="iv-select">
                <select value={company} onChange={(e) => handleBrandSwitch(e.target.value)}>
                  {BRANDS.map((b) => (
                    <option key={b.key} value={b.key}>
                      {b.label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </div>
            </label>

            <span className="iv-pill">{tenant?.subdomain}</span>
            <span className="iv-avatar">{userInitials(user?.name)}</span>
            <div className="iv-user-text">
              <strong>{user?.name || 'Guest'}</strong>
              <span>{role}</span>
            </div>
          </div>
        </header>

        {allowed ? (
          children
        ) : (
          <main className="iv-content">
            <div className="iv-noaccess">
              <span className="iv-tile">
                <Lock size={24} aria-hidden="true" />
              </span>
              <h1>You don&apos;t have access to this page</h1>
              <p>The {role} role cannot open it. Sign in as an Admin to manage workspace settings.</p>
              {firstOpenPage && (
                <a className="iv-noaccess-link" href={firstOpenPage.href}>
                  Go to {firstOpenPage.label}
                </a>
              )}
            </div>
          </main>
        )}
      </div>
    </div>
  )
}
