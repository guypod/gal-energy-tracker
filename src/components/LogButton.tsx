import { textColorForBg } from '../utils/colorUtils'

interface Props {
  colorHex: string
  disabled: boolean
  onClick: () => void
}

export function LogButton({ colorHex, disabled, onClick }: Props) {
  const fg = textColorForBg(colorHex)

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="w-full h-14 rounded-2xl text-base font-semibold tracking-wide transition-all duration-300 active:scale-95 disabled:opacity-40"
      style={{
        backgroundColor: disabled ? '#CCCCCC' : colorHex,
        color: disabled ? '#fff' : fg,
        boxShadow: disabled ? 'none' : `0 4px 18px ${colorHex}77`,
      }}
    >
      Log it
    </button>
  )
}
