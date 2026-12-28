import { connection } from 'next/server'
import { currentStatus, isActive, uptimePercent } from '../../../lib/status.js'
import { store } from '../../../lib/store.js'

export async function GET() {
  await connection()
  const { components, incidents } = await store.read()
  return Response.json({
    status: currentStatus(incidents),
    components: components.map(({ id, name }) => ({
      id,
      name,
      status: currentStatus(incidents, id),
      uptime90Days: Number(uptimePercent(incidents, id).toFixed(3)),
    })),
    activeIncidents: incidents.filter(isActive),
  })
}
