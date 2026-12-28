'use client'

import { useState } from 'react'
import { formatDuration, STATUS_LABELS } from '../lib/status.js'

const dayFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const formatDay = (date) => dayFormat.format(new Date(`${date}T00:00:00Z`))

function describe(day) {
  if (day.status === 'operational') return `${formatDay(day.date)}: no problems`
  const down =
    day.downMinutes > 0 ? `down for ${formatDuration(day.downMinutes)}` : STATUS_LABELS[day.status].toLowerCase()
  return `${formatDay(day.date)}: ${down}. ${day.incidents.map(({ title }) => title).join(', ')}`
}

/**
 * One bar per day. The chart is a single tab stop, and the arrow keys move through
 * the days, so keyboard users do not have to step through 90 separate buttons.
 */
export function UptimeBars({ name, days, uptime }) {
  const [selected, setSelected] = useState(null)
  const last = days.length - 1

  function onKeyDown(event) {
    const current = selected ?? last
    const next = {
      ArrowLeft: Math.max(0, current - 1),
      ArrowRight: Math.min(last, current + 1),
      Home: 0,
      End: last,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    setSelected(next)
  }

  return (
    <div className="uptime">
      <div
        className="bars"
        role="slider"
        tabIndex={0}
        aria-label={`${name}, day by day`}
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={selected ?? last}
        aria-valuetext={describe(days[selected ?? last])}
        onKeyDown={onKeyDown}
        onFocus={() => setSelected((current) => current ?? last)}
        onBlur={() => setSelected(null)}
        onPointerLeave={() => setSelected(null)}
      >
        {days.map((day, index) => (
          <span
            key={day.date}
            className={`bar ${day.status}${index === selected ? ' selected' : ''}`}
            onPointerEnter={() => setSelected(index)}
          />
        ))}
      </div>
      <p className="bars-foot muted">
        <span>{selected === null ? `${formatDay(days[0].date)} to today` : describe(days[selected])}</span>
        <span>{uptime} uptime</span>
      </p>
    </div>
  )
}
