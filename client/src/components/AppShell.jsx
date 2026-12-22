import {
  LayoutDashboard,
  BarChart3,
  Users,
  Mail,
  Palette,
  ShieldCheck,
  Globe,
  LogOut,
  ArrowUpRight,
  ChevronDown,
} from 'lucide-react'

import { useTheme } from '../theme/ThemeContext'
import './AppShell.css'

// Sidebar items. "soon" items are not built yet.
const NAV = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, soon: true },
  { key: 'reports', label: 'Reports', icon: BarChart3, soon: true },
  { key: 'users', label: 'Users and Roles', icon: Users, href: '/users' },
  { key: 'invites', label: 'Invite people', icon: Mail, href: '/invites' },
  { key: 'brand', label: 'Brand Settings', icon: Palette, soon: true },
]

// The sidebar and top bar shared by every page inside a workspace.
//   active : which nav item is highlighted ('users' or 'invites')
//   crumb  : text after "Workspace /" in the top bar
//   role   : the role shown under the user name (dev only until login exists)
export default function AppShell({ active, crumb, role = 'Admin', children }) {
  const { company, tenant } = useTheme()

  const logoUrl = tenant?.branding?.logoUrl
  const initial = tenant?.name?.[0] || '?'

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
          <ChevronDown size={16} aria-hidden="true" />
        </div>

        <p className="iv-nav-label">Workspace</p>
        <nav className="iv-nav">
          {NAV.map(({ key, label, icon: Icon, soon, href }) =>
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

          <a className="iv-back" href="/">
            <LogOut size={18} aria-hidden="true" />
            <span>Back to sign in</span>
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
            <span className="iv-pill">Demo workspace</span>
            <span className="iv-avatar">DU</span>
            <div className="iv-user-text">
              <strong>Demo User</strong>
              <span>{role} · Demo</span>
            </div>
          </div>
        </header>

        {children}
      </div>
    </div>
  )
}