import { useEffect, useMemo, useRef, useState } from 'react'
import { Search } from 'lucide-react'
import { CATEGORIES, LINEAR_CATEGORIES } from '../data/units'
import { CatIcon } from './Icon'

type Hit = { key: string; cat: string; unit?: string; title: string; sub: string; icon: string }

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

const INDEX: Hit[] = [
  ...CATEGORIES.map((c) => ({ key: `c:${c.id}`, cat: c.id, title: c.name, sub: c.blurb, icon: c.icon })),
  ...LINEAR_CATEGORIES.flatMap((c) =>
    c.units.map((x) => ({
      key: `u:${c.id}:${x.id}`,
      cat: c.id,
      unit: x.id,
      title: `${x.name} (${x.symbol})`,
      sub: c.name,
      icon: c.icon,
      terms: x.aliases?.join(' '),
    })),
  ),
]

type Props = {
  open: boolean
  onClose: () => void
  onPick: (cat: string, unit?: string) => void
  currencies: { code: string; name: string }[]
}

export function CommandSearch({ open, onClose, onPick, currencies }: Props) {
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (open && !d.open) {
      d.showModal()
      setQ('')
      setActive(0)
      requestAnimationFrame(() => inputRef.current?.focus())
    } else if (!open && d.open) d.close()
  }, [open])

  const hits = useMemo(() => {
    const n = norm(q.trim())
    const cur: Hit[] = currencies.map((c) => ({
      key: `m:${c.code}`,
      cat: 'mata-uang',
      unit: c.code,
      title: `${c.name} (${c.code})`,
      sub: 'Mata uang',
      icon: 'banknote',
    }))
    if (!n) return INDEX.filter((h) => !h.unit)
    const all = [...INDEX, ...cur]
    const scored = all
      .map((h) => {
        const hay = norm(`${h.title} ${(h as { terms?: string }).terms ?? ''}`)
        const idx = hay.indexOf(n)
        return { h, score: idx === -1 ? -1 : idx === 0 ? 2 : 1 }
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
    return scored.slice(0, 40).map((x) => x.h)
  }, [q, currencies])

  useEffect(() => {
    ;(listRef.current?.children[active] as HTMLElement | undefined)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  const pick = (h: Hit) => {
    onPick(h.cat, h.unit)
    onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      className="cmd"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose()
      }}
      aria-label="Cari satuan atau kategori"
    >
      <div
        className="cmd-inner"
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault()
            setActive((a) => Math.min(hits.length - 1, a + 1))
          } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            setActive((a) => Math.max(0, a - 1))
          } else if (e.key === 'Enter' && hits[active]) {
            e.preventDefault()
            pick(hits[active])
          }
        }}
      >
        <label className="cmd-search">
          <Search size={18} aria-hidden />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setActive(0)
            }}
            placeholder="Cari: inci, kalori, yen, tumbak…"
            aria-label="Cari"
          />
          <kbd>Esc</kbd>
        </label>
        <ul ref={listRef} className="cmd-list" role="listbox">
          {hits.length === 0 && <li className="picker-empty">Tidak ditemukan. Coba nama lain, misalnya "kaki" untuk feet.</li>}
          {hits.map((h, i) => (
            <li
              key={h.key}
              role="option"
              aria-selected={i === active}
              className={i === active ? 'is-active' : undefined}
              onMouseEnter={() => setActive(i)}
              onClick={() => pick(h)}
            >
              <CatIcon name={h.icon} size={16} />
              <span className="cmd-title">{h.title}</span>
              <span className="cmd-sub">{h.sub}</span>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  )
}
