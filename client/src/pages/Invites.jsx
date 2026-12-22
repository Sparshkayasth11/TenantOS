import { useEffect, useState } from 'react'
import { Mail, Send, Users, ShieldCheck, Clock, CheckCircle2, XCircle, Ban, ChevronDown } from 'lucide-react'
import { useTheme } from '../theme/ThemeContext'
import { api, errorMessage } from '../api'
import AppShell from '../components/AppShell'
import './Invites.css'

// These match the backend enum in User.js and WorkspaceInvite.js
const ROLES = ['Admin', 'Manager', 'Viewer']

const STATUS_ICON = {
  pending: Clock,
  accepted: CheckCircle2,
  expired: XCircle,
  revoked: Ban,
}

function formatDate(value) {
  return new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default function Invites() {
  const { company, tenant } = useTheme()

  // DEV ONLY: pretend to be this role so we can see RBAC working.
  // Remove when real login gives us the role.
  const [actingRole, setActingRole] = useState('Admin')

  const [invites, setInvites] = useState([])
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('Viewer')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Load the list when the page opens, and again if company or role changes.
  useEffect(() => {
    let ignore = false // stops an old request from overwriting a newer one
    setLoading(true)
    setError('')

    api(company, actingRole)
      .get('/api/invites')
      .then((res) => {
        if (!ignore) setInvites(res.data.invites)
      })
      .catch((err) => {
        if (!ignore) setError(errorMessage(err))
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [company, actingRole])

  // UI convenience only. The server must also enforce this.
  const canInvite = actingRole === 'Admin' || actingRole === 'Manager'
  const emailOk = /^\S+@\S+\.\S+$/.test(email.trim())

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!emailOk) {
      setError('Please enter a valid email address.')
      return
    }

    setSending(true)
    try {
      const res = await api(company, actingRole).post('/api/invites', {
        email: email.trim(),
        role,
        invitedBy: null,
      })
      // Put the new invite at the top without reloading the list
      setInvites([res.data.invite, ...invites])
      setSuccess(`Invite created for ${email.trim()}`)
      setEmail('')
      setRole('Viewer')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSending(false)
    }
  }

  return (
    <AppShell active="invites" crumb="Invite people" role={actingRole}>
      <main className="iv-content">
        <div className="iv-heading">
          <div>
            <p className="iv-eyebrow">{tenant?.name}</p>
            <h1>Invite people</h1>
            <p className="iv-sub">Invite teammates and choose what they can do.</p>
          </div>

          <label className="iv-acting">
            <span>
              <strong>Acting as</strong> (dev only)
            </span>
            <div className="iv-select">
              <select value={actingRole} onChange={(e) => setActingRole(e.target.value)}>
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} aria-hidden="true" />
            </div>
          </label>
        </div>

        {/* ----- New invite ----- */}
        <section className="iv-card">
          <div className="iv-card-head">
            <span className="iv-tile">
              <Send size={22} aria-hidden="true" />
            </span>
            <div>
              <h2>New invite</h2>
              <p>Make room for your next great teammate.</p>
            </div>
          </div>

          <form className="iv-form" onSubmit={handleSubmit}>
            <label className="iv-field iv-field-email">
              <span>Email address</span>
              <div className="iv-input">
                <Mail size={18} aria-hidden="true" />
                <input
                  type="email"
                  placeholder="teammate@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={!canInvite || sending}
                />
              </div>
            </label>

            <label className="iv-field iv-field-role">
              <span>Workspace role</span>
              <div className="iv-select">
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  disabled={!canInvite || sending}
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} aria-hidden="true" />
              </div>
            </label>

            <button type="submit" className="iv-send" disabled={!canInvite || !emailOk || sending}>
              <Send size={18} aria-hidden="true" />
              {sending ? 'Sending…' : 'Send invite'}
            </button>
          </form>

          {!canInvite && (
            <p className="iv-note">{actingRole} can view invites but cannot create them.</p>
          )}
          {error && <p className="iv-msg error">{error}</p>}
          {success && <p className="iv-msg ok">{success}</p>}

          <p className="iv-foot-note">
            <ShieldCheck size={16} aria-hidden="true" />
            Invites expire after 7 days. No emails are sent yet.
          </p>
        </section>

        {/* ----- Invites list ----- */}
        <section className="iv-card iv-list-card">
          <div className="iv-card-head">
            <span className="iv-tile">
              <Users size={22} aria-hidden="true" />
            </span>
            <div>
              <h2>
                Invites <span className="iv-count">({invites.length})</span>
              </h2>
              <p>A little more teamwork is on its way.</p>
            </div>
            <span className="iv-eyebrow-right">Your workspace</span>
          </div>

          {loading && (
            <ul className="iv-list" aria-busy="true">
              {[0, 1, 2].map((n) => (
                <li key={n} className="iv-skeleton">
                  <span className="iv-tile sk" />
                  <div className="sk-lines">
                    <span />
                    <span />
                  </div>
                </li>
              ))}
            </ul>
          )}

          {!loading && invites.length === 0 && !error && (
            <div className="iv-empty">
              <Mail size={28} aria-hidden="true" />
              <strong>No invites yet</strong>
              <p>Send your first invite to start building your team.</p>
            </div>
          )}

          {!loading && invites.length > 0 && (
            <ul className="iv-list">
              {invites.map((inv) => {
                const StatusIcon = STATUS_ICON[inv.status] || Clock
                return (
                  <li key={inv._id}>
                    <span className="iv-tile mail">
                      <Mail size={20} aria-hidden="true" />
                    </span>
                    <div className="iv-row-main">
                      <strong>{inv.email}</strong>
                      <span className="iv-expires">
                        <Clock size={14} aria-hidden="true" />
                        Expires {formatDate(inv.expiresAt)}
                      </span>
                    </div>
                    <span className="iv-role-badge">{inv.role}</span>
                    <span className={`iv-status ${inv.status}`}>
                      <StatusIcon size={15} aria-hidden="true" />
                      {inv.status}
                    </span>
                    {/* The invite token is a secret. We never show it. */}
                  </li>
                )
              })}
            </ul>
          )}

          <p className="iv-card-foot">
            <Clock size={16} aria-hidden="true" />
            Invites for {tenant?.name} only · other companies cannot see them
          </p>
        </section>

        <p className="iv-demo-note">
          <ShieldCheck size={14} aria-hidden="true" />
          Role switching is for this demo only, not real access control.
        </p>
      </main>
    </AppShell>
  )
}