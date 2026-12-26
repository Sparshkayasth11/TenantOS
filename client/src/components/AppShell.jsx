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
import { useRole, ROLES } from '../context/RoleContext'
import './AppShell.css'

// Sidebar items. "soon" items are not built yet.
// "key" is also the feature name RoleContext uses to decide who can see it.
const NAV = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, soon: true },
  { key: 'reports', label: 'Reports', icon: BarChart3, soon: true },
  { key: 'users', label: 'Users and Roles', icon: Users, href: '/users' },
  { key: 'roles', label: 'Role permissions', icon: KeyRound, href: '/roles' },
  { key: 'invites', label: 'Invite people', icon: Mail, href: '/invites' },
  { key: 'flags', label: 'Feature flags', icon: Flag, href: '/flags' },
  { key: 'brand', label: 'Brand Settings', icon: Palette, soon: true },
]

// The sidebar and top bar shared by every page inside a workspace.
//   active : which nav item is highlighted (same as the feature key)
//   crumb  : text after "Workspace /" in the top bar
// The page is shown only if the current dev role may open it.
export default function AppShell({ active, crumb, children }) {
  const { company, tenant } = useTheme()
  const { role, setRole, can } = useRole()

  const logoUrl = tenant?.branding?.logoUrl
  const initial = tenant?.name?.[0] || '?'

  const visibleNav = NAV.filter((item) => can(item.key))
  const firstOpenPage = visibleNav.find((item) => item.href)
  const allowed = !active || can(active)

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
            {/* DEV ONLY: pick a role to see how the UI changes. Real login replaces this. */}
            <label className="iv-devrole">
              <span>Acting as (dev only)</span>
              <div className="iv-select">
                <select value={role} onChange={(e) => setRole(e.target.value)}>
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </div>
            </label>

            <span className="iv-pill">Demo workspace</span>
            <span className="iv-avatar">DU</span>
            <div className="iv-user-text">
              <strong>Demo User</strong>
              <span>{role} · Demo</span>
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
              <p>
                The {role} role cannot open it. Change the role at the top of the page to see
                what other roles can do.
              </p>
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