interface Props {
  label: string
  value: string
  placeholder?: string
  secret?: boolean
  onChange: (v: string) => void
}

export function SettingsField({ label, value, placeholder, secret, onChange }: Props) {
  return (
    <div className="py-3 px-4">
      <p className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-1">{label}</p>
      <input
        type={secret ? 'password' : 'text'}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        className="w-full bg-transparent text-[13px] text-gray-700 font-mono placeholder-gray-300 outline-none"
      />
    </div>
  )
}
