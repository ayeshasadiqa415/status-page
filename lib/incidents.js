import { randomUUID } from 'node:crypto'
import { IMPACTS, isActive } from './status.js'

/** The usual order of an incident. Steps may be skipped, and "resolved" closes it. */
export const STAGES = ['investigating', 'identified', 'monitoring', 'resolved']

export class ValidationError extends Error {
  constructor(problems) {
    super(problems.join(' '))
    this.name = 'ValidationError'
    this.problems = problems
  }
}

export class NotFoundError extends Error {}

const text = (value) => (typeof value === 'string' ? value.trim() : '')

function checkMessage(value, problems) {
  const message = text(value)
  if (!message) problems.push('Write a message for visitors.')
  if (message.length > 2000) problems.push('Keep the message under 2,000 characters.')
  return message
}

export function createIncident(input, components, now = new Date()) {
  const problems = []
  const title = text(input?.title)
  const componentIds = Array.isArray(input?.componentIds) ? [...new Set(input.componentIds)] : []

  if (!title) problems.push('Give the incident a title.')
  if (title.length > 120) problems.push('Keep the title under 120 characters.')
  if (!IMPACTS.includes(input?.impact)) problems.push(`Impact has to be one of: ${IMPACTS.join(', ')}.`)
  if (componentIds.length === 0) problems.push('Choose at least one affected service.')
  if (componentIds.some((id) => !components.some((component) => component.id === id))) {
    problems.push('One of the affected services does not exist.')
  }
  const message = checkMessage(input?.message, problems)
  if (problems.length > 0) throw new ValidationError(problems)

  const at = now.toISOString()
  return {
    id: randomUUID().slice(0, 8),
    title,
    impact: input.impact,
    componentIds,
    startedAt: at,
    resolvedAt: null,
    updates: [{ at, stage: 'investigating', message }],
  }
}

export function addUpdate(incident, input, now = new Date()) {
  if (!isActive(incident)) throw new ValidationError(['This incident is already resolved.'])

  const problems = []
  if (!STAGES.includes(input?.stage)) problems.push(`Stage has to be one of: ${STAGES.join(', ')}.`)
  const message = checkMessage(input?.message, problems)
  if (problems.length > 0) throw new ValidationError(problems)

  const at = now.toISOString()
  return {
    ...incident,
    resolvedAt: input.stage === 'resolved' ? at : null,
    updates: [...incident.updates, { at, stage: input.stage, message }],
  }
}
