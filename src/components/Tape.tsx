import { formatTick, type Locale } from '../lib/format'

/** Pixels between two major ticks. */
const MAJOR_PX = 120
/** Major ticks rendered on each side of the marker. */
const SPAN = 7

type Props = { value: number; symbol: string; locale: Locale }

/**
 * A tape-measure strip. The red marker stays centred; the tape slides so
 * the marker sits on the converted value. Scale follows the value's magnitude.
 */
export function Tape({ value, symbol, locale }: Props) {
  const finite = Number.isFinite(value)
  const v = finite ? value : 0
  const mag = v === 0 ? 0 : Math.floor(Math.log10(Math.abs(v)))
  const step = Math.pow(10, mag)
  const pos = v / step // position measured in major ticks
  const center = Math.floor(pos)

  const ticks: { k: number; label: string }[] = []
  for (let k = center - SPAN; k <= center + SPAN + 1; k++) {
    ticks.push({ k, label: formatTick(k * step, locale) })
  }

  return (
    <div className="tape" aria-hidden="true">
      <div className="tape-window">
        {/* keyed on scale so a change of magnitude re-mounts instead of sliding across */}
        <div key={mag} className="tape-strip" style={{ transform: `translateX(${-pos * MAJOR_PX}px)` }}>
          {ticks.map(({ k, label }) => (
            <div key={k} className="tape-major" style={{ left: k * MAJOR_PX }}>
              <span className="tape-label">{label}</span>
              {Array.from({ length: 9 }, (_, i) => (
                <i key={i} className={i === 4 ? 'tape-minor half' : 'tape-minor'} style={{ left: ((i + 1) * MAJOR_PX) / 10 }} />
              ))}
            </div>
          ))}
        </div>
        <div className="tape-marker" />
      </div>
      <div className="tape-caption">
        <span>skala {formatTick(step, locale)} {symbol} per garis panjang</span>
      </div>
    </div>
  )
}
