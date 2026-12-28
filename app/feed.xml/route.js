import { buildFeed } from '../../lib/feed.js'
import { store } from '../../lib/store.js'

export async function GET(request) {
  // Behind a proxy or in a container, request.url holds the internal address, so use what the visitor asked for.
  const protocol = request.headers.get('x-forwarded-proto') ?? 'http'
  const siteUrl = (process.env.SITE_URL || `${protocol}://${request.headers.get('host')}`).replace(/\/$/, '')
  const { incidents } = await store.read()
  return new Response(buildFeed(incidents, siteUrl), {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  })
}
