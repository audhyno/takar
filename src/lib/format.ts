export type Locale = 'id-ID' | 'en-US'

export type FormatOptions = {
  locale: Locale
  /** 'auto' = up to 10 significant digits; number = fixed decimal places. */
  precision: 'auto' | number
  grouping: boolean
  /** Money mode: two decimals in 'auto' precision. */
  money?: boolean
}

const SUP: Record<string, string> = {
  '-': '⁻',
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
}

export type Formatted = {
  /** Mantissa / full number as text. */
  text: string
  /** Exponent when shown in scientific notation. */
  exp?: number
}

function needsScientific(v: number): boolean {
  const a = Math.abs(v)
  return a !== 0 && (a >= 1e15 || a < 1e-6)
}

export function formatParts(v: number, o: FormatOptions): Formatted {
  if (!Number.isFinite(v)) return { text: v > 0 ? '∞' : v < 0 ? '−∞' : '—' }
  if (needsScientific(v)) {
    const exp = Math.floor(Math.log10(Math.abs(v)))
    let mant = v / Math.pow(10, exp)
    // guard floating rounding like 9.9999999 -> 10
    if (Math.abs(mant) >= 9.9999999995) {
      mant /= 10
      return {
        text: new Intl.NumberFormat(o.locale, { maximumSignificantDigits: 8 }).format(mant),
        exp: exp + 1,
      }
    }
    return { text: new Intl.NumberFormat(o.locale, { maximumSignificantDigits: 8 }).format(mant), exp }
  }
  const nf =
    o.precision === 'auto' && o.money
      ? new Intl.NumberFormat(
          o.locale,
          Math.abs(v) >= 1
            ? { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: o.grouping }
            : { maximumSignificantDigits: 4, useGrouping: o.grouping },
        )
      : o.precision === 'auto'
      ? new Intl.NumberFormat(o.locale, {
          maximumSignificantDigits: Math.abs(v) >= 1e10 ? 15 : 10,
          useGrouping: o.grouping,
        })
      : new Intl.NumberFormat(o.locale, {
          minimumFractionDigits: o.precision,
          maximumFractionDigits: o.precision,
          useGrouping: o.grouping,
        })
  return { text: nf.format(v) }
}

export function formatNumber(v: number, o: FormatOptions): string {
  const p = formatParts(v, o)
  if (p.exp === undefined) return p.text
  return `${p.text} × 10${String(p.exp)
    .split('')
    .map((c) => SUP[c] ?? c)
    .join('')}`
}

/** Plain machine-friendly text for clipboard (uses locale decimal mark, no grouping). */
export function formatForCopy(v: number, o: FormatOptions): string {
  if (!Number.isFinite(v)) return String(v)
  const p = formatParts(v, { ...o, grouping: false })
  if (p.exp === undefined) return p.text
  return `${p.text}E${p.exp}`
}

/** Short label for tape ticks. */
export function formatTick(v: number, locale: Locale): string {
  const a = Math.abs(v)
  if (a >= 1e6 && a < 1e15) {
    return new Intl.NumberFormat(locale, { notation: 'compact', maximumSignificantDigits: 4 }).format(v)
  }
  if (a !== 0 && (a >= 1e15 || a < 1e-3)) {
    return new Intl.NumberFormat(locale, { notation: 'scientific', maximumFractionDigits: 2 } as Intl.NumberFormatOptions)
      .format(v)
      .replace('E', 'e')
  }
  return new Intl.NumberFormat(locale, { maximumSignificantDigits: 6 }).format(v)
}
