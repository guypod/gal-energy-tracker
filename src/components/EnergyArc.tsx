interface Props {
  value: number | null
  /** Hue 0–360, used to colour the filled arc and selected dot. */
  hue: number
  /** Full hex of selected colour, for the filled track colour. */
  colorHex: string
  onChange: (v: number) => void
}

// Arc geometry: center (136, 155), radius 118
// Spans from 210° to 330° (120° total, 10 ticks)
const CX = 136
const CY = 155
const R = 118
const START_DEG = 210
const END_DEG = 330
const TOTAL_DEG = END_DEG - START_DEG

function polar(deg: number, r: number) {
  const rad = (deg * Math.PI) / 180
  return { x: CX + r * Math.cos(rad), y: CY + r * Math.sin(rad) }
}

function arcPath(fromDeg: number, toDeg: number, r: number) {
  const from = polar(fromDeg, r)
  const to = polar(toDeg, r)
  const large = toDeg - fromDeg > 180 ? 1 : 0
  return `M ${from.x} ${from.y} A ${r} ${r} 0 ${large} 1 ${to.x} ${to.y}`
}

function degForTick(i: number) {
  return START_DEG + (i / 9) * TOTAL_DEG
}

function nearestTick(svgEl: SVGSVGElement, clientX: number, clientY: number): number {
  const rect = svgEl.getBoundingClientRect()
  const scaleX = 272 / rect.width
  const scaleY = 148 / rect.height
  const x = (clientX - rect.left) * scaleX
  const y = (clientY - rect.top) * scaleY

  let best = 1
  let bestDist = Infinity
  for (let i = 0; i < 10; i++) {
    const pt = polar(degForTick(i), R)
    const d = Math.hypot(x - pt.x, y - pt.y)
    if (d < bestDist) {
      bestDist = d
      best = i + 1
    }
  }
  return best
}

export function EnergyArc({ value, colorHex, onChange }: Props) {
  const filledEndDeg = value != null ? degForTick(value - 1) : START_DEG

  function handleClick(e: React.MouseEvent<SVGSVGElement>) {
    onChange(nearestTick(e.currentTarget, e.clientX, e.clientY))
  }

  return (
    <div className="flex flex-col items-center w-full" style={{ marginTop: 4 }}>
      <p className="text-xs font-semibold tracking-widest uppercase text-gray-400 mb-1">Energy Level</p>
      <div className="relative" style={{ width: 272, height: 148 }}>
        <svg
          viewBox="0 0 272 148"
          style={{ width: 272, height: 148, cursor: 'pointer', touchAction: 'none' }}
          onClick={handleClick}
          onTouchEnd={(e) => {
            const t = e.changedTouches[0]
            if (t) onChange(nearestTick(e.currentTarget, t.clientX, t.clientY))
          }}
        >
          {/* Track */}
          <path d={arcPath(START_DEG, END_DEG, R)} stroke="#EBEBEB" strokeWidth={7} strokeLinecap="round" fill="none" />

          {/* Filled portion */}
          {value != null && value > 1 && (
            <path
              d={arcPath(START_DEG, filledEndDeg, R)}
              stroke={colorHex}
              strokeWidth={7}
              strokeLinecap="round"
              fill="none"
              style={{ transition: 'stroke 0.3s' }}
            />
          )}

          {/* Tick marks */}
          {Array.from({ length: 10 }, (_, i) => {
            const deg = degForTick(i)
            const outer = polar(deg, R)
            const inner = polar(deg, R - 11)
            const isActive = value != null && i < value
            return (
              <line
                key={i}
                x1={outer.x} y1={outer.y}
                x2={inner.x} y2={inner.y}
                stroke={isActive ? colorHex : '#D4D4D4'}
                strokeWidth={isActive ? 2.5 : 1.5}
                strokeLinecap="round"
                style={{ transition: 'stroke 0.3s' }}
              />
            )
          })}

          {/* Selected dot */}
          {value != null && (() => {
            const pt = polar(filledEndDeg, R)
            return <circle cx={pt.x} cy={pt.y} r={7} fill={colorHex} stroke="white" strokeWidth={2.5} style={{ transition: 'fill 0.3s' }} />
          })()}

          {/* End labels */}
          <text x={polar(START_DEG, R + 14).x} y={polar(START_DEG, R + 14).y + 4} fontSize={10} fill="#C0C0C0" fontFamily="-apple-system,sans-serif" textAnchor="middle">1</text>
          <text x={polar(END_DEG, R + 14).x} y={polar(END_DEG, R + 14).y + 4} fontSize={10} fill="#C0C0C0" fontFamily="-apple-system,sans-serif" textAnchor="middle">10</text>
        </svg>

        {/* Centre number — pointer-events:none so clicks pass through to the SVG */}
        <div className="absolute inset-0 flex flex-col items-center justify-start" style={{ paddingTop: 58, pointerEvents: 'none' }}>
          <span
            className="text-4xl font-extralight leading-none tracking-tight transition-colors duration-300"
            style={{ color: value != null ? colorHex : '#D4D4D4' }}
          >
            {value ?? '–'}
          </span>
          <span className="text-[10px] uppercase tracking-widest text-gray-300 mt-0.5">/ 10</span>
        </div>
      </div>
    </div>
  )
}
