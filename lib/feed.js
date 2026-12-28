const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }

export const escapeXml = (text) =>
  text
    // Control characters are not allowed in XML, not even escaped.
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
    .replace(/[&<>"']/g, (character) => ENTITIES[character])

/** One feed item per update, newest first, so readers announce progress as well as new incidents. */
export function buildFeed(incidents, siteUrl, limit = 50) {
  const items = incidents
    .flatMap((incident) => incident.updates.map((update, index) => ({ incident, update, index })))
    .sort((a, b) => b.update.at.localeCompare(a.update.at))
    .slice(0, limit)
    .map(({ incident, update, index }) => {
      const link = escapeXml(`${siteUrl}/incidents/${incident.id}`)
      return `    <item>
      <title>${escapeXml(`${incident.title} (${update.stage})`)}</title>
      <link>${link}</link>
      <guid isPermaLink="false">${escapeXml(`${incident.id}-${index}`)}</guid>
      <pubDate>${new Date(update.at).toUTCString()}</pubDate>
      <description>${escapeXml(update.message)}</description>
    </item>`
    })

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Service status</title>
    <link>${escapeXml(siteUrl)}</link>
    <description>Incidents and their progress</description>
${items.join('\n')}
  </channel>
</rss>
`
}
