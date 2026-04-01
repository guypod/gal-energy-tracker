import { useEffect, useState } from 'react'
import { getSetting, setSetting } from '../db/entries'

export interface Settings {
  notionApiKey: string
  notionDbId: string
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings>({ notionApiKey: '', notionDbId: '' })
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    Promise.all([getSetting('notionApiKey'), getSetting('notionDbId')]).then(([key, id]) => {
      setSettings({ notionApiKey: key ?? '', notionDbId: id ?? '' })
      setLoaded(true)
    })
  }, [])

  async function save(next: Settings) {
    await Promise.all([
      setSetting('notionApiKey', next.notionApiKey),
      setSetting('notionDbId', next.notionDbId),
    ])
    setSettings(next)
  }

  return { settings, loaded, save }
}
