import { db, type EnergyEntry, type CachedHistoryEntry } from './database'

export async function addEntry(entry: EnergyEntry): Promise<void> {
  await db.entries.add(entry)
}

export async function updateNotes(id: string, notes: string): Promise<void> {
  await db.entries.update(id, { notes })
}

export async function updateLocation(
  id: string,
  latitude: number,
  longitude: number,
  locationLabel?: string,
): Promise<void> {
  await db.entries.update(id, { latitude, longitude, locationLabel })
}

export async function markSynced(id: string, notionPageId: string): Promise<void> {
  await db.entries.update(id, { synced: true, notionPageId, syncError: undefined })
}

export async function markSyncError(id: string, error: string, retryCount: number): Promise<void> {
  await db.entries.update(id, { syncError: error, retryCount })
}

export async function getPendingEntries(): Promise<EnergyEntry[]> {
  return db.entries
    .filter((e) => !e.synced && e.retryCount < 5)
    .sortBy('timestamp')
}

export async function getPendingCount(): Promise<number> {
  return db.entries.filter((e) => !e.synced).count()
}

export async function getSetting(key: string): Promise<string | undefined> {
  const row = await db.settings.get(key)
  return row?.value
}

export async function setSetting(key: string, value: string): Promise<void> {
  await db.settings.put({ key, value })
}

// ── History cache ────────────────────────────────────────────────────────────

export async function getCachedHistory(): Promise<CachedHistoryEntry[]> {
  return db.historyCache.orderBy('timestamp').reverse().toArray()
}

export async function replaceCachedHistory(entries: CachedHistoryEntry[]): Promise<void> {
  await db.transaction('rw', db.historyCache, async () => {
    await db.historyCache.clear()
    await db.historyCache.bulkPut(entries)
  })
  await setSetting('historyCacheTime', new Date().toISOString())
}

export async function getCacheAge(): Promise<string | undefined> {
  return getSetting('historyCacheTime')
}
