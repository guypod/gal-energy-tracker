import { getPendingEntries, markSynced, markSyncError, replaceCachedHistory } from '../db/entries'
import { createPage, queryEntries, type HistoryEntry } from './notion'
import { getSetting } from '../db/entries'

const BATCH_SIZE = 10
let syncTimer: ReturnType<typeof setTimeout> | null = null
let isSyncing = false

function scheduleRetry(delayMs: number) {
  if (syncTimer) clearTimeout(syncTimer)
  syncTimer = setTimeout(() => drainQueue(), delayMs)
}

function backoffMs(retryCount: number): number {
  return Math.min(30_000 * Math.pow(2, retryCount), 300_000)
}

export async function drainQueue(): Promise<void> {
  if (isSyncing) return
  isSyncing = true

  try {
    const apiKey = await getSetting('notionApiKey')
    const dbId = await getSetting('notionDbId')
    if (!apiKey || !dbId) return

    const pending = await getPendingEntries()
    const batch = pending.slice(0, BATCH_SIZE)

    for (const entry of batch) {
      try {
        const pageId = await createPage(entry, apiKey, dbId)
        await markSynced(entry.id, pageId)
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err)
        const newRetryCount = entry.retryCount + 1
        await markSyncError(entry.id, message, newRetryCount)

        // Stop entire batch on auth errors
        if (message.includes('401') || message.includes('403') || message.includes('unauthorized')) {
          break
        }
        // Back off and retry later for transient errors
        scheduleRetry(backoffMs(newRetryCount))
        break
      }
    }
    // After successful sync, refresh the history cache in the background
    if (batch.length > 0) {
      refreshHistoryCache().catch(() => {})
    }
  } finally {
    isSyncing = false
  }
}

/** Fetch all entries from Notion and write them to the local history cache. */
export async function refreshHistoryCache(): Promise<HistoryEntry[]> {
  const apiKey = await getSetting('notionApiKey')
  const dbId = await getSetting('notionDbId')
  if (!apiKey || !dbId) return []

  const all: HistoryEntry[] = []
  let cursor: string | undefined
  do {
    const page = await queryEntries(apiKey, dbId, cursor)
    all.push(...page.entries)
    cursor = page.nextCursor ?? undefined
  } while (cursor)

  await replaceCachedHistory(all)
  return all
}
