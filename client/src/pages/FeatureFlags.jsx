import { useEffect, useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import AppShell from '../components/AppShell'
import { listFlags } from '../data/sampleData'
import './FeatureFlags.css'

export default function FeatureFlags() {
  const [flags, setFlags] = useState([])
  const [loading, setLoading] = useState(true)

  // Sample data for now. See data/sampleData.js for the one place to swap in the API.
  useEffect(() => {
    let ignore = false
    listFlags().then((data) => {
      if (!ignore) {
        setFlags(data)
        setLoading(false)
      }
    })
    return () => {
      ignore = true
    }
  }, [])

  const enabledCount = flags.filter((f) => f.enabled).length

  function toggle(id) {
    setFlags(flags.map((f) => (f.id === id ? { ...f, enabled: !f.enabled } : f)))
  }

  return (
    <AppShell active="flags" crumb="Feature flags">
      <main className="iv-content">
        <div className="iv-heading">
          <div>
            <p className="iv-eyebrow">Workspace controls</p>
            <h1>Feature flags</h1>
            <p className="iv-sub">Switch features on or off for this workspace.</p>
          </div>
        </div>

        <section className="iv-card ff-card">
          <div className="ff-head">
            <h2>Features</h2>
            <span>
              {enabledCount} of {flags.length} on
            </span>
          </div>

          {loading ? (
            <p className="ff-empty">Loading…</p>
          ) : (
            <ul className="ff-list">
              {flags.map((f) => (
                <li key={f.id}>
                  <div className="ff-text">
                    <strong>{f.name}</strong>
                    <span>{f.description}</span>
                  </div>
                  <span className={`ff-state${f.enabled ? ' on' : ''}`}>{f.enabled ? 'On' : 'Off'}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={f.enabled}
                    aria-label={`${f.name} feature`}
                    className="ff-switch"
                    onClick={() => toggle(f.id)}
                  >
                    <span />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="ff-foot">
            <span>Sample data · Changes reset on refresh</span>
          </div>
        </section>

        <p className="iv-demo-note ff-note">
          <ShieldCheck size={14} aria-hidden="true" />
          Sample data. These switches are not saved and do not change what the backend allows.
        </p>
      </main>
    </AppShell>
  )
}