import { useCallback, useEffect, useRef, useState } from 'react'
import type { HistoryEntry } from '../services/notion'
import { getCachedHistory, getCacheAge } from '../db/entries'
import { refreshHistoryCache } from '../services/sync'

interface Props {
  onBack: () => void
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60_000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export function HistoryScreen({ onBack }: Props) {
  const [entries, setEntries] = useState<HistoryEntry[]>([])
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [cacheTime, setCacheTime] = useState<string | null>(null)
  const [initialLoad, setInitialLoad] = useState(true)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Load from cache on mount
  useEffect(() => {
    (async () => {
      const [cached, age] = await Promise.all([getCachedHistory(), getCacheAge()])
      setEntries(cached)
      setCacheTime(age ?? null)
      setInitialLoad(false)
    })()
  }, [])

  const handleRefresh = useCallback(async () => {
    setRefreshing(true)
    setError('')
    try {
      const fresh = await refreshHistoryCache()
      setEntries(fresh)
      const age = await getCacheAge()
      setCacheTime(age ?? null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refresh.')
    } finally {
      setRefreshing(false)
    }
  }, [])

  return (
    <div className="flex flex-col h-full bg-[#FAFAF8]" style={{ maxWidth: 480, margin: '0 auto' }}>
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 pt-14 pb-2 flex-shrink-0"
        style={{ paddingTop: 'max(3.5rem, calc(env(safe-area-inset-top) + 1rem))' }}
      >
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="text-gray-400 text-2xl leading-none" aria-label="Back">←</button>
          <h1 className="text-xl font-semibold text-gray-900">History</h1>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="text-[13px] font-medium text-gray-400 active:opacity-60 disabled:opacity-40"
        >
          {refreshing ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      {/* Cache age */}
      {cacheTime && (
        <p className="px-5 text-[11px] text-gray-300 mb-1">
          Updated {timeAgo(cacheTime)}
        </p>
      )}

      {/* Error */}
      {error && (
        <div className="mx-5 mb-2 py-2 px-4 rounded-xl bg-red-50 text-red-500 text-sm text-center">
          {error}
        </div>
      )}

      {/* List */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 pb-10">
        {initialLoad && (
          <p className="text-center text-sm text-gray-400 mt-12">Loading…</p>
        )}

        {!initialLoad && entries.length === 0 && !error && (
          <div className="text-center mt-12">
            <p className="text-sm text-gray-400">No entries yet.</p>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="mt-3 text-sm font-medium disabled:opacity-40"
              style={{ color: '#A3C4BC' }}
            >
              {refreshing ? 'Loading…' : 'Load from Notion'}
            </button>
          </div>
        )}

        <div className="flex flex-col gap-3">
          {entries.map((entry) => (
            <EntryCard key={entry.id} entry={entry} />
          ))}
        </div>

        {entries.length > 0 && (
          <p className="text-center text-xs text-gray-300 py-4">
            {entries.length} entries
          </p>
        )}
      </div>
    </div>
  )
}

function EntryCard({ entry }: { entry: HistoryEntry }) {
  const date = entry.timestamp
    ? new Date(entry.timestamp).toLocaleDateString('en-GB', {
        day: 'numeric', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      })
    : '—'

  return (
    <div className="flex gap-3 bg-white rounded-2xl shadow-sm p-3.5 items-start">
      {/* Color dot */}
      <div
        className="w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center text-white text-sm font-bold shadow-sm"
        style={{ backgroundColor: entry.colorHex ?? '#ccc' }}
      >
        {entry.energyLevel ?? '?'}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-400">{date}</p>
        {entry.location && (
          <p className="text-xs text-gray-300 truncate">{entry.location}</p>
        )}
        {entry.notes && (
          <p className="text-sm text-gray-600 mt-1 leading-relaxed">{entry.notes}</p>
        )}
      </div>
    </div>
  )
}
