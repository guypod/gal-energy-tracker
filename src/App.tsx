import { useState } from 'react'
import { LogEntryScreen } from './screens/LogEntryScreen'
import { SettingsScreen } from './screens/SettingsScreen'
import { HistoryScreen } from './screens/HistoryScreen'

type Screen = 'log' | 'settings' | 'history'

export default function App() {
  const [screen, setScreen] = useState<Screen>('log')

  return (
    <div className="fixed inset-0 bg-[#FAFAF8] overflow-hidden">
      {screen === 'log' && (
        <LogEntryScreen
          onOpenSettings={() => setScreen('settings')}
          onOpenHistory={() => setScreen('history')}
        />
      )}
      {screen === 'settings' && <SettingsScreen onBack={() => setScreen('log')} />}
      {screen === 'history' && <HistoryScreen onBack={() => setScreen('log')} />}
    </div>
  )
}
