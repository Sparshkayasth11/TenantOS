import { useEffect, useMemo, useState } from 'react'
import {
  UserPlus,
  Users,
  CheckCircle2,
  Clock,
  Search,
  ChevronDown,
  ShieldCheck,
  Shield,
  Eye,
  Trash2,
  Check,
} from 'lucide-react'
import AppShell from '../components/AppShell'
import { listUsers } from '../data/sampleData'
import './UsersRoles.css'

const ROLES = ['Admin', 'Manager', 'Viewer']

// What each role can open. Planned access, not enforced anywhere yet.
const ROLE_CARDS = [
  {
    name: 'Admin',
    icon: ShieldCheck,
    text: 'The full picture. Complete workspace access.',
    access: ['Dashboard', 'Reports', 'Users and Roles', 'Brand Settings'],
  },
  {
    name: 'Manager',
    icon: Shield,
    text: 'Keep work moving with team insights.',
    access: ['Dashboard', 'Reports'],
  },
  {
    name: 'Viewer',
    icon: Eye,
    text: 'Stay informed with a focused overview.',
    access: ['Dashboard'],
  },
]

function initials(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')
}

// "2026-12-02" -> "Dec 02, 2026" (built from parts so time zones cannot shift the day)
function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  })
}

export default function UsersRoles() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  // Sample data for now. See data/sampleData.js for the one place to swap in the API.
  useEffect(() => {
    let ignore = false
    listUsers().then((data) => {
      if (!ignore) {
        setUsers(data)
        setLoading(false)
      }
    })
    return () => {
      ignore = true
    }
  }, [])

  const total = users.length
  const active = users.filter((u) => u.status === 'active').length
  const pending = users.filter((u) => u.status === 'pending').length

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return users.filter(
      (u) =>
        (roleFilter === 'all' || u.role === roleFilter) &&
        (statusFilter === 'all' || u.status === statusFilter) &&
        (q === '' || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
    )
  }, [users, query, roleFilter, statusFilter])

  function changeRole(id, role) {
    setUsers(users.map((u) => (u.id === id ? { ...u, role } : u)))
  }

  function removeUser(user) {
    if (window.confirm(`Remove ${user.name} from the workspace?`)) {
      setUsers(users.filter((u) => u.id !== user.id))
    }
  }

  const stats = [
    { label: 'Total teammates', value: total, note: 'in your workspace', icon: Users },
    { label: 'Active members', value: active, note: 'ready to collaborate', icon: CheckCircle2 },
    { label: 'Pending members', value: pending, note: 'waiting to join', icon: Clock },
  ]

  return (
    <AppShell active="users" crumb="Users and Roles">
      <main className="iv-content">
        <div className="iv-heading ur-heading">
          <div>
            <p className="iv-eyebrow">People &amp; permissions</p>
            <h1>Users and Roles</h1>
            <p className="iv-sub">A great team starts with the right access.</p>
          </div>

          <a className="ur-add" href="/invites">
            <UserPlus size={20} aria-hidden="true" />
            Add teammate
          </a>
        </div>

        {/* ----- Stats ----- */}
        <div className="ur-stats">
          {stats.map(({ label, value, note, icon: Icon }) => (
            <div key={label} className="ur-stat">
              <span className="iv-tile">
                <Icon size={22} aria-hidden="true" />
              </span>
              <div>
                <p className="ur-stat-label">{label}</p>
                <p className="ur-stat-value">
                  {value} <span>{note}</span>
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* ----- Team table ----- */}
        <section className="iv-card ur-team">
          <div className="ur-team-head">
            <div>
              <h2>
                Your team <span className="ur-badge">{total}</span>
              </h2>
              <p>Manage the people who make things happen.</p>
            </div>
            <span className="ur-view">
              <ShieldCheck size={16} aria-hidden="true" />
              Admin view · Demo
            </span>
          </div>

          <div className="ur-toolbar">
            <div className="iv-input">
              <Search size={18} aria-hidden="true" />
              <input
                type="search"
                placeholder="Search by name or email…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search teammates"
              />
            </div>

            <div className="iv-select">
              <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} aria-label="Filter by role">
                <option value="all">All roles</option>
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} aria-hidden="true" />
            </div>

            <div className="iv-select">
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="pending">Pending</option>
              </select>
              <ChevronDown size={16} aria-hidden="true" />
            </div>
          </div>

          <div className="ur-row ur-head" aria-hidden="true">
            <span>Team member</span>
            <span>Role</span>
            <span>Status</span>
            <span>Added</span>
            <span />
          </div>

          {loading ? (
            <p className="ur-empty">Loading…</p>
          ) : visible.length === 0 ? (
            <p className="ur-empty">No teammates match your search.</p>
          ) : (
            <ul className="ur-list">
              {visible.map((u) => (
                <li key={u.id} className="ur-row">
                  <div className="ur-member">
                    <span className="iv-avatar">{initials(u.name)}</span>
                    <div>
                      <strong>
                        {u.name}
                        {u.you && <span className="ur-you">You · Demo</span>}
                      </strong>
                      <span>{u.email}</span>
                    </div>
                  </div>

                  <div className="iv-select ur-role">
                    <select
                      value={u.role}
                      onChange={(e) => changeRole(u.id, e.target.value)}
                      aria-label={`Role for ${u.name}`}
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={16} aria-hidden="true" />
                  </div>

                  <span className={`ur-status ${u.status}`}>{u.status}</span>
                  <span className="ur-date">{formatDate(u.added)}</span>

                  <button
                    type="button"
                    className="ur-delete"
                    onClick={() => removeUser(u)}
                    disabled={u.you}
                    aria-label={`Remove ${u.name}`}
                    title={u.you ? 'You cannot remove yourself' : 'Remove'}
                  >
                    <Trash2 size={18} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="ur-foot">
            <span>
              Showing {visible.length} of {total} teammates
            </span>
            <span>Sample data · Changes reset on refresh</span>
          </div>
        </section>

        {/* ----- Role cards ----- */}
        <div className="ur-roles-head">
          <div>
            <h2>A role for everyone</h2>
            <p>Clear permissions. Confident collaboration.</p>
          </div>
          <div className="ur-roles-side">
            <span>{ROLE_CARDS.length} workspace roles</span>
            <a href="/roles">Manage role permissions</a>
          </div>
        </div>

        <div className="ur-roles">
          {ROLE_CARDS.map(({ name, icon: Icon, text, access }) => {
            const members = users.filter((u) => u.role === name).length
            return (
              <article key={name} className="ur-role-card">
                <div className="ur-role-top">
                  <span className="iv-tile">
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  <span className="ur-members">
                    {members} {members === 1 ? 'member' : 'members'}
                  </span>
                </div>
                <h3>{name}</h3>
                <p>{text}</p>
                <ul>
                  {access.map((a) => (
                    <li key={a}>
                      <Check size={16} aria-hidden="true" />
                      {a}
                    </li>
                  ))}
                </ul>
              </article>
            )
          })}
        </div>

        <p className="iv-demo-note ur-note">
          <ShieldCheck size={14} aria-hidden="true" />
          Sample data. Roles describe planned access and do not grant real permissions.
        </p>
      </main>
    </AppShell>
  )
}