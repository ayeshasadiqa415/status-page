import { isValidToken } from './auth.js'
import { NotFoundError, ValidationError } from './incidents.js'

const failure = (status, ...errors) => Response.json({ errors }, { status })

/** Checks the token, reads the JSON body and turns known errors into clear responses. */
export async function handleWrite(request, action) {
  if (!process.env.STATUS_API_TOKEN) return failure(503, 'Set STATUS_API_TOKEN to allow changes.')

  const [, token] = /^Bearer (.+)$/i.exec(request.headers.get('authorization') ?? '') ?? []
  if (!isValidToken(token)) return failure(401, 'Send a valid token in the Authorization header.')

  let body
  try {
    body = await request.json()
  } catch {
    return failure(400, 'The body has to be valid JSON.')
  }

  try {
    return Response.json(await action(body), { status: 201 })
  } catch (error) {
    if (error instanceof ValidationError) return failure(422, ...error.problems)
    if (error instanceof NotFoundError) return failure(404, error.message)
    throw error
  }
}
