import Link from 'next/link'
import { notFound } from 'next/navigation'
import { LocalTime } from '../../../components/local-time'
import { STATUS_LABELS } from '../../../lib/status.js'
import { store } from '../../../lib/store.js'

async function findIncident(params) {
  const { id } = await params
  const { components, incidents } = await store.read()
  const incident = incidents.find((candidate) => candidate.id === id)
  if (!incident) notFound()
  return { incident, components }
}

export async function generateMetadata({ params }) {
  const { incident } = await findIncident(params)
  return { title: incident.title, description: incident.updates.at(-1).message }
}

export default async function IncidentPage({ params }) {
  const { incident, components } = await findIncident(params)
  const affected = components.filter(({ id }) => incident.componentIds.includes(id)).map(({ name }) => name)

  return (
    <>
      <h1>{incident.title}</h1>
      <p className="muted">
        {STATUS_LABELS[incident.impact]}: {affected.join(', ')}
      </p>
      <ol className="updates">
        {incident.updates.toReversed().map((update) => (
          <li key={update.at}>
            <h2>{update.stage}</h2>
            <p>{update.message}</p>
            <p className="muted">
              <LocalTime iso={update.at} />
            </p>
          </li>
        ))}
      </ol>
      <Link href="/">Back to the current status</Link>
    </>
  )
}
