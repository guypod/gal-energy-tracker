import { useState } from 'react'
import { LogEntryScreen } from './screens/LogEntryScreen'
import { SettingsScreen } from './screens/SettingsScreen'

type Screen = 'log' | 'settings'

export default function App() {
  const [screen, setScreen] = useState<Screen>('log')

  return (
    <div className="fixed inset-0 bg-[#FAFAF8] overflow-hidden">
      {screen === 'log' && <LogEntryScreen onOpenSettings={() => setScreen('settings')} />}
      {screen === 'settings' && <SettingsScreen onBack={() => setScreen('log')} />}
    </div>
  )
}
