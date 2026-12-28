'use client'

import { useSyncExternalStore } from 'react'

const format = (iso, timeZone) =>
  new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone }).format(new Date(iso))

const subscribe = () => () => {}

/** Shows UTC in the server's HTML, then switches to the visitor's own time zone. */
export function LocalTime({ iso }) {
  const label = useSyncExternalStore(
    subscribe,
    () => format(iso),
    () => `${format(iso, 'UTC')} UTC`,
  )
  return <time dateTime={iso}>{label}</time>
}
