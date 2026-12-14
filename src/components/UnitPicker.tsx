import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { ChevronDown, Search } from 'lucide-react'
import type { Unit } from '../data/units'

type Props = {
  units: Unit[]
  value: string
  onChange: (id: string) => void
  label: string
  pinned?: string[]
}

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

export function UnitPicker({ units, value, onChange, label, pinned }: Props) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listId = useId()
  const current = units.find((x) => x.id === value)

  const filtered = useMemo(() => {
    const n = norm(q.trim())
    let list = units
    if (n) {
      list = units.filter((x) =>
        [x.name, x.symbol, x.id, ...(x.aliases ?? [])].some((f) => norm(f).includes(n)),
      )
    } else if (pinned?.length) {
      const pin = pinned.map((id) => units.find((x) => x.id === id)).filter(Boolean) as Unit[]
      list = [...pin, ...units.filter((x) => !pinned.includes(x.id))]
    }
    return list
  }, [q, units, pinned])

  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [open])

  useEffect(() => {
    if (open) {
      setQ('')
      const i = Math.max(0, units.findIndex((x) => x.id === value))
      setActive(pinned?.length ? 0 : i)
      requestAnimationFrame(() => inputRef.current?.focus())
    }
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el = listRef.current?.children[active] as HTMLElement | undefined
    el?.scrollIntoView({ block: 'nearest' })
  }, [active, open])

  const choose = (id: string) => {
    onChange(id)
    setOpen(false)
  }

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(filtered.length - 1, a + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(0, a - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const pick = filtered[active]
      if (pick) choose(pick.id)
    } else if (e.key === 'Escape') {
      e.preventDefault()
      setOpen(false)
    }
  }

  return (
    <div className="picker" ref={rootRef}>
      <button
        type="button"
        className="picker-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${current?.name ?? value}`}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="picker-symbol">{current?.symbol ?? value}</span>
        <span className="picker-name">{current?.name}</span>
        <ChevronDown size={16} aria-hidden />
      </button>
      {open && (
        <div className="picker-pop" onKeyDown={onKey}>
          <label className="picker-search">
            <Search size={15} aria-hidden />
            <input
              ref={inputRef}
              value={q}
              onChange={(e) => {
                setQ(e.target.value)
                setActive(0)
              }}
              placeholder="Cari satuan"
              aria-controls={listId}
              aria-activedescendant={filtered[active] ? `${listId}-${filtered[active].id}` : undefined}
            />
          </label>
          <ul className="picker-list" role="listbox" id={listId} ref={listRef} aria-label={label}>
            {filtered.length === 0 && <li className="picker-empty">Tidak ada satuan "{q}"</li>}
            {filtered.map((x, i) => (
              <li
                key={x.id}
                id={`${listId}-${x.id}`}
                role="option"
                aria-selected={x.id === value}
                className={i === active ? 'is-active' : undefined}
                onMouseEnter={() => setActive(i)}
                onMouseDown={(e) => {
                  e.preventDefault()
                  choose(x.id)
                }}
              >
                <span className="opt-symbol">{x.symbol}</span>
                <span className="opt-name">{x.name}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
