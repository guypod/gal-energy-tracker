import { Client } from '@notionhq/client'
import type { EnergyEntry } from '../db/database'
import { hueToCategory } from '../utils/colorUtils'
import { formatEntryTitle } from '../utils/dateUtils'

function makeClient(apiKey: string) {
  return new Client({ auth: apiKey })
}

function hexToHue(hex: string): number {
  const r = parseInt(hex.slice(1, 3), 16) / 255
  const g = parseInt(hex.slice(3, 5), 16) / 255
  const b = parseInt(hex.slice(5, 7), 16) / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const d = max - min
  if (d === 0) return 0
  let h = 0
  if (max === r) h = ((g - b) / d) % 6
  else if (max === g) h = (b - r) / d + 2
  else h = (r - g) / d + 4
  return Math.round(h * 60 + (h < 0 ? 360 : 0))
}

export async function verifyCredentials(apiKey: string, dbId: string): Promise<void> {
  const client = makeClient(apiKey)
  // Will throw if credentials are invalid
  await client.databases.retrieve({ database_id: dbId })
}

export async function createPage(entry: EnergyEntry, apiKey: string, dbId: string): Promise<string> {
  const client = makeClient(apiKey)
  const hue = hexToHue(entry.colorHex)
  const category = hueToCategory(hue)
  const title = formatEntryTitle(entry.energyLevel, entry.colorHex, entry.timestamp)

  const response = await client.pages.create({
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

  return response.id
}
