/** Convert an HslColor { h, s, l } (from react-colorful) to a hex string. */
export function hslToHex(h: number, s: number, l: number): string {
  const sn = s / 100
  const ln = l / 100
  const a = sn * Math.min(ln, 1 - ln)
  const f = (n: number) => {
    const k = (n + h / 30) % 12
    const color = ln - a * Math.max(Math.min(k - 3, 9 - k, 1), -1)
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0')
  }
  return `#${f(0)}${f(8)}${f(4)}`
}

/** Map a hue (0–360) to a broad color category name for the Notion Select field. */
export function hueToCategory(hue: number): string {
  if (hue < 15 || hue >= 345) return 'Red'
  if (hue < 45) return 'Orange'
  if (hue < 75) return 'Yellow'
  if (hue < 165) return 'Green'
  if (hue < 255) return 'Blue'
  if (hue < 285) return 'Violet'
  if (hue < 345) return 'Pink'
  return 'Red'
}

/** Determine if text on top of a given hex background should be white or dark. */
export function textColorForBg(hex: string): 'white' | '#1a1a1a' {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.55 ? '#1a1a1a' : 'white'
}
