import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  componentHistory,
  currentStatus,
  formatDuration,
  formatUptime,
  totalLength,
  uptimePercent,
} from '../lib/status.js'

const now = Date.parse('2026-03-10T12:00:00Z')
const incident = (startedAt, resolvedAt, impact = 'outage', componentIds = ['api']) => ({
  id: startedAt,
  title: 'Problem',
  impact,
  componentIds,
  startedAt,
  resolvedAt,
})

describe('currentStatus', () => {
  it('takes the worst active incident and ignores resolved ones', () => {
    const incidents = [
      incident('2026-03-10T10:00:00Z', null, 'degraded'),
      incident('2026-03-10T11:00:00Z', null, 'outage', ['web']),
      incident('2026-03-09T11:00:00Z', '2026-03-09T12:00:00Z', 'outage', ['email']),
    ]
    assert.equal(currentStatus(incidents), 'outage')
    assert.equal(currentStatus(incidents, 'api'), 'degraded')
    assert.equal(currentStatus(incidents, 'email'), 'operational')
  })
})

it('counts shared time once', () => {
  assert.equal(
    totalLength([
      [5, 20],
      [0, 10],
      [6, 8],
      [30, 31],
    ]),
    21,
  )
})

describe('componentHistory', () => {
  it('splits an incident across midnight', () => {
    const days = componentHistory([incident('2026-03-08T23:30:00Z', '2026-03-09T00:45:00Z')], 'api', now, 3)
    assert.deepEqual(
      days.map((day) => [day.date, day.downMinutes]),
      [
        ['2026-03-08', 30],
        ['2026-03-09', 45],
        ['2026-03-10', 0],
      ],
    )
  })

  it('counts an unresolved incident up to now', () => {
    const [today] = componentHistory([incident('2026-03-10T11:20:00Z', null)], 'api', now, 1)
    assert.equal(today.downMinutes, 40)
  })

  it('shows degraded days without counting downtime', () => {
    const [today] = componentHistory([incident('2026-03-10T11:00:00Z', null, 'degraded')], 'api', now, 1)
    assert.equal(today.status, 'degraded')
    assert.equal(today.downMinutes, 0)
  })
})

describe('uptimePercent', () => {
  it('measures outages against the time that has passed', () => {
    // Today has lasted 12 hours so far, and 3 of them were down.
    assert.equal(uptimePercent([incident('2026-03-10T09:00:00Z', null)], 'api', now, 1), 75)
  })

  it('does not count overlapping outages twice', () => {
    const incidents = [
      incident('2026-03-10T00:00:00Z', '2026-03-10T06:00:00Z'),
      incident('2026-03-10T03:00:00Z', '2026-03-10T06:00:00Z'),
    ]
    assert.equal(uptimePercent(incidents, 'api', now, 1), 50)
  })
})

it('never rounds up to 100%', () => {
  assert.equal(formatUptime(99.999), '99.99%')
  assert.equal(formatUptime(100), '100.00%')
  assert.equal(formatUptime(99.95), '99.95%')
})

it('formats durations', () => {
  assert.deepEqual([0, 45, 60, 85, 2880].map(formatDuration), [
    'under a minute',
    '45 min',
    '1 h',
    '1 h 25 min',
    '2 days',
  ])
})
