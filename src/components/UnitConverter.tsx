import { useMemo, useState } from 'react'
import { ArrowUpDown, Check, Copy, Link, RefreshCw, Star } from 'lucide-react'
import { convertLinear, type Category, type Unit } from '../data/units'
import { evaluate, isPlainNumber } from '../lib/expr'
import { formatForCopy, formatNumber, formatParts, type FormatOptions } from '../lib/format'
import { UnitPicker } from './UnitPicker'
import { Tape } from './Tape'

type Props = {
  cat: Category
  units: Unit[]
  from: string
  to: string
  input: string
  fmt: FormatOptions
  pinned?: string[]
  isFavorite: boolean
  onInput: (v: string) => void
  onFrom: (id: string) => void
  onTo: (id: string) => void
  onSwap: () => void
  onToggleFavorite: () => void
  onShare: () => void
  notify: (msg: string) => void
  currencyMeta?: { updated: number; source: string; loading: boolean; error: string | null; refresh: () => void }
}

export function UnitConverter(p: Props) {
  const fromU = p.units.find((x) => x.id === p.from) ?? p.units[0]
  const toU = p.units.find((x) => x.id === p.to) ?? p.units[1] ?? p.units[0]
  const [copied, setCopied] = useState(false)

  const parsed = useMemo(() => {
    if (!p.input.trim()) return { value: null as number | null, error: null as string | null }
    try {
      const v = evaluate(p.input)
      if (!Number.isFinite(v)) return { value: null, error: 'Hasil tidak terhingga' }
      return { value: v, error: null }
    } catch (e) {
      return { value: null, error: (e as Error).message }
    }
  }, [p.input])

  const result = parsed.value !== null && fromU && toU ? convertLinear(parsed.value, fromU, toU) : null
  const showExprValue = parsed.value !== null && !isPlainNumber(p.input)
  const parts = result !== null ? formatParts(result, p.fmt) : null

  const copy = async () => {
    if (result === null) return
    await navigator.clipboard.writeText(formatForCopy(result, p.fmt))
    setCopied(true)
    p.notify('Hasil disalin')
    setTimeout(() => setCopied(false), 1400)
  }

  const oneTo = fromU && toU ? convertLinear(1, fromU, toU) : NaN
  const oneFrom = fromU && toU ? convertLinear(1, toU, fromU) : NaN
  const linear = !fromU?.toBase && !toU?.toBase

  return (
    <>
      <section className="converter" aria-labelledby="conv-title">
        <div className="conv-head">
          <h1 id="conv-title">{p.cat.name}</h1>
          <p>{p.cat.blurb}</p>
        </div>

        <div className="field">
          <label htmlFor="conv-input" className="field-label">
            Dari
          </label>
          <div className="field-row">
            <input
              id="conv-input"
              className="num-input"
              inputMode="decimal"
              autoComplete="off"
              spellCheck={false}
              value={p.input}
              placeholder="0"
              onChange={(e) => p.onInput(e.target.value)}
              aria-invalid={!!parsed.error}
              aria-describedby="conv-hint"
            />
            <UnitPicker units={p.units} value={fromU.id} onChange={p.onFrom} label="Satuan asal" pinned={p.pinned} />
          </div>
          <p id="conv-hint" className={parsed.error ? 'field-hint is-error' : 'field-hint'}>
            {parsed.error
              ? `${parsed.error}. Contoh yang valid: 12,5 atau 3*(4+1)`
              : showExprValue
                ? `= ${formatNumber(parsed.value!, p.fmt)} ${fromU.symbol}`
                : 'Bisa juga hitungan, misalnya 1,5*12 atau 20%'}
          </p>
        </div>

        <div className="swap-row">
          <button type="button" className="swap-btn" onClick={p.onSwap} title="Tukar satuan (Alt+S)">
            <ArrowUpDown size={18} aria-hidden />
            <span>Tukar</span>
          </button>
        </div>

        <div className="field">
          <span className="field-label" id="conv-out-label">
            Ke
          </span>
          <div className="field-row">
            <output className="num-output" aria-labelledby="conv-out-label" aria-live="polite">
              {parts ? (
                <>
                  {parts.text}
                  {parts.exp !== undefined && (
                    <span className="sci">
                      {' '}
                      × 10<sup>{parts.exp}</sup>
                    </span>
                  )}
                </>
              ) : (
                <span className="placeholder">—</span>
              )}
            </output>
            <UnitPicker units={p.units} value={toU.id} onChange={p.onTo} label="Satuan tujuan" pinned={p.pinned} />
          </div>
        </div>

        {result !== null && <Tape value={result} symbol={toU.symbol} locale={p.fmt.locale} />}

        <div className="conv-foot">
          <p className="formula">
            {linear ? (
              <>
                1 {fromU.symbol} = {formatNumber(oneTo, p.fmt)} {toU.symbol}
                <span className="formula-sep" aria-hidden>
                  /
                </span>
                1 {toU.symbol} = {formatNumber(oneFrom, p.fmt)} {fromU.symbol}
              </>
            ) : (
              <>Konversi tidak linear: rumus berbeda untuk tiap nilai.</>
            )}
          </p>
          <div className="actions">
            <button type="button" className="act" onClick={copy} disabled={result === null}>
              {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
              {copied ? 'Disalin' : 'Salin hasil'}
            </button>
            <button type="button" className="act" aria-pressed={p.isFavorite} onClick={p.onToggleFavorite}>
              <Star size={16} aria-hidden fill={p.isFavorite ? 'currentColor' : 'none'} />
              {p.isFavorite ? 'Favorit' : 'Simpan favorit'}
            </button>
            <button type="button" className="act" onClick={p.onShare}>
              <Link size={16} aria-hidden />
              Salin tautan
            </button>
          </div>
          {[fromU, toU].some((x) => x.note) && (
            <ul className="notes">
              {[fromU, toU]
                .filter((x, i, a) => x.note && a.indexOf(x) === i)
                .map((x) => (
                  <li key={x.id}>
                    {x.name}: {x.note}
                  </li>
                ))}
            </ul>
          )}
          {p.currencyMeta && <CurrencyStatus {...p.currencyMeta} />}
        </div>
      </section>

      <AllUnits
        units={p.units}
        from={fromU}
        value={parsed.value}
        fmt={p.fmt}
        activeTo={toU.id}
        onPick={p.onTo}
        pinned={p.pinned}
      />
    </>
  )
}

function CurrencyStatus(m: NonNullable<Props['currencyMeta']>) {
  const when = m.updated
    ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(m.updated)
    : null
  return (
    <p className="rate-status">
      {m.error ? (
        <span className="is-error">Kurs gagal dimuat: {m.error}. Periksa koneksi lalu muat ulang.</span>
      ) : when ? (
        <span>
          Kurs per {when}, sumber {m.source}. Hanya sebagai acuan, bukan kurs transaksi bank.
        </span>
      ) : (
        <span>Memuat kurs…</span>
      )}
      <button type="button" className="link-btn" onClick={m.refresh} disabled={m.loading}>
        <RefreshCw size={14} aria-hidden className={m.loading ? 'spin' : undefined} />
        Muat ulang kurs
      </button>
    </p>
  )
}

function AllUnits({
  units,
  from,
  value,
  fmt,
  activeTo,
  onPick,
  pinned,
}: {
  units: Unit[]
  from: Unit
  value: number | null
  fmt: FormatOptions
  activeTo: string
  onPick: (id: string) => void
  pinned?: string[]
}) {
  const [q, setQ] = useState('')
  const [showAll, setShowAll] = useState(false)
  const long = units.length > 20
  const n = q.trim().toLowerCase()
  let list = units.filter((x) => x.id !== from.id)
  if (n) list = list.filter((x) => `${x.name} ${x.symbol}`.toLowerCase().includes(n))
  else if (long && !showAll && pinned) {
    list = pinned.map((id) => list.find((x) => x.id === id)).filter(Boolean) as Unit[]
  }

  return (
    <section className="all-units" aria-labelledby="all-title">
      <div className="all-head">
        <h2 id="all-title">
          {value !== null ? (
            <>
              {formatNumber(value, fmt)} {from.symbol} dalam satuan lain
            </>
          ) : (
            <>Semua satuan</>
          )}
        </h2>
        {long && (
          <input
            className="mini-search"
            placeholder="Saring"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Saring daftar satuan"
          />
        )}
      </div>
      {value === null ? (
        <p className="empty">Ketik angka di kolom Dari untuk melihat hasilnya di semua satuan.</p>
      ) : (
        <table>
          <tbody>
            {list.map((x) => {
              const r = convertLinear(value, from, x)
              return (
                <tr key={x.id} className={x.id === activeTo ? 'is-current' : undefined}>
                  <th scope="row">
                    <button type="button" onClick={() => onPick(x.id)} title={`Jadikan ${x.name} satuan tujuan`}>
                      {x.name}
                    </button>
                  </th>
                  <td className="val">{formatNumber(r, fmt)}</td>
                  <td className="sym">{x.symbol}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
      {long && !n && value !== null && (
        <button type="button" className="link-btn" onClick={() => setShowAll((s) => !s)}>
          {showAll ? 'Tampilkan yang populer saja' : `Tampilkan semua ${units.length} mata uang`}
        </button>
      )}
    </section>
  )
}
