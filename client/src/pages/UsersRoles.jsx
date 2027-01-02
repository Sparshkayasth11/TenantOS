import { useEffect, useMemo, useState } from 'react'
import {
  UserPlus,
  Users,
  CheckCircle2,
  Search,
  ChevronDown,
  ShieldCheck,
  Shield,
  Eye,
  Trash2,
  Check,
} from 'lucide-react'
import AppShell from '../components/AppShell'
import { useTheme } from '../theme/ThemeContext'
import { useRole } from '../context/RoleContext'
import { api, errorMessage } from '../api'
import './UsersRoles.css'

const ROLES = ['Admin', 'Manager', 'Viewer']

const ROLE_CARDS = [
  { name: 'Admin', icon: ShieldCheck, text: 'The full picture. Complete workspace access.', access: ['Dashboard', 'Reports', 'Users and Roles', 'Brand Settings'] },
  { name: 'Manager', icon: Shield, text: 'Keep work moving with team insights.', access: ['Dashboard', 'Reports', 'Invites'] },
  { name: 'Viewer', icon: Eye, text: 'Stay informed with a focused overview.', access: ['Dashboard', 'Read Invites'] },
]

function initials(name) {
  return (name || 'U').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('')
}

function formatDate(iso) {
  if (!iso) return '-'
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
}

export default function UsersRoles() {
  const { company } = useTheme()
  const { user: currentUser } = useRole()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')

  useEffect(() => {
    let ignore = false
    setLoading(true)
    setError('')
    api(company)
      .get('/api/users')
      .then((res) => {
        if (!ignore) {
          setUsers(res.data.data || [])
          setLoading(false)
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(errorMessage(err))
          setLoading(false)
        }
      })
    return () => {
      ignore = true
    }
  }, [company])

  const total = users.length
  const admins = users.filter((u) => u.role === 'Admin').length

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return users.filter(
      (u) =>
        (roleFilter === 'all' || u.role === roleFilter) &&
        (q === '' || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
    )
  }, [users, query, roleFilter])

  async function changeRole(id, role) {
    setError('')
    try {
      const res = await api(company).patch(`/api/users/${id}/role`, { role })
      setUsers((prev) => prev.map((u) => (u._id === id ? res.data.data : u)))
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  async function removeUser(target) {
    if (!window.confirm(`Remove ${target.name} from the workspace?`)) return
    setError('')
    try {
      await api(company).delete(`/api/users/${target._id}`)
      setUsers((prev) => prev.filter((u) => u._id !== target._id))
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const stats = [
    { label: 'Total teammates', value: total, note: 'in MongoDB', icon: Users },
    { label: 'Admins', value: admins, note: 'full access', icon: CheckCircle2 },
  ]

  return (
    <AppShell active="users" crumb="Users and Roles">
      <main className="iv-content">
        <div className="iv-heading ur-heading">
          <div>
            <p className="iv-eyebrow">People &amp; permissions</p>
            <h1>Users and Roles</h1>
            <p className="iv-sub">Live isolated users for this workspace.</p>
          </div>
          <a className="ur-add" href="/invites">
            <UserPlus size={20} aria-hidden="true" />
            Add teammate
          </a>
        </div>

        <div className="ur-stats">
          {stats.map(({ label, value, note, icon: Icon }) => (
            <div key={label} className="ur-stat">
              <span className="iv-tile"><Icon size={22} aria-hidden="true" /></span>
              <div>
                <p className="ur-stat-label">{label}</p>
                <p className="ur-stat-value">{value} <span>{note}</span></p>
              </div>
            </div>
          ))}
        </div>

        <section className="iv-card ur-team">
          <div className="ur-team-head">
            <div>
              <h2>Your team <span className="ur-badge">{total}</span></h2>
              <p>Backed by live tenant-isolated MongoDB data.</p>
            </div>
            <span className="ur-view"><ShieldCheck size={16} aria-hidden="true" /> Live JWT Auth</span>
          </div>

          {error && <p className="alert" role="alert" style={{ marginBottom: '12px' }}>{error}</p>}

          <div className="ur-toolbar">
            <div className="iv-input">
              <Search size={18} aria-hidden="true" />
              <input
                type="search"
                placeholder="Search by name or email..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search teammates"
              />
            </div>

            <div className="iv-select">
              <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} aria-label="Filter by role">
                <option value="all">All roles</option>
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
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
            <p className="ur-empty">Loading live users...</p>
          ) : visible.length === 0 ? (
            <p className="ur-empty">No teammates match your search.</p>
          ) : (
            <ul className="ur-list">
              {visible.map((u) => {
                const isYou = currentUser?.id === u._id || currentUser?.email === u.email
                return (
                  <li key={u._id} className="ur-row">
                    <div className="ur-member">
                      <span className="iv-avatar">{initials(u.name)}</span>
                      <div>
                        <strong>
                          {u.name}
                          {isYou && <span className="ur-you">You</span>}
                        </strong>
                        <span>{u.email}</span>
                      </div>
                    </div>

                    <div className="iv-select ur-role">
                      <select
                        value={u.role}
                        onChange={(e) => changeRole(u._id, e.target.value)}
                        aria-label={`Role for ${u.name}`}
                      >
                        {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                      <ChevronDown size={16} aria-hidden="true" />
                    </div>

                    <span className="ur-status active">active</span>
                    <span className="ur-date">{formatDate(u.createdAt)}</span>

                    <button
                      type="button"
                      className="ur-delete"
                      onClick={() => removeUser(u)}
                      disabled={isYou}
                      aria-label={`Remove ${u.name}`}
                      title={isYou ? 'You cannot remove yourself' : 'Remove'}
                    >
                      <Trash2 size={18} aria-hidden="true" />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}

          <div className="ur-foot">
            <span>Showing {visible.length} of {total} teammates</span>
            <span>Live MongoDB · JWT RBAC enforced</span>
          </div>
        </section>

        <div className="ur-roles-head">
          <div>
            <h2>A role for everyone</h2>
            <p>Enforced on the backend via signed JWT claims.</p>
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
                  <span className="iv-tile"><Icon size={22} aria-hidden="true" /></span>
                  <span className="ur-members">{members} {members === 1 ? 'member' : 'members'}</span>
                </div>
                <h3>{name}</h3>
                <p>{text}</p>
                <ul>
                  {access.map((a) => <li key={a}><Check size={16} aria-hidden="true" />{a}</li>)}
                </ul>
              </article>
            )
          })}
        </div>
      </main>
    </AppShell>
  )
}
