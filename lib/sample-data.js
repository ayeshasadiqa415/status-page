const MINUTE = 60_000
const DAY = 24 * 60 * MINUTE

/** Example services and incidents for the first start, dated relative to now. */
export function createSampleData(now = Date.now()) {
  const incident = (id, title, impact, componentIds, daysAgo, steps) => {
    const startedAt = now - daysAgo * DAY
    const updates = steps.map(([minutes, stage, message]) => ({
      at: new Date(startedAt + minutes * MINUTE).toISOString(),
      stage,
      message,
    }))
    const last = updates.at(-1)
    return {
      id,
      title,
      impact,
      componentIds,
      startedAt: new Date(startedAt).toISOString(),
      resolvedAt: last.stage === 'resolved' ? last.at : null,
      updates,
    }
  }

  return {
    components: [
      { id: 'web', name: 'Web app', description: 'Sign-in, dashboard and settings' },
      { id: 'api', name: 'Public API', description: 'Requests from your own systems' },
      { id: 'payments', name: 'Payments', description: 'Card payments and payouts' },
      { id: 'email', name: 'Email delivery', description: 'Receipts, invitations and alerts' },
    ],
    incidents: [
      incident('email-delay', 'Receipts arrive late', 'degraded', ['email'], 0.06, [
        [0, 'investigating', 'Some receipts take up to 20 minutes to arrive. Payments themselves are not affected.'],
        [31, 'identified', 'Our email provider is working through a backlog. No receipts have been lost.'],
      ]),
      incident('api-errors', 'API requests fail', 'outage', ['api', 'web'], 6.4, [
        [0, 'investigating', 'Around half of all API requests return an error.'],
        [18, 'identified', 'A database change made some queries time out. We are rolling it back.'],
        [47, 'monitoring', 'The change is rolled back and requests succeed again.'],
        [85, 'resolved', 'Requests have been stable for half an hour.'],
      ]),
      incident('payment-retries', 'Some card payments need a second try', 'degraded', ['payments'], 11.2, [
        [0, 'investigating', 'A small share of card payments are declined at the first attempt.'],
        [140, 'resolved', 'The card network has fixed the fault. Nobody was charged twice.'],
      ]),
      incident('web-login', 'Sign-in unavailable', 'outage', ['web'], 38.7, [
        [0, 'investigating', 'Nobody can sign in at the moment. People already signed in are not affected.'],
        [26, 'resolved', 'An expired certificate was replaced. We now get a warning 30 days ahead.'],
      ]),
      incident('api-slow', 'Slow API responses', 'degraded', ['api'], 63.1, [
        [0, 'investigating', 'Responses take about three times as long as usual.'],
        [95, 'resolved', 'We added capacity and response times are back to normal.'],
      ]),
    ],
  }
}
