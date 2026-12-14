import { Star, Trash2, X } from 'lucide-react'
import { getCategory } from '../data/units'
import { pairKey, type FavoritePair, type HistoryItem } from '../lib/store'

type Props = {
  history: HistoryItem[]
  favorites: FavoritePair[]
  unitLabel: (cat: string, id: string) => string
  onOpenHistory: (h: HistoryItem) => void
  onOpenFavorite: (f: FavoritePair) => void
  onRemoveFavorite: (f: FavoritePair) => void
  onClearHistory: () => void
}

function ago(t: number) {
  const s = Math.round((Date.now() - t) / 1000)
  if (s < 60) return 'baru saja'
  const m = Math.round(s / 60)
  if (m < 60) return `${m} mnt lalu`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} jam lalu`
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(t)
}

export function SidePanel(p: Props) {
  return (
    <aside className="side" aria-label="Favorit dan riwayat">
      <section>
        <h2>
          <Star size={15} aria-hidden /> Favorit
        </h2>
        {p.favorites.length === 0 ? (
          <p className="empty">Tekan "Simpan favorit" di konverter untuk menyimpan pasangan satuan yang sering dipakai.</p>
        ) : (
          <ul className="fav-list">
            {p.favorites.map((f) => (
              <li key={pairKey(f)}>
                <button type="button" className="fav" onClick={() => p.onOpenFavorite(f)}>
                  <span>
                    {p.unitLabel(f.cat, f.from)} <span className="muted">ke</span> {p.unitLabel(f.cat, f.to)}
                  </span>
                  <span className="muted small">{getCategory(f.cat)?.name}</span>
                </button>
                <button
                  type="button"
                  className="icon-btn ghost"
                  onClick={() => p.onRemoveFavorite(f)}
                  aria-label="Hapus dari favorit"
                >
                  <X size={14} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <div className="side-head">
          <h2>Riwayat</h2>
          {p.history.length > 0 && (
            <button type="button" className="link-btn" onClick={p.onClearHistory}>
              <Trash2 size={13} aria-hidden /> Hapus riwayat
            </button>
          )}
        </div>
        {p.history.length === 0 ? (
          <p className="empty">Konversi yang kamu lakukan akan tercatat di sini, tersimpan di perangkat ini saja.</p>
        ) : (
          <ol className="hist-list">
            {p.history.map((h) => (
              <li key={h.id}>
                <button type="button" onClick={() => p.onOpenHistory(h)}>
                  <span className="hist-main">
                    {h.input} {p.unitLabel(h.cat, h.from)}
                  </span>
                  <span className="hist-res">
                    = {h.output} {p.unitLabel(h.cat, h.to)}
                  </span>
                  <span className="muted small">{ago(h.at)}</span>
                </button>
              </li>
            ))}
          </ol>
        )}
      </section>
    </aside>
  )
}
