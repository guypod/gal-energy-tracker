import type { EnergyEntry } from '../db/database'
import { getSetting } from '../db/entries'

const PROXY = '/api/notion'

async function post(body: object): Promise<Response> {
  const res = await fetch(PROXY, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const data = await res.json().catch(() => ({})) as { error?: string }
    throw new Error(data.error ?? `HTTP ${res.status}`)
  }
  return res
}

export async function verifyCredentials(apiKey: string, dbId: string): Promise<void> {
  await post({ action: 'verify', apiKey, dbId })
}

export async function createPage(entry: EnergyEntry, apiKey: string, dbId: string): Promise<string> {
  const res = await post({ action: 'createPage', apiKey, dbId, entry })
  const data = await res.json() as { pageId: string }
  return data.pageId
}

export async function setupSchema(apiKey: string, dbId: string): Promise<void> {
  await post({ action: 'setupSchema', apiKey, dbId })
}

export async function getCredentials(): Promise<{ apiKey: string; dbId: string } | null> {
  const [apiKey, dbId] = await Promise.all([getSetting('notionApiKey'), getSetting('notionDbId')])
  if (!apiKey || !dbId) return null
  return { apiKey, dbId }
}
