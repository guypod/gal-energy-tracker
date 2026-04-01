import { useCallback, useEffect, useRef, useState } from 'react'
import { queryEntries, getCredentials, type HistoryEntry } from '../services/notion'

interface Props {
  onBack: () => void
}

export function HistoryScreen({ onBack }: Props) {
  const [entries, setEntries] = useState<HistoryEntry[]>([])
  const [cursor, setCursor] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [initialLoad, setInitialLoad] = useState(true)
  const scrollRef = useRef<HTMLDivElement>(null)

  const loadPage = useCallback(async (nextCursor?: string) => {
    setLoading(true)
    setError('')
    try {
      const creds = await getCredentials()
      if (!creds) {
        setError('Configure Notion in Settings first.')
        setLoading(false)
        setInitialLoad(false)
        return
      }
      const result = await queryEntries(creds.apiKey, creds.dbId, nextCursor)
      setEntries((prev) => nextCursor ? [...prev, ...result.entries] : result.entries)
      setCursor(result.nextCursor)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load entries.')
    } finally {
      setLoading(false)
      setInitialLoad(false)
    }
  }, [])

  useEffect(() => { loadPage() }, [loadPage])

  // Infinite scroll — load more when near bottom
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    function onScroll() {
      if (!el || loading || !cursor) return
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - 200) {
        loadPage(cursor)
      }
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [cursor, loading, loadPage])

  return (
    <div className="flex flex-col h-full bg-[#FAFAF8]" style={{ maxWidth: 480, margin: '0 auto' }}>
      {/* Header */}
      <div
        className="flex items-center gap-3 px-5 pt-14 pb-3 flex-shrink-0"
        style={{ paddingTop: 'max(3.5rem, calc(env(safe-area-inset-top) + 1rem))' }}
      >
        <button onClick={onBack} className="text-gray-400 text-2xl leading-none" aria-label="Back">←</button>
        <h1 className="text-xl font-semibold text-gray-900">History</h1>
      </div>

      {/* Error */}
      {error && (
        <div className="mx-5 mb-2 py-2 px-4 rounded-xl bg-red-50 text-red-500 text-sm text-center">
          {error}
        </div>
      )}

      {/* List */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 pb-10">
        {initialLoad && loading && (
          <p className="text-center text-sm text-gray-400 mt-12">Loading…</p>
        )}

        {!initialLoad && entries.length === 0 && !error && (
          <p className="text-center text-sm text-gray-400 mt-12">No entries yet.</p>
        )}

        <div className="flex flex-col gap-3">
          {entries.map((entry) => (
            <EntryCard key={entry.id} entry={entry} />
          ))}
        </div>

        {/* Load more spinner */}
        {loading && !initialLoad && (
          <p className="text-center text-sm text-gray-400 py-4">Loading more…</p>
        )}
        {!cursor && entries.length > 0 && !loading && (
          <p className="text-center text-xs text-gray-300 py-4">End of history</p>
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
        {/* Date + location */}
        <p className="text-xs text-gray-400">{date}</p>
        {entry.location && (
          <p className="text-xs text-gray-300 truncate">{entry.location}</p>
        )}
        {/* Notes */}
        {entry.notes && (
          <p className="text-sm text-gray-600 mt-1 leading-relaxed">{entry.notes}</p>
        )}
      </div>
    </div>
  )
}
