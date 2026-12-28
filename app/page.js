import { connection } from 'next/server'
import { AutoRefresh } from '../components/auto-refresh'
import { IncidentCard } from '../components/incident-card'
import { UptimeBars } from '../components/uptime-bars'
import { componentHistory, currentStatus, formatUptime, isActive, STATUS_LABELS, uptimePercent } from '../lib/status.js'
import { store } from '../lib/store.js'

const HEADLINES = {
  operational: 'Everything is working',
  degraded: 'Some services are slow or unreliable',
  outage: 'Some services are down',
}

export default async function StatusPage() {
  // Always render from the latest data instead of at build time.
  await connection()
  const { components, incidents } = await store.read()
  const now = Date.now()
  const overall = currentStatus(incidents)
  const active = incidents.filter(isActive)
  const past = incidents.filter((incident) => !isActive(incident))

  return (
    <>
      <AutoRefresh seconds={60} />
      <h1 className={`headline ${overall}`}>{HEADLINES[overall]}</h1>

      {active.length > 0 && (
        <section aria-label="Current incidents" className="stack">
          {active.map((incident) => (
            <IncidentCard key={incident.id} incident={incident} components={components} now={now} />
          ))}
        </section>
      )}

      <section aria-labelledby="services">
        <h2 id="services">Services over the last 90 days</h2>
        <ul className="services">
          {components.map((component) => {
            const status = currentStatus(incidents, component.id)
            return (
              <li key={component.id}>
                <div className="service-head">
                  <div>
                    <h3>{component.name}</h3>
                    <p className="muted">{component.description}</p>
                  </div>
                  <p className={`state ${status}`}>{STATUS_LABELS[status]}</p>
                </div>
                <UptimeBars
                  name={component.name}
                  days={componentHistory(incidents, component.id, now)}
                  uptime={formatUptime(uptimePercent(incidents, component.id, now))}
                />
              </li>
            )
          })}
        </ul>
      </section>

      <section aria-labelledby="past">
        <h2 id="past">Past incidents</h2>
        {past.length === 0 ? (
          <p className="muted">No incidents so far.</p>
        ) : (
          <div className="stack">
            {past.map((incident) => (
              <IncidentCard key={incident.id} incident={incident} components={components} now={now} />
            ))}
          </div>
        )}
      </section>
    </>
  )
}
