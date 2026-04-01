import { useState } from 'react'
import { SettingsField } from '../components/SettingsField'
import { useSettings } from '../hooks/useSettings'
import { useSync } from '../hooks/useSync'
import { verifyCredentials, setupSchema } from '../services/notion'

interface Props {
  onBack: () => void
}

export function SettingsScreen({ onBack }: Props) {
  const { settings, save } = useSettings()
  const { pendingCount, syncNow } = useSync()

  const [apiKey, setApiKey] = useState(settings.notionApiKey)
  const [dbId, setDbId] = useState(settings.notionDbId)
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'ok' | 'error'>('idle')
  const [testError, setTestError] = useState('')
  const [syncing, setSyncing] = useState(false)
  const [schemaStatus, setSchemaStatus] = useState<'idle' | 'running' | 'ok' | 'error'>('idle')
  const [schemaError, setSchemaError] = useState('')

  // Keep local state in sync once settings load
  if (settings.notionApiKey && !apiKey) setApiKey(settings.notionApiKey)
  if (settings.notionDbId && !dbId) setDbId(settings.notionDbId)

  async function handleSave() {
    await save({ notionApiKey: apiKey.trim(), notionDbId: dbId.trim() })
  }

  async function handleTest() {
    if (!apiKey.trim() || !dbId.trim()) {
      setTestStatus('error')
      setTestError('Enter both API key and Database ID first.')
      return
    }
    setTestStatus('testing')
    setTestError('')
    await handleSave()
    try {
      await verifyCredentials(apiKey.trim(), dbId.trim())
      setTestStatus('ok')
    } catch (err) {
      setTestStatus('error')
      setTestError(err instanceof Error ? err.message : 'Connection failed.')
    }
  }

  async function handleSetupSchema() {
    if (!apiKey.trim() || !dbId.trim()) {
      setSchemaStatus('error')
      setSchemaError('Enter and save your API key and Database ID first.')
      return
    }
    setSchemaStatus('running')
    setSchemaError('')
    await handleSave()
    try {
      await setupSchema(apiKey.trim(), dbId.trim())
      setSchemaStatus('ok')
    } catch (err) {
      setSchemaStatus('error')
      setSchemaError(err instanceof Error ? err.message : 'Failed to update schema.')
    }
  }

  async function handleSyncNow() {
    setSyncing(true)
    await syncNow()
    setSyncing(false)
  }

  return (
    <div
      className="flex flex-col h-full bg-[#FAFAF8]"
      style={{ maxWidth: 480, margin: '0 auto' }}
    >
      {/* Header */}
      <div
        className="flex items-center gap-3 px-5 pt-14 pb-4 flex-shrink-0"
        style={{ paddingTop: 'max(3.5rem, calc(env(safe-area-inset-top) + 1rem))' }}
      >
        <button onClick={onBack} className="text-gray-400 text-2xl leading-none" aria-label="Back">
          ←
        </button>
        <h1 className="text-xl font-semibold text-gray-900">Settings</h1>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-10">
        {/* Notion section */}
        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-2">
          Notion Integration
        </p>
        <div className="bg-white rounded-2xl shadow-sm divide-y divide-gray-100 mb-4">
          <SettingsField
            label="API Key"
            value={apiKey}
            placeholder="secret_…"
            secret
            onChange={setApiKey}
          />
          <SettingsField
            label="Database ID"
            value={dbId}
            placeholder="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
            onChange={setDbId}
          />
        </div>

        <button
          onClick={handleTest}
          disabled={testStatus === 'testing'}
          className="w-full h-12 rounded-2xl text-sm font-semibold text-white mb-2 transition-opacity active:opacity-80 disabled:opacity-50"
          style={{ backgroundColor: '#A3C4BC' }}
        >
          {testStatus === 'testing' ? 'Testing…' : 'Test Connection'}
        </button>

        {testStatus === 'ok' && (
          <p className="text-center text-sm text-green-500 font-medium mb-4">✓ Connected successfully</p>
        )}
        {testStatus === 'error' && (
          <p className="text-center text-sm text-red-400 mb-4">{testError || 'Connection failed.'}</p>
        )}

        {/* Database setup section */}
        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-2 mt-6">
          Database Setup
        </p>
        <div className="bg-white rounded-2xl shadow-sm px-4 py-3 mb-3">
          <p className="text-sm text-gray-600 mb-1">Set up database fields</p>
          <p className="text-xs text-gray-400 leading-relaxed">
            Adds all required columns to your Notion database — run once when setting up a new database. Safe to re-run.
          </p>
        </div>
        <button
          onClick={handleSetupSchema}
          disabled={schemaStatus === 'running'}
          className="w-full h-12 rounded-2xl text-sm font-semibold text-white mb-2 transition-opacity active:opacity-80 disabled:opacity-50"
          style={{ backgroundColor: '#A3C4BC' }}
        >
          {schemaStatus === 'running' ? 'Setting up…' : 'Set up Database Fields'}
        </button>
        {schemaStatus === 'ok' && (
          <p className="text-center text-sm text-green-500 font-medium mb-4">✓ Database fields ready</p>
        )}
        {schemaStatus === 'error' && (
          <p className="text-center text-sm text-red-400 mb-4">{schemaError}</p>
        )}

        {/* Sync section */}
        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-2 mt-2">
          Sync Status
        </p>
        <div className="bg-white rounded-2xl shadow-sm divide-y divide-gray-100 mb-4">
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-sm text-gray-600">Pending entries</span>
            <span className="text-sm font-bold" style={{ color: '#A3C4BC' }}>
              {pendingCount}
            </span>
          </div>
        </div>

        <button
          onClick={handleSyncNow}
          disabled={syncing || pendingCount === 0}
          className="w-full h-12 rounded-2xl text-sm font-semibold text-gray-500 bg-gray-100 transition-opacity active:opacity-80 disabled:opacity-40"
        >
          {syncing ? 'Syncing…' : 'Sync Now'}
        </button>

        {/* How to set up Notion */}
        <div className="mt-8 p-4 bg-gray-50 rounded-2xl">
          <p className="text-xs font-semibold text-gray-500 mb-2">How to set up Notion</p>
          <ol className="text-xs text-gray-400 space-y-1 list-decimal list-inside">
            <li>Go to notion.so/my-integrations and create an integration</li>
            <li>Copy the "Internal Integration Token" as your API Key</li>
            <li>Create a database in Notion and share it with your integration</li>
            <li>Copy the database ID from the URL (32-char string)</li>
          </ol>
        </div>
      </div>
    </div>
  )
}
