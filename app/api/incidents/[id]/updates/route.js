import { handleWrite } from '../../../../../lib/api.js'
import { store } from '../../../../../lib/store.js'

export async function POST(request, { params }) {
  const { id } = await params
  return handleWrite(request, (body) => store.updateIncident(id, body))
}
