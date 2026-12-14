export type Rates = {
  /** Units of currency per 1 USD. */
  rates: Record<string, number>
  updated: number // unix ms, provider time
  fetched: number // unix ms, when we fetched it
  source: string
}

const CACHE_KEY = 'takar.rates.v1'
const MAX_AGE = 6 * 60 * 60 * 1000

export const POPULAR = ['IDR', 'USD', 'EUR', 'SGD', 'MYR', 'JPY', 'CNY', 'SAR', 'AUD', 'GBP', 'KRW', 'THB']

export function readCachedRates(): Rates | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Rates
    if (!parsed.rates || typeof parsed.updated !== 'number') return null
    return parsed
  } catch {
    return null
  }
}

async function fromOpenEr(): Promise<Rates> {
  const res = await fetch('https://open.er-api.com/v6/latest/USD')
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  if (data.result !== 'success') throw new Error('Respons kurs tidak valid')
  return { rates: data.rates, updated: data.time_last_update_unix * 1000, source: 'open.er-api.com', fetched: Date.now() }
}

async function fromFrankfurter(): Promise<Rates> {
  const res = await fetch('https://api.frankfurter.app/latest?from=USD')
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  return { rates: { USD: 1, ...data.rates }, updated: Date.parse(data.date), source: 'frankfurter.app (ECB)', fetched: Date.now() }
}

export async function loadRates(force = false): Promise<Rates> {
  const cached = readCachedRates()
  if (!force && cached && Date.now() - (cached.fetched ?? 0) < MAX_AGE) return cached
  let fresh: Rates
  try {
    fresh = await fromOpenEr()
  } catch {
    fresh = await fromFrankfurter()
  }
  localStorage.setItem(CACHE_KEY, JSON.stringify(fresh))
  return fresh
}

let displayNames: Intl.DisplayNames | null = null
export function currencyName(code: string): string {
  try {
    displayNames ??= new Intl.DisplayNames(['id'], { type: 'currency' })
    const n = displayNames.of(code)
    return n && n !== code ? n.charAt(0).toUpperCase() + n.slice(1) : code
  } catch {
    return code
  }
}

export function currencySymbol(code: string): string {
  try {
    const parts = new Intl.NumberFormat('id-ID', { style: 'currency', currency: code, currencyDisplay: 'narrowSymbol' }).formatToParts(0)
    return parts.find((p) => p.type === 'currency')?.value ?? code
  } catch {
    return code
  }
}
