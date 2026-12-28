import Link from 'next/link'
import { formatDuration, isActive } from '../lib/status.js'
import { LocalTime } from './local-time'

export function IncidentCard({ incident, components, now }) {
  const latest = incident.updates.at(-1)
  const end = isActive(incident) ? now : Date.parse(incident.resolvedAt)
  const minutes = Math.round((end - Date.parse(incident.startedAt)) / 60_000)
  const affected = components.filter(({ id }) => incident.componentIds.includes(id)).map(({ name }) => name)

  return (
    <article className={`incident ${isActive(incident) ? incident.impact : 'closed'}`}>
      <h3>
        <Link href={`/incidents/${incident.id}`}>{incident.title}</Link>
      </h3>
      <p>{latest.message}</p>
      <p className="muted">
        {affected.join(', ')}. Started <LocalTime iso={incident.startedAt} />,{' '}
        {isActive(incident) ? `going on for ${formatDuration(minutes)}` : `lasted ${formatDuration(minutes)}`}.
      </p>
    </article>
  )
}
