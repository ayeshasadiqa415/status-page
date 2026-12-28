import { handleWrite } from '../../../lib/api.js'
import { store } from '../../../lib/store.js'

export const POST = (request) => handleWrite(request, (body) => store.addIncident(body))
