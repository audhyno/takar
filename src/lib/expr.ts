/**
 * Safe arithmetic evaluator for converter input.
 * Supports + - * / ^ % ( ), unary minus, scientific notation (1e5),
 * and both "." and "," as decimal separators (1.234,5 or 1,234.5 or 2,5).
 */

type Token = { t: 'num'; v: number } | { t: 'op'; v: string } | { t: 'lp' } | { t: 'rp' }

function parseNumberToken(raw: string): number {
  const lastDot = raw.lastIndexOf('.')
  const lastComma = raw.lastIndexOf(',')
  let s = raw
  if (lastDot !== -1 && lastComma !== -1) {
    // whichever separator comes last is the decimal one
    if (lastComma > lastDot) s = raw.replace(/\./g, '').replace(',', '.')
    else s = raw.replace(/,/g, '')
  } else if (lastComma !== -1) {
    const parts = raw.split(',')
    // "1,234,567" with groups of 3 -> thousands; otherwise decimal comma
    if (parts.length > 2 && parts.slice(1).every((p) => p.length === 3)) s = parts.join('')
    else s = raw.replace(',', '.')
  } else if (lastDot !== -1) {
    const parts = raw.split('.')
    if (parts.length > 2 && parts.slice(1).every((p) => p.length === 3)) s = parts.join('')
  }
  if (!/^\d*\.?\d*$/.test(s) || s === '.' || s === '') throw new Error('Angka tidak valid')
  return Number(s)
}

function tokenize(input: string): Token[] {
  const tokens: Token[] = []
  let i = 0
  const src = input.replace(/[×x]/g, '*').replace(/[÷:]/g, '/').replace(/−/g, '-')
  while (i < src.length) {
    const ch = src[i]
    if (ch === ' ' || ch === ' ' || ch === '_') {
      i++
      continue
    }
    if (/[0-9.,]/.test(ch)) {
      let j = i
      while (j < src.length && /[0-9.,]/.test(src[j])) j++
      let value = parseNumberToken(src.slice(i, j))
      // exponent part
      const m = /^[eE]([+-]?\d+)/.exec(src.slice(j))
      if (m) {
        value *= Math.pow(10, Number(m[1]))
        j += m[0].length
      }
      tokens.push({ t: 'num', v: value })
      i = j
      continue
    }
    if ('+-*/^%'.includes(ch)) {
      tokens.push({ t: 'op', v: ch })
      i++
      continue
    }
    if (ch === '(') {
      tokens.push({ t: 'lp' })
      i++
      continue
    }
    if (ch === ')') {
      tokens.push({ t: 'rp' })
      i++
      continue
    }
    throw new Error(`Karakter "${ch}" tidak dikenali`)
  }
  return tokens
}

/** Recursive-descent parser. */
export function evaluate(input: string): number {
  const tokens = tokenize(input)
  if (tokens.length === 0) throw new Error('Kosong')
  let pos = 0
  const peek = () => tokens[pos]
  const next = () => tokens[pos++]

  function expr(): number {
    let v = term()
    while (peek()?.t === 'op' && ((peek() as { v: string }).v === '+' || (peek() as { v: string }).v === '-')) {
      const op = (next() as { v: string }).v
      const r = term()
      v = op === '+' ? v + r : v - r
    }
    return v
  }
  function term(): number {
    let v = unary()
    while (peek()?.t === 'op' && ['*', '/'].includes((peek() as { v: string }).v)) {
      const op = (next() as { v: string }).v
      const r = unary()
      v = op === '*' ? v * r : v / r
    }
    return v
  }
  function unary(): number {
    const t = peek()
    if (t?.t === 'op' && (t.v === '-' || t.v === '+')) {
      next()
      const v = unary()
      return t.v === '-' ? -v : v
    }
    return power()
  }
  function power(): number {
    let base = postfix()
    if (peek()?.t === 'op' && (peek() as { v: string }).v === '^') {
      next()
      const exp = unary()
      base = Math.pow(base, exp)
    }
    return base
  }
  function postfix(): number {
    let v = primary()
    while (peek()?.t === 'op' && (peek() as { v: string }).v === '%') {
      next()
      v = v / 100
    }
    return v
  }
  function primary(): number {
    const t = next()
    if (!t) throw new Error('Ekspresi belum lengkap')
    if (t.t === 'num') return t.v
    if (t.t === 'lp') {
      const v = expr()
      if (next()?.t !== 'rp') throw new Error('Kurung tutup hilang')
      return v
    }
    throw new Error('Ekspresi tidak valid')
  }

  const result = expr()
  if (pos < tokens.length) throw new Error('Ekspresi tidak valid')
  return result
}

export function isPlainNumber(input: string): boolean {
  return /^\s*-?[\d.,]+\s*$/.test(input)
}
