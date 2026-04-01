import type { VercelRequest, VercelResponse } from '@vercel/node'
import { Client } from '@notionhq/client'

// Thin proxy: receives { action, apiKey, dbId, ...payload } from the browser,
// calls Notion server-side (no CORS issues), returns result.

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { action, apiKey, dbId, entry, cursor } = req.body as {
    action: 'verify' | 'createPage' | 'setupSchema' | 'queryEntries'
    apiKey: string
    dbId: string
    cursor?: string
    entry?: {
      id: string
      timestamp: string
      colorHex: string
      energyLevel: number
      notes?: string
      latitude?: number
      longitude?: number
      locationLabel?: string
    }
  }

  if (!apiKey || !dbId) return res.status(400).json({ error: 'apiKey and dbId are required' })

  const notion = new Client({ auth: apiKey })

  try {
    if (action === 'verify') {
      await notion.databases.retrieve({ database_id: dbId })
      return res.status(200).json({ ok: true })
    }

    if (action === 'createPage') {
      if (!entry) return res.status(400).json({ error: 'entry is required' })

      const hue = hexToHue(entry.colorHex)
      const category = hueToCategory(hue)
      const title = formatTitle(entry.energyLevel, entry.colorHex, entry.timestamp)

      const page = await notion.pages.create({
        parent: { database_id: dbId },
        properties: {
          title: { title: [{ text: { content: title } }] },
          Timestamp: { date: { start: entry.timestamp } },
          'Energy Level': { number: entry.energyLevel },
          Color: { rich_text: [{ text: { content: entry.colorHex } }] },
          'Color Swatch': { select: { name: category } },
          Notes: { rich_text: [{ text: { content: entry.notes ?? '' } }] },
          ...(entry.latitude != null ? { Latitude: { number: entry.latitude } } : {}),
          ...(entry.longitude != null ? { Longitude: { number: entry.longitude } } : {}),
          ...(entry.locationLabel ? { Location: { rich_text: [{ text: { content: entry.locationLabel } }] } } : {}),
          'Device Entry ID': { rich_text: [{ text: { content: entry.id } }] },
          'Synced At': { date: { start: new Date().toISOString() } },
        },
      })

      return res.status(200).json({ pageId: page.id })
    }

    if (action === 'setupSchema') {
      await notion.databases.update({
        database_id: dbId,
        properties: {
          Timestamp:        { date: {} },
          'Energy Level':   { number: { format: 'number' } },
          Color:            { rich_text: {} },
          'Color Swatch':   { select: { options: [
            { name: 'Red',    color: 'red' },
            { name: 'Orange', color: 'orange' },
            { name: 'Yellow', color: 'yellow' },
            { name: 'Green',  color: 'green' },
            { name: 'Blue',   color: 'blue' },
            { name: 'Violet', color: 'purple' },
            { name: 'Pink',   color: 'pink' },
          ]}},
          Notes:            { rich_text: {} },
          Latitude:         { number: { format: 'number' } },
          Longitude:        { number: { format: 'number' } },
          Location:         { rich_text: {} },
          'Device Entry ID':{ rich_text: {} },
          'Synced At':      { date: {} },
        },
      })
      return res.status(200).json({ ok: true })
    }

    if (action === 'queryEntries') {
      const response = await notion.databases.query({
        database_id: dbId,
        page_size: 100,
        ...(cursor ? { start_cursor: cursor } : {}),
        sorts: [{ property: 'Timestamp', direction: 'descending' }],
      })

      const entries = response.results.map((page: any) => {
        const p = page.properties
        return {
          id: page.id,
          timestamp: p.Timestamp?.date?.start ?? null,
          energyLevel: p['Energy Level']?.number ?? null,
          colorHex: p.Color?.rich_text?.[0]?.plain_text ?? null,
          notes: p.Notes?.rich_text?.[0]?.plain_text ?? '',
          location: p.Location?.rich_text?.[0]?.plain_text ?? '',
        }
      })

      return res.status(200).json({
        entries,
        nextCursor: response.has_more ? response.next_cursor : null,
      })
    }

    return res.status(400).json({ error: 'Unknown action' })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err)
    const status = message.includes('unauthorized') || message.includes('401') ? 401
      : message.includes('not_found') || message.includes('404') ? 404
      : 500
    return res.status(status).json({ error: message })
  }
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function hexToHue(hex: string): number {
  const r = parseInt(hex.slice(1, 3), 16) / 255
  const g = parseInt(hex.slice(3, 5), 16) / 255
  const b = parseInt(hex.slice(5, 7), 16) / 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min
  if (d === 0) return 0
  let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return Math.round(h * 60 + (h < 0 ? 360 : 0))
}

function hueToCategory(hue: number): string {
  if (hue < 15 || hue >= 345) return 'Red'
  if (hue < 45) return 'Orange'
  if (hue < 75) return 'Yellow'
  if (hue < 165) return 'Green'
  if (hue < 255) return 'Blue'
  if (hue < 285) return 'Violet'
  return 'Pink'
}

function formatTitle(level: number, hex: string, timestamp: string): string {
  const date = new Date(timestamp).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  return `Energy ${level} — ${hex} — ${date}`
}
