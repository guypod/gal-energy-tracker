import { useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { ColorWheel } from '../components/ColorWheel'
import { EnergyArc } from '../components/EnergyArc'
import { LogButton } from '../components/LogButton'
import { NotesSheet } from '../components/NotesSheet'
import { SyncBadge } from '../components/SyncBadge'
import { addEntry, updateNotes, updateLocation } from '../db/entries'
import { nowISO } from '../utils/dateUtils'
import { getCurrentLocation, reverseGeocode } from '../services/location'
import { drainQueue } from '../services/sync'
import { useSync } from '../hooks/useSync'
import { useHaptics } from '../hooks/useHaptics'

interface Props {
  onOpenSettings: () => void
}

const DEFAULT_HEX = '#A3C4BC'
const DEFAULT_HUE = 165

export function LogEntryScreen({ onOpenSettings }: Props) {
  const [colorHex, setColorHex] = useState(DEFAULT_HEX)
  const [hue, setHue] = useState(DEFAULT_HUE)
  const [energy, setEnergy] = useState<number | null>(null)
  const [notesOpen, setNotesOpen] = useState(false)
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const { pendingCount, refresh } = useSync()
  const { success } = useHaptics()

  function handleColorChange(hex: string, newHue: number) {
    setColorHex(hex)
    setHue(newHue)
  }

  async function handleLog() {
    if (energy == null) return
    success()

    const id = uuidv4()
    const timestamp = nowISO()

    await addEntry({ id, timestamp, colorHex, energyLevel: energy, synced: false, retryCount: 0 })
    setPendingId(id)
    setNotesOpen(true)

    // Capture location in the background — doesn't block entry flow
    getCurrentLocation().then(async (loc) => {
      if (!loc) return
      const label = await reverseGeocode(loc.latitude, loc.longitude)
      await updateLocation(id, loc.latitude, loc.longitude, label)
    })
  }

  async function finishEntry(notes?: string) {
    if (pendingId && notes?.trim()) {
      await updateNotes(pendingId, notes.trim())
    }
    setNotesOpen(false)
    setPendingId(null)
    setEnergy(null)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
    await refresh()
    drainQueue()
  }

  return (
    <div className="flex flex-col h-full bg-[#FAFAF8]" style={{ maxWidth: 480, margin: '0 auto' }}>
      {/* Colour bar */}
      <div className="w-full flex-shrink-0 transition-colors duration-500" style={{ height: 10, backgroundColor: colorHex }} />

      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-3 pb-1 flex-shrink-0">
        <span className="text-[13px] font-semibold text-gray-700">
          {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
        <div className="flex items-center gap-3">
          <SyncBadge pendingCount={pendingCount} />
          <button onClick={onOpenSettings} className="text-gray-400 text-lg leading-none" aria-label="Settings">⚙</button>
        </div>
      </div>

      {saved && (
        <div className="mx-5 mb-1 py-2 px-4 rounded-xl bg-green-50 text-green-600 text-sm font-medium text-center">
          ✓ Entry saved
        </div>
      )}

      {/* Main content */}
      <div className="flex flex-col items-center flex-1 px-5 overflow-hidden justify-around py-2">
        <ColorWheel hue={hue} onChange={handleColorChange} />
        <EnergyArc value={energy} hue={hue} colorHex={colorHex} onChange={setEnergy} />
      </div>

      {/* CTA */}
      <div className="px-5 pb-8 pt-3 flex-shrink-0" style={{ paddingBottom: 'max(2rem, env(safe-area-inset-bottom))' }}>
        <LogButton colorHex={colorHex} disabled={energy == null} onClick={handleLog} />
      </div>

      <NotesSheet open={notesOpen} onSave={(notes) => finishEntry(notes)} onSkip={() => finishEntry()} />
    </div>
  )
}
