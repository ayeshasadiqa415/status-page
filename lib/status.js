const DAY = 24 * 60 * 60 * 1000

export const HISTORY_DAYS = 90

/** From least to most serious. */
export const IMPACTS = ['degraded', 'outage']

export const STATUS_LABELS = {
  operational: 'Operational',
  degraded: 'Slow or unreliable',
  outage: 'Down',
}

export const isActive = (incident) => incident.resolvedAt === null

const worst = (impacts) => IMPACTS.findLast((impact) => impacts.includes(impact)) ?? 'operational'

/** The status of one component, or of the whole page when no component is given. */
export function currentStatus(incidents, componentId) {
  const affecting = incidents.filter(
    (incident) => isActive(incident) && (!componentId || incident.componentIds.includes(componentId)),
  )
  return worst(affecting.map((incident) => incident.impact))
}

/** Adds up intervals, counting time that several of them share only once. */
export function totalLength(intervals) {
  let total = 0
  let coveredUntil = -Infinity
  for (const [start, end] of intervals.toSorted((a, b) => a[0] - b[0])) {
    const from = Math.max(start, coveredUntil)
    if (end > from) {
      total += end - from
      coveredUntil = end
    }
  }
  return total
}

/** The part of an incident that falls inside a window, or null when there is none. */
function clip(incident, from, to, now) {
  const start = Math.max(Date.parse(incident.startedAt), from)
  const end = Math.min(incident.resolvedAt ? Date.parse(incident.resolvedAt) : now, to)
  return end > start ? [start, end] : null
}

/**
 * Describes each of the last days (in UTC, oldest first) for one component.
 * Only outages count as downtime. Degraded service is shown but does not lower the uptime.
 */
export function componentHistory(incidents, componentId, now = Date.now(), days = HISTORY_DAYS) {
  const today = Math.floor(now / DAY) * DAY
  const relevant = incidents.filter((incident) => incident.componentIds.includes(componentId))

  return Array.from({ length: days }, (_, index) => {
    const from = today - (days - 1 - index) * DAY
    const to = Math.min(from + DAY, now)
    const inDay = relevant.filter((incident) => clip(incident, from, to, now))
    const outages = inDay.filter((incident) => incident.impact === 'outage')

    return {
      date: new Date(from).toISOString().slice(0, 10),
      status: worst(inDay.map((incident) => incident.impact)),
      downMinutes: Math.round(totalLength(outages.map((incident) => clip(incident, from, to, now))) / 60_000),
      incidents: inDay.map(({ id, title }) => ({ id, title })),
    }
  })
}

export function uptimePercent(incidents, componentId, now = Date.now(), days = HISTORY_DAYS) {
  const from = Math.floor(now / DAY) * DAY - (days - 1) * DAY
  const outages = incidents
    .filter((incident) => incident.impact === 'outage' && incident.componentIds.includes(componentId))
    .map((incident) => clip(incident, from, now, now))
    .filter(Boolean)
  return now > from ? 100 * (1 - totalLength(outages) / (now - from)) : 100
}

/** Rounds down, so that 99.996% is never shown as a perfect 100%. */
export const formatUptime = (percent) => `${(Math.floor(percent * 100 + 1e-6) / 100).toFixed(2)}%`

export function formatDuration(minutes) {
  if (minutes < 1) return 'under a minute'
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  if (hours >= 48) return `${Math.floor(hours / 24)} days`
  const rest = minutes % 60
  return rest ? `${hours} h ${rest} min` : `${hours} h`
}
