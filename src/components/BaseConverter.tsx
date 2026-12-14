import { useMemo } from 'react'
import { Copy } from 'lucide-react'
import { useStored } from '../lib/store'

const DIGITS = '0123456789abcdefghijklmnopqrstuvwxyz'

function parseBig(input: string, base: number): bigint {
  let s = input.trim().toLowerCase().replace(/[\s_]/g, '')
  let neg = false
  if (s.startsWith('-')) {
    neg = true
    s = s.slice(1)
  }
  if (base === 16) s = s.replace(/^0x/, '')
  if (base === 2) s = s.replace(/^0b/, '')
  if (base === 8) s = s.replace(/^0o/, '')
  if (!s) throw new Error('Kosong')
  let n = 0n
  const B = BigInt(base)
  for (const ch of s) {
    const d = DIGITS.indexOf(ch)
    if (d < 0 || d >= base) throw new Error(`Digit "${ch}" tidak ada di basis ${base}`)
    n = n * B + BigInt(d)
  }
  return neg ? -n : n
}

function group(s: string, size: number, sep = ' '): string {
  const neg = s.startsWith('-')
  const body = neg ? s.slice(1) : s
  const out: string[] = []
  for (let i = body.length; i > 0; i -= size) out.unshift(body.slice(Math.max(0, i - size), i))
  return (neg ? '-' : '') + out.join(sep)
}

const PRESETS = [
  { base: 2, name: 'Biner', group: 4 },
  { base: 8, name: 'Oktal', group: 3 },
  { base: 10, name: 'Desimal', group: 3 },
  { base: 16, name: 'Heksadesimal', group: 4 },
]

export function BaseConverter({ notify }: { notify: (m: string) => void }) {
  const [input, setInput] = useStored('takar.base.input', '2026')
  const [base, setBase] = useStored('takar.base.from', 10)
  const [custom, setCustom] = useStored('takar.base.custom', 36)

  const parsed = useMemo(() => {
    if (!input.trim()) return { n: null as bigint | null, error: null as string | null }
    try {
      return { n: parseBig(input, base), error: null }
    } catch (e) {
      return { n: null, error: (e as Error).message }
    }
  }, [input, base])

  const copy = async (s: string) => {
    await navigator.clipboard.writeText(s.replace(/ /g, ''))
    notify('Disalin')
  }

  const bits = parsed.n !== null && parsed.n >= 0n ? parsed.n.toString(2) : null
  const padded = bits ? bits.padStart(Math.max(8, Math.ceil(bits.length / 8) * 8), '0') : null

  const rows = [...PRESETS, { base: custom, name: `Basis ${custom}`, group: 4 }]

  return (
    <section className="converter" aria-labelledby="base-title">
      <div className="conv-head">
        <h1 id="base-title">Basis bilangan</h1>
        <p>Ketik bilangan bulat, pilih basisnya, lihat hasilnya di basis lain.</p>
      </div>

      <div className="field">
        <label htmlFor="base-input" className="field-label">
          Bilangan
        </label>
        <div className="field-row">
          <input
            id="base-input"
            className="num-input mono-ish"
            value={input}
            spellCheck={false}
            autoComplete="off"
            onChange={(e) => setInput(e.target.value)}
            aria-invalid={!!parsed.error}
          />
          <div className="seg" role="radiogroup" aria-label="Basis asal">
            {PRESETS.map((p) => (
              <button
                key={p.base}
                type="button"
                role="radio"
                aria-checked={base === p.base}
                onClick={() => setBase(p.base)}
                title={p.name}
              >
                {p.base}
              </button>
            ))}
          </div>
        </div>
        <p className={parsed.error ? 'field-hint is-error' : 'field-hint'}>
          {parsed.error ?? 'Awalan 0x, 0b, 0o diterima. Bilangan sebesar apa pun didukung.'}
        </p>
      </div>

      <div className="base-rows">
        {rows.map((r, i) => {
          const text = parsed.n !== null ? group(parsed.n.toString(r.base).toUpperCase(), r.group) : '—'
          return (
            <div key={i} className="base-row">
              <div className="base-name">
                {i === rows.length - 1 ? (
                  <label>
                    Basis{' '}
                    <input
                      type="number"
                      min={2}
                      max={36}
                      value={custom}
                      onChange={(e) => setCustom(Math.min(36, Math.max(2, Number(e.target.value) || 2)))}
                      aria-label="Basis khusus, 2 sampai 36"
                    />
                  </label>
                ) : (
                  <>
                    {r.name} <span className="muted">({r.base})</span>
                  </>
                )}
              </div>
              <output className="base-val">{text}</output>
              <button
                type="button"
                className="icon-btn"
                onClick={() => copy(text)}
                disabled={parsed.n === null}
                aria-label={`Salin ${r.name}`}
              >
                <Copy size={16} aria-hidden />
              </button>
            </div>
          )
        })}
      </div>

      {padded && padded.length <= 64 && (
        <div className="bitgrid" aria-label={`Pola bit: ${padded}`}>
          {padded.split('').map((b, i) => (
            <span key={i} className={b === '1' ? 'bit on' : 'bit'} data-gap={i > 0 && i % 8 === 0 ? '' : undefined}>
              {b}
            </span>
          ))}
          <p className="bit-caption">
            {bits!.length} bit, {Math.ceil(bits!.length / 8)} byte
          </p>
        </div>
      )}
    </section>
  )
}
