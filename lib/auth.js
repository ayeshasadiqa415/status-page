import { createHash, timingSafeEqual } from 'node:crypto'

const digest = (value) => createHash('sha256').update(value).digest()

/** Compares in constant time, so response times reveal nothing about the token. */
export function isValidToken(candidate, expected = process.env.STATUS_API_TOKEN) {
  if (!expected || typeof candidate !== 'string' || !candidate) return false
  return timingSafeEqual(digest(candidate), digest(expected))
}

/** The cookie holds a value derived from the token, never the token itself. */
export const sessionValue = (token = process.env.STATUS_API_TOKEN) =>
  createHash('sha256').update(`status-page-session:${token}`).digest('hex')

export const isValidSession = (cookie, token = process.env.STATUS_API_TOKEN) =>
  Boolean(token) && isValidToken(cookie, sessionValue(token))
