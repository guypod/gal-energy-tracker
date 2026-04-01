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

class EnergyDB extends Dexie {
  entries!: Table<EnergyEntry>
  settings!: Table<Setting>

  constructor() {
    super('EnergyTrackerDB')
    this.version(1).stores({
      entries: 'id, timestamp, synced, retryCount',
      settings: 'key',
    })
  }
}

export const db = new EnergyDB()
