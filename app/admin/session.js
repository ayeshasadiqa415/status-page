import { cookies } from 'next/headers'
import { isValidSession } from '../../lib/auth.js'

export const SESSION_COOKIE = 'status-session'

export async function isSignedIn() {
  return isValidSession((await cookies()).get(SESSION_COOKIE)?.value)
}
