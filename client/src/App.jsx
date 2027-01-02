import { useState } from 'react'
import { Sparkles, Check, Globe, ShieldCheck, Eye, EyeOff } from 'lucide-react'
import './App.css'
import { useTheme } from './theme/ThemeContext'
import { api, setAuthToken, errorMessage } from './api'
import { useRole } from './context/RoleContext'
import Invites from './pages/Invites'
import UsersRoles from './pages/UsersRoles'
import Roles from './pages/Roles'
import FeatureFlags from './pages/FeatureFlags'

const features = [
  'Projects, people and approvals in one place',
  'Admin, Manager and Viewer roles',
  'Your own web address for your team',
]

const roles = ['Admin', 'Manager', 'Viewer']
const bars = [40, 62, 48, 100, 78]

export default function App() {
  const { company, tenant, status } = useTheme()
  const { setUser } = useRole()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (status === 'loading') {
    return <main className="not-found"><p>Loading...</p></main>
  }

  if (status === 'error') {
    return (
      <main className="not-found">
        <h1>Can't reach the server</h1>
        <p>Check that the backend is running.</p>
      </main>
    )
  }

  if (status === 'notfound' || !tenant) {
    return (
      <main className="not-found">
        <h1>Company not found</h1>
        <p>Check the address and try again, or open a demo workspace:</p>
        <div style={{ display: 'flex', gap: '12px', marginTop: '16px', justifyContent: 'center' }}>
          <a href="http://alpha.lvh.me:5173" style={{ color: '#1D4ED8', fontWeight: 600 }}>Alpha Corp</a>
          <span>|</span>
          <a href="http://beta.lvh.me:5173" style={{ color: '#0F766E', fontWeight: 600 }}>Beta Labs</a>
          <span>|</span>
          <a href="http://gamma.lvh.me:5173" style={{ color: '#7C3AED', fontWeight: 600 }}>Gamma Systems</a>
        </div>
      </main>
    )
  }

  if (window.location.pathname === '/invites') return <Invites />
  if (window.location.pathname === '/users') return <UsersRoles />
  if (window.location.pathname === '/roles') return <Roles />
  if (window.location.pathname === '/flags') return <FeatureFlags />

  const initial = tenant.name[0]
  const canSubmit = email.trim() !== '' && password !== '' && !loading

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (password.length < 6) {
      setError('Password is too short. Enter at least 6 characters.')
      return
    }
    setLoading(true)
    try {
      const res = await api(company).post('/api/auth/login', {
        email: email.trim(),
        password,
      })
      const { token, user } = res.data.data
      setAuthToken(token)
      setUser(user)
      window.location.href = user.role === 'Admin' ? '/users' : '/invites'
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page">
      <section className="brand">
        <div className="brand-top">
          <span className="mark">{initial}</span>
          <span className="brand-name">{tenant.name}</span>
        </div>

        <div className="brand-body">
          <p className="eyebrow">
            <Sparkles size={16} aria-hidden="true" /> YOUR WORKSPACE IS READY
          </p>
          <h1>Welcome to <br /> {tenant.name}</h1>
          <p className="lead">Your team's workspace on TenantOS.</p>

          <ul className="features">
            {features.map((text) => (
              <li key={text}>
                <span className="tick"><Check size={12} aria-hidden="true" /></span>
                {text}
              </li>
            ))}
          </ul>

          <code className="domain">
            <Globe size={16} aria-hidden="true" /> {company}.tenantos.app
          </code>

          <div className="stats" aria-hidden="true">
            <div className="glass">
              <div className="avatars">
                <span>A</span><span>K</span><span>M</span><span>+9</span>
              </div>
              <p><b>12</b> teammates online</p>
            </div>
            <div className="glass">
              <small>THIS WEEK</small>
              <div className="chart">
                {bars.map((h, i) => <i key={i} style={{ height: `${h}%` }} />)}
              </div>
              <p><b>148</b> tasks done</p>
            </div>
            <div className="glass">
              <small>ROLES</small>
              {roles.map((r) => <span className="pill" key={r}>{r}</span>)}
            </div>
          </div>
        </div>

        <p className="secured">
          <ShieldCheck size={16} aria-hidden="true" />
          Secured by TenantOS
        </p>
      </section>

      <section className="form-side">
        <form className="card" onSubmit={handleSubmit} noValidate>
          <span className="logo" aria-hidden="true">{initial}</span>
          <h2>Sign in</h2>
          <p className="sub">Use your work email to access {tenant.name}.</p>

          {error && <p className="alert" role="alert">{error}</p>}

          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            placeholder="name@company.com"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label htmlFor="password">Password</label>
          <div className="password-row">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="eye"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          <button className="primary" disabled={!canSubmit}>
            {loading ? 'Signing in...' : 'Sign in to workspace'}
          </button>
        </form>
      </section>
    </main>
  )
}
