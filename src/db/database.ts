import Dexie, { type Table } from 'dexie'

export interface EnergyEntry {
  id: string
  timestamp: string
  colorHex: string
  energyLevel: number
  notes?: string
  latitude?: number
  longitude?: number
  locationLabel?: string
  synced: boolean
  syncError?: string
  retryCount: number
  notionPageId?: string
}

export interface Setting {
  key: string
  value: string
}

export interface CachedHistoryEntry {
  id: string
  timestamp: string | null
  energyLevel: number | null
  colorHex: string | null
  notes: string
  location: string
}

class EnergyDB extends Dexie {
  entries!: Table<EnergyEntry>
  settings!: Table<Setting>
  historyCache!: Table<CachedHistoryEntry>

  constructor() {
    super('EnergyTrackerDB')
    this.version(1).stores({
      entries: 'id, timestamp, synced, retryCount',
      settings: 'key',
    })
    this.version(2).stores({
      entries: 'id, timestamp, synced, retryCount',
      settings: 'key',
      historyCache: 'id, timestamp',
    })
  }
}

export const db = new EnergyDB()
