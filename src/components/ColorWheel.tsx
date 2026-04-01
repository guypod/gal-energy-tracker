import Wheel from '@uiw/react-color-wheel'
import { hsvaToHex, hsvaToHsla } from '@uiw/color-convert'
import { useState } from 'react'

type Hsva = { h: number; s: number; v: number; a: number }

interface Props {
  /** Current hue (0–360), used to initialise and sync the arc colour. */
  hue: number
  /** Called with the full hex string whenever the wheel moves. */
  onChange: (hex: string, hue: number) => void
}

export function ColorWheel({ hue, onChange }: Props) {
  const [hsva, setHsva] = useState<Hsva>({ h: hue, s: 70, v: 80, a: 1 })

  function handleChange(newColor: { hsva: Hsva }) {
    const next = { ...hsva, ...newColor.hsva }
    setHsva(next)
    const hex = hsvaToHex(next)
    const { h } = hsvaToHsla(next)
    onChange(hex, h)
  }

  const previewHex = hsvaToHex(hsva)

  return (
    <div className="flex flex-col items-center gap-3">
      <Wheel color={hsva} onChange={handleChange} width={200} height={200} />
      {/* Swatch */}
      <div
        className="w-9 h-9 rounded-full border-2 border-white shadow-md transition-colors duration-300"
        style={{
          backgroundColor: previewHex,
          boxShadow: `0 2px 12px ${previewHex}88`,
        }}
      />
    </div>
  )
}
