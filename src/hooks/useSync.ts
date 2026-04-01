import { useEffect, useState } from 'react'
import { drainQueue } from '../services/sync'
import { getPendingCount } from '../db/entries'

export function useSync() {
  const [pendingCount, setPendingCount] = useState(0)

  async function refresh() {
    setPendingCount(await getPendingCount())
  }

  async function syncNow() {
    await drainQueue()
    await refresh()
  }

  useEffect(() => {
    refresh()

    // Sync when tab becomes visible
    const onVisibility = () => {
      if (document.visibilityState === 'visible') syncNow()
    }
    // Sync when network comes back online
    const onOnline = () => syncNow()

    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('online', onOnline)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('online', onOnline)
    }
  }, [])

  return { pendingCount, refresh, syncNow }
}
