export type RGB = { r: number; g: number; b: number }

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

export function parseColor(input: string): RGB | null {
  const s = input.trim().toLowerCase()
  let m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/.exec(s)
  if (m) {
    let h = m[1]
    if (h.length === 3) h = h.split('').map((c) => c + c).join('')
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) }
  }
  m = /^rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})/.exec(s) ?? /^(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})$/.exec(s)
  if (m) {
    const [r, g, b] = [m[1], m[2], m[3]].map(Number)
    if ([r, g, b].some((x) => x > 255)) return null
    return { r, g, b }
  }
  m = /^hsla?\(\s*(-?[\d.]+)(?:deg)?[\s,]+([\d.]+)%?[\s,]+([\d.]+)%?/.exec(s)
  if (m) return hslToRgb(Number(m[1]), Number(m[2]), Number(m[3]))
  m = /^hsv\(\s*(-?[\d.]+)[\s,]+([\d.]+)%?[\s,]+([\d.]+)%?/.exec(s)
  if (m) return hsvToRgb(Number(m[1]), Number(m[2]), Number(m[3]))
  m = /^cmyk\(\s*([\d.]+)%?[\s,]+([\d.]+)%?[\s,]+([\d.]+)%?[\s,]+([\d.]+)%?/.exec(s)
  if (m) {
    const [c, mm, y, k] = [m[1], m[2], m[3], m[4]].map((x) => clamp(Number(x), 0, 100) / 100)
    return {
      r: Math.round(255 * (1 - c) * (1 - k)),
      g: Math.round(255 * (1 - mm) * (1 - k)),
      b: Math.round(255 * (1 - y) * (1 - k)),
    }
  }
  return null
}

export function toHex({ r, g, b }: RGB): string {
  return '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase()
}

export function rgbToHsl({ r, g, b }: RGB): [number, number, number] {
  const rn = r / 255,
    gn = g / 255,
    bn = b / 255
  const max = Math.max(rn, gn, bn),
    min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  let h = 0,
    s = 0
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0)
    else if (max === gn) h = (bn - rn) / d + 2
    else h = (rn - gn) / d + 4
    h *= 60
  }
  return [Math.round(h), Math.round(s * 100), Math.round(l * 100)]
}

export function hslToRgb(h: number, s: number, l: number): RGB {
  h = ((h % 360) + 360) % 360
  s = clamp(s, 0, 100) / 100
  l = clamp(l, 0, 100) / 100
  const k = (n: number) => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return { r: Math.round(f(0) * 255), g: Math.round(f(8) * 255), b: Math.round(f(4) * 255) }
}

export function rgbToHsv({ r, g, b }: RGB): [number, number, number] {
  const rn = r / 255,
    gn = g / 255,
    bn = b / 255
  const max = Math.max(rn, gn, bn),
    min = Math.min(rn, gn, bn)
  const d = max - min
  let h = 0
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6
    else if (max === gn) h = (bn - rn) / d + 2
    else h = (rn - gn) / d + 4
    h *= 60
    if (h < 0) h += 360
  }
  return [Math.round(h), Math.round(max === 0 ? 0 : (d / max) * 100), Math.round(max * 100)]
}

export function hsvToRgb(h: number, s: number, v: number): RGB {
  h = ((h % 360) + 360) % 360
  s = clamp(s, 0, 100) / 100
  v = clamp(v, 0, 100) / 100
  const f = (n: number) => {
    const k = (n + h / 60) % 6
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1))
  }
  return { r: Math.round(f(5) * 255), g: Math.round(f(3) * 255), b: Math.round(f(1) * 255) }
}

export function rgbToCmyk({ r, g, b }: RGB): [number, number, number, number] {
  const rn = r / 255,
    gn = g / 255,
    bn = b / 255
  const k = 1 - Math.max(rn, gn, bn)
  if (k === 1) return [0, 0, 0, 100]
  const c = (1 - rn - k) / (1 - k)
  const m = (1 - gn - k) / (1 - k)
  const y = (1 - bn - k) / (1 - k)
  return [c, m, y, k].map((x) => Math.round(x * 100)) as [number, number, number, number]
}

function luminance({ r, g, b }: RGB): number {
  const ch = [r, g, b].map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2]
}

export function contrastRatio(a: RGB, b: RGB): number {
  const la = luminance(a),
    lb = luminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

export function colorFormats(rgb: RGB) {
  const [h, s, l] = rgbToHsl(rgb)
  const [hh, ss, vv] = rgbToHsv(rgb)
  const [c, m, y, k] = rgbToCmyk(rgb)
  return [
    { id: 'hex', label: 'HEX', value: toHex(rgb) },
    { id: 'rgb', label: 'RGB', value: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` },
    { id: 'hsl', label: 'HSL', value: `hsl(${h}, ${s}%, ${l}%)` },
    { id: 'hsv', label: 'HSV', value: `hsv(${hh}, ${ss}%, ${vv}%)` },
    { id: 'cmyk', label: 'CMYK', value: `cmyk(${c}%, ${m}%, ${y}%, ${k}%)` },
  ]
}
