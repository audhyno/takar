import { useMemo } from 'react'
import { Copy } from 'lucide-react'
import { colorFormats, contrastRatio, hslToRgb, parseColor, rgbToHsl, toHex } from '../lib/color'
import { useStored } from '../lib/store'

const WHITE = { r: 255, g: 255, b: 255 }
const BLACK = { r: 0, g: 0, b: 0 }

function grade(ratio: number) {
  if (ratio >= 7) return 'AAA'
  if (ratio >= 4.5) return 'AA'
  if (ratio >= 3) return 'AA teks besar'
  return 'Tidak lolos'
}

export function ColorConverter({ notify }: { notify: (m: string) => void }) {
  const [input, setInput] = useStored('takar.color.input', '#F5C518')
  const rgb = useMemo(() => parseColor(input), [input])
  const hex = rgb ? toHex(rgb) : '#000000'

  const copy = async (s: string) => {
    await navigator.clipboard.writeText(s)
    notify(`${s} disalin`)
  }

  const scale = useMemo(() => {
    if (!rgb) return []
    const [h, s] = rgbToHsl(rgb)
    return [95, 85, 72, 60, 50, 40, 30, 20, 10].map((l) => toHex(hslToRgb(h, s, l)))
  }, [rgb])

  return (
    <section className="converter" aria-labelledby="color-title">
      <div className="conv-head">
        <h1 id="color-title">Warna</h1>
        <p>Tempel kode warna dalam format apa pun: #1D2433, rgb(29, 36, 51), hsl(220, 27%, 16%), atau cmyk(…).</p>
      </div>

      <div className="field">
        <label htmlFor="color-input" className="field-label">
          Kode warna
        </label>
        <div className="field-row">
          <input
            id="color-input"
            className="num-input mono-ish"
            value={input}
            spellCheck={false}
            autoComplete="off"
            onChange={(e) => setInput(e.target.value)}
            aria-invalid={!rgb && !!input.trim()}
          />
          <label className="color-pick" style={{ background: hex }}>
            <span className="sr-only">Pilih warna</span>
            <input type="color" value={hex.toLowerCase()} onChange={(e) => setInput(e.target.value.toUpperCase())} />
          </label>
        </div>
        <p className={!rgb && input.trim() ? 'field-hint is-error' : 'field-hint'}>
          {!rgb && input.trim() ? 'Format belum dikenali. Coba #RRGGBB atau rgb(r, g, b).' : 'Klik kotak warna untuk memakai pemilih warna.'}
        </p>
      </div>

      {rgb && (
        <>
          <div className="swatch" style={{ background: hex }}>
            <span style={{ color: '#fff' }}>
              Teks putih: kontras {contrastRatio(rgb, WHITE).toFixed(2)}:1, {grade(contrastRatio(rgb, WHITE))}
            </span>
            <span style={{ color: '#000' }}>
              Teks hitam: kontras {contrastRatio(rgb, BLACK).toFixed(2)}:1, {grade(contrastRatio(rgb, BLACK))}
            </span>
          </div>

          <div className="base-rows">
            {colorFormats(rgb).map((f) => (
              <div key={f.id} className="base-row">
                <div className="base-name">{f.label}</div>
                <output className="base-val">{f.value}</output>
                <button type="button" className="icon-btn" onClick={() => copy(f.value)} aria-label={`Salin ${f.label}`}>
                  <Copy size={16} aria-hidden />
                </button>
              </div>
            ))}
          </div>

          <div className="shades" role="list" aria-label="Gradasi terang ke gelap">
            {scale.map((c) => (
              <button
                key={c}
                role="listitem"
                type="button"
                style={{ background: c }}
                onClick={() => setInput(c)}
                title={`Pakai ${c}`}
                aria-label={`Pakai ${c}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  )
}
