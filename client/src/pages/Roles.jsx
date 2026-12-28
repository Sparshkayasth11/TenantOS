import { useEffect, useState } from 'react'
import { KeyRound, Plus, ShieldCheck, Trash2 } from 'lucide-react'
import { useTheme } from '../theme/ThemeContext'
import { useRole } from '../context/RoleContext'
import { api, errorMessage } from '../api'
import AppShell from '../components/AppShell'
import './Roles.css'

// These match the backend: Role.js permissions = [{ resource, actions: [...] }]
const RESOURCES = ['invites', 'users', 'roles', 'tenant', 'billing']
const ACTIONS = ['create', 'read', 'update', 'delete', 'manage']

export default function Roles() {
  const { company } = useTheme()
  // DEV ONLY role from the top bar, sent as the x-user-role header
  const { role } = useRole()

  const [roles, setRoles] = useState([])
  const [loading, setLoading] = useState(true)
  const [listError, setListError] = useState('')

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [picked, setPicked] = useState({}) // { invites: ['read', 'create'], ... }
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')

  // GET /api/roles
  useEffect(() => {
    let ignore = false

    api(company, role)
      .get('/api/roles')
      .then((res) => {
        if (!ignore) {
          setRoles(res.data.roles)
          setListError('')
        }
      })
      .catch((err) => {
        if (!ignore) setListError(errorMessage(err))
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [company, role])

  function toggleAction(resource, action) {
    const current = picked[resource] || []
    const next = current.includes(action) ? current.filter((a) => a !== action) : [...current, action]
    setPicked({ ...picked, [resource]: next })
  }

  // POST /api/roles
  async function handleCreate(e) {
    e.preventDefault()
    setFormError('')
    setSuccess('')

    const trimmed = name.trim()
    if (!trimmed) {
      setFormError('Please give the role a name.')
      return
    }

    // keep only resources that have at least one action ticked
    const permissions = Object.entries(picked)
      .filter(([, actions]) => actions.length > 0)
      .map(([resource, actions]) => ({ resource, actions }))

    if (permissions.length === 0) {
      setFormError('Tick at least one permission.')
      return
    }

    setSaving(true)
    try {
      const res = await api(company, role).post('/api/roles', {
        name: trimmed,
        description: description.trim(),
        permissions,
      })
      setRoles([res.data.role, ...roles])
      setSuccess(`Role "${trimmed}" created`)
      setName('')
      setDescription('')
      setPicked({})
    } catch (err) {
      setFormError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  // DELETE /api/roles/:id
  async function handleDelete(item) {
    if (!window.confirm(`Delete the role "${item.name}"?`)) return
    setListError('')
    try {
      await api(company, role).delete(`/api/roles/${item._id}`)
      setRoles(roles.filter((r) => r._id !== item._id))
    } catch (err) {
      setListError(errorMessage(err))
    }
  }

  return (
    <AppShell active="roles" crumb="Role permissions">
      <main className="iv-content">
        <div className="iv-heading">
          <div>
            <p className="iv-eyebrow">People &amp; permissions</p>
            <h1>Role permissions</h1>
            <p className="iv-sub">Create roles and choose what each one is allowed to do.</p>
          </div>
        </div>

        {/* ----- Create a role ----- */}
        <section className="iv-card">
          <div className="iv-card-head">
            <span className="iv-tile">
              <Plus size={22} aria-hidden="true" />
            </span>
            <div>
              <h2>Create a role</h2>
              <p>Name it, then tick what it can do on each area.</p>
            </div>
          </div>

          <form onSubmit={handleCreate}>
            <div className="rl-fields">
              <label className="iv-field">
                <span>Role name</span>
                <input
                  type="text"
                  placeholder="e.g. Support"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={saving}
                />
              </label>
              <label className="iv-field">
                <span>Description (optional)</span>
                <input
                  type="text"
                  placeholder="What is this role for?"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={saving}
                />
              </label>
            </div>

            <div className="rl-matrix" role="group" aria-label="Permissions">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Area</th>
                    {ACTIONS.map((a) => (
                      <th key={a} scope="col">
                        {a}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {RESOURCES.map((resource) => (
                    <tr key={resource}>
                      <th scope="row">{resource}</th>
                      {ACTIONS.map((action) => (
                        <td key={action}>
                          <input
                            type="checkbox"
                            checked={(picked[resource] || []).includes(action)}
                            onChange={() => toggleAction(resource, action)}
                            disabled={saving}
                            aria-label={`${action} ${resource}`}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button type="submit" className="iv-send rl-submit" disabled={saving}>
              <Plus size={18} aria-hidden="true" />
              {saving ? 'Creating…' : 'Create role'}
            </button>
          </form>

          {formError && <p className="iv-msg error">{formError}</p>}
          {success && <p className="iv-msg ok">{success}</p>}
        </section>

        {/* ----- Existing roles ----- */}
        <section className="iv-card">
          <div className="iv-card-head">
            <span className="iv-tile">
              <KeyRound size={22} aria-hidden="true" />
            </span>
            <div>
              <h2>
                Workspace roles <span className="iv-count">({roles.length})</span>
              </h2>
              <p>The roles saved for this company.</p>
            </div>
          </div>

          {listError && <p className="iv-msg error">{listError}</p>}
          {loading && <p className="rl-empty">Loading…</p>}
          {!loading && roles.length === 0 && !listError && (
            <p className="rl-empty">No roles yet. Create the first one above.</p>
          )}

          <ul className="rl-list">
            {roles.map((r) => (
              <li key={r._id}>
                <div className="rl-top">
                  <div>
                    <strong>{r.name}</strong>
                    {r.isSystemRole && <span className="rl-system">System</span>}
                    {r.description && <p>{r.description}</p>}
                  </div>
                  {!r.isSystemRole && (
                    <button
                      type="button"
                      className="rl-delete"
                      onClick={() => handleDelete(r)}
                      aria-label={`Delete ${r.name}`}
                      title="Delete"
                    >
                      <Trash2 size={18} aria-hidden="true" />
                    </button>
                  )}
                </div>
                <div className="rl-tags">
                  {(r.permissions || []).map((p) => (
                    <span key={p.resource} className="rl-tag">
                      <b>{p.resource}</b> {p.actions.join(', ')}
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <p className="iv-demo-note rl-note">
          <ShieldCheck size={14} aria-hidden="true" />
          These roles are saved in the database, but the server does not use them for access checks yet.
        </p>
      </main>
    </AppShell>
  )
}