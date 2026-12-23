import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Moon, Search, Settings2, Sun, Monitor } from 'lucide-react'
import { CATEGORIES, convertLinear, getCategory, LINEAR_CATEGORIES, SPECIAL_CATEGORIES, type Unit } from './data/units'
import { evaluate } from './lib/expr'
import { formatNumber, type FormatOptions, type Locale } from './lib/format'
import { currencyName, loadRates, POPULAR, readCachedRates, type Rates } from './lib/currency'
import { pairKey, useStored, type FavoritePair, type HistoryItem } from './lib/store'
import { UnitConverter } from './components/UnitConverter'
import { BaseConverter } from './components/BaseConverter'
import { ColorConverter } from './components/ColorConverter'
import { CommandSearch } from './components/CommandSearch'
import { SidePanel } from './components/SidePanel'
import { CatIcon } from './components/Icon'

type Pair = { from: string; to: string; input: string }
type Theme = 'system' | 'light' | 'dark'
type Settings = { locale: Locale; precision: 'auto' | number; grouping: boolean; theme: Theme }

const DEFAULT_SETTINGS: Settings = { locale: 'id-ID', precision: 'auto', grouping: true, theme: 'system' }

function readHash(): { cat: string; from?: string; to?: string; input?: string } | null {
  const parts = decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/')
  if (!parts[0] || !getCategory(parts[0])) return null
  return { cat: parts[0], from: parts[1], to: parts[2], input: parts[3] }
}

export default function App() {
  const initial = useRef(readHash())
  const [settings, setSettings] = useStored<Settings>('takar.settings', DEFAULT_SETTINGS)
  const [catId, setCatId] = useStored('takar.cat', initial.current?.cat ?? 'panjang')
  const [pairs, setPairs] = useStored<Record<string, Pair>>('takar.pairs', {})
  const [history, setHistory] = useStored<HistoryItem[]>('takar.history', [])
  const [favorites, setFavorites] = useStored<FavoritePair[]>('takar.favorites', [])
  const [searchOpen, setSearchOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [toast, setToast] = useState<{ msg: string; id: number } | null>(null)

  const [rates, setRates] = useState<Rates | null>(() => readCachedRates())
  const [ratesLoading, setRatesLoading] = useState(false)
  const [ratesError, setRatesError] = useState<string | null>(null)

  const cat = getCategory(catId) ?? CATEGORIES[0]

  // Apply a shared link once on load.
  useEffect(() => {
    const h = initial.current
    if (h) setCatId(h.cat)
    if (h && h.from && h.to) {
      setPairs((p) => ({ ...p, [h.cat]: { from: h.from!, to: h.to!, input: h.input ?? '1' } }))
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Theme
  useEffect(() => {
    const root = document.documentElement
    const apply = () => {
      const dark =
        settings.theme === 'dark' || (settings.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
      root.dataset.theme = dark ? 'dark' : 'light'
    }
    apply()
    const mq = matchMedia('(prefers-color-scheme: dark)')
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [settings.theme])

  const refreshRates = useCallback(
    async (force = false) => {
      setRatesLoading(true)
      setRatesError(null)
      try {
        setRates(await loadRates(force))
      } catch (e) {
        setRatesError((e as Error).message)
      } finally {
        setRatesLoading(false)
      }
    },
    [],
  )

  useEffect(() => {
    if (cat.kind === 'currency') refreshRates()
  }, [cat.kind, refreshRates])

  const currencyUnits: Unit[] = useMemo(() => {
    if (!rates) return []
    return Object.entries(rates.rates)
      .map(([code, r]) => ({ id: code, name: currencyName(code), symbol: code, factor: 1 / r }))
      .sort((a, b) => a.id.localeCompare(b.id))
  }, [rates])

  const unitsFor = useCallback(
    (id: string): Unit[] => (id === 'mata-uang' ? currencyUnits : (getCategory(id)?.units ?? [])),
    [currencyUnits],
  )
  const units = unitsFor(cat.id)

  const pair: Pair = pairs[cat.id] ?? { from: cat.defaultFrom, to: cat.defaultTo, input: '1' }
  const setPair = (patch: Partial<Pair>) => {
    touched.current = true
    setPairs((p) => ({ ...p, [cat.id]: { ...pair, ...patch } }))
  }

  const fmt: FormatOptions = { locale: settings.locale, precision: settings.precision, grouping: settings.grouping, money: cat.kind === 'currency' }

  const notify = useCallback((msg: string) => setToast({ msg, id: Date.now() }), [])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 1800)
    return () => clearTimeout(t)
  }, [toast])

  // Keep the URL shareable.
  useEffect(() => {
    const hash =
      cat.kind === 'linear' || cat.kind === 'currency'
        ? `#/${cat.id}/${pair.from}/${pair.to}/${encodeURIComponent(pair.input)}`
        : `#/${cat.id}`
    if (location.hash !== hash) history_replace(hash)
    document.title = `Takar: konversi ${cat.name.toLowerCase()}`
  }, [cat.id, cat.kind, cat.name, pair.from, pair.to, pair.input])

  // Record history after the user pauses typing (only for user-made changes).
  const touched = useRef(false)
  useEffect(() => {
    if (!touched.current) return
    if (cat.kind !== 'linear' && cat.kind !== 'currency') return
    const fromU = units.find((x) => x.id === pair.from)
    const toU = units.find((x) => x.id === pair.to)
    if (!fromU || !toU || !pair.input.trim()) return
    let v: number
    try {
      v = evaluate(pair.input)
    } catch {
      return
    }
    if (!Number.isFinite(v)) return
    const t = setTimeout(() => {
      const output = formatNumber(convertLinear(v, fromU, toU), fmt)
      const input = formatNumber(v, { ...fmt, money: false })
      touched.current = false
      setHistory((hs) => {
        const top = hs[0]
        if (top && top.cat === cat.id && top.from === pair.from && top.to === pair.to && top.input === input) return hs
        const item: HistoryItem = { id: crypto.randomUUID(), cat: cat.id, from: pair.from, to: pair.to, input, raw: pair.input, output, at: Date.now() }
        return [item, ...hs].slice(0, 30)
      })
    }, 1500)
    return () => clearTimeout(t)
  }, [cat.id, cat.kind, pair.from, pair.to, pair.input, units]) // eslint-disable-line react-hooks/exhaustive-deps

  const swap = useCallback(() => {
    touched.current = true
    setPairs((p) => {
      const cur = p[cat.id] ?? { from: cat.defaultFrom, to: cat.defaultTo, input: '1' }
      return { ...p, [cat.id]: { ...cur, from: cur.to, to: cur.from } }
    })
  }, [cat.id, cat.defaultFrom, cat.defaultTo, setPairs])

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.matches?.('input, textarea')
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      } else if (e.key === '/' && !typing) {
        e.preventDefault()
        setSearchOpen(true)
      } else if (e.altKey && e.key.toLowerCase() === 's') {
        e.preventDefault()
        swap()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [swap])

  const goTo = (id: string, unit?: string) => {
    setCatId(id)
    if (unit) {
      const c = getCategory(id)!
      setPairs((p) => {
        const cur = p[id] ?? { from: c.defaultFrom, to: c.defaultTo, input: '1' }
        const to = cur.to === unit ? cur.from : cur.to
        return { ...p, [id]: { ...cur, from: unit, to } }
      })
    }
    if (window.scrollY > 120) window.scrollTo({ top: 0, behavior: 'smooth' })
    if (matchMedia('(pointer: fine)').matches) {
      requestAnimationFrame(() => document.getElementById('conv-input')?.focus({ preventScroll: true }))
    }
  }

  const fav: FavoritePair = { cat: cat.id, from: pair.from, to: pair.to }
  const isFavorite = favorites.some((f) => pairKey(f) === pairKey(fav))
  const toggleFavorite = () => {
    setFavorites((fs) => (isFavorite ? fs.filter((f) => pairKey(f) !== pairKey(fav)) : [fav, ...fs].slice(0, 12)))
    notify(isFavorite ? 'Dihapus dari favorit' : 'Disimpan ke favorit')
  }

  const share = async () => {
    await navigator.clipboard.writeText(location.href)
    notify('Tautan disalin')
  }

  const unitLabel = (catId: string, id: string) => {
    if (catId === 'mata-uang') return id
    return getCategory(catId)?.units.find((x) => x.id === id)?.symbol ?? id
  }

  const currencyList = useMemo(() => currencyUnits.map((u) => ({ code: u.id, name: u.name })), [currencyUnits])

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="#/panjang" onClick={(e) => (e.preventDefault(), goTo('panjang'))}>
          <Logo />
          <span>Takar</span>
        </a>
        <button type="button" className="search-trigger" onClick={() => setSearchOpen(true)}>
          <Search size={16} aria-hidden />
          <span>Cari satuan</span>
          <kbd>Ctrl K</kbd>
        </button>
        <div className="top-actions">
          <div className="settings-wrap">
            <button
              type="button"
              className="icon-btn"
              aria-label="Pengaturan angka"
              aria-expanded={settingsOpen}
              onClick={() => setSettingsOpen((o) => !o)}
            >
              <Settings2 size={18} aria-hidden />
            </button>
            {settingsOpen && (
              <SettingsPanel settings={settings} onChange={setSettings} onClose={() => setSettingsOpen(false)} />
            )}
          </div>
          <ThemeToggle theme={settings.theme} onChange={(theme) => setSettings({ ...settings, theme })} />
        </div>
      </header>

      <nav className="cats" aria-label="Kategori">
        <ul>
          {LINEAR_CATEGORIES.map((c) => (
            <CatLink key={c.id} id={c.id} name={c.name} icon={c.icon} active={c.id === cat.id} onPick={goTo} />
          ))}
          <li className="cats-sep" aria-hidden />
          {SPECIAL_CATEGORIES.map((c) => (
            <CatLink key={c.id} id={c.id} name={c.name} icon={c.icon} active={c.id === cat.id} onPick={goTo} />
          ))}
        </ul>
      </nav>

      <main className="main">
        {cat.kind === 'base' ? (
          <BaseConverter notify={notify} />
        ) : cat.kind === 'color' ? (
          <ColorConverter notify={notify} />
        ) : units.length === 0 ? (
          <section className="converter">
            <div className="conv-head">
              <h1>Mata uang</h1>
              <p>{ratesError ? `Kurs gagal dimuat: ${ratesError}.` : 'Memuat kurs terbaru…'}</p>
            </div>
            {ratesError && (
              <button type="button" className="act" onClick={() => refreshRates(true)}>
                Coba lagi
              </button>
            )}
          </section>
        ) : (
          <UnitConverter
            key={cat.id}
            cat={cat}
            units={units}
            from={pair.from}
            to={pair.to}
            input={pair.input}
            fmt={fmt}
            pinned={cat.kind === 'currency' ? POPULAR : undefined}
            isFavorite={isFavorite}
            onInput={(input) => setPair({ input })}
            onFrom={(from) => setPair(from === pair.to ? { from, to: pair.from } : { from })}
            onTo={(to) => setPair(to === pair.from ? { to, from: pair.to } : { to })}
            onSwap={swap}
            onToggleFavorite={toggleFavorite}
            onShare={share}
            notify={notify}
            currencyMeta={
              cat.kind === 'currency'
                ? {
                    updated: rates?.updated ?? 0,
                    source: rates?.source ?? '',
                    loading: ratesLoading,
                    error: ratesError,
                    refresh: () => refreshRates(true),
                  }
                : undefined
            }
          />
        )}
      </main>

      <SidePanel
        history={history}
        favorites={favorites}
        unitLabel={unitLabel}
        onOpenFavorite={(f) => {
          setCatId(f.cat)
          setPairs((p) => ({ ...p, [f.cat]: { ...(p[f.cat] ?? { input: '1' }), from: f.from, to: f.to } }))
          if (window.scrollY > 120) window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
        onRemoveFavorite={(f) => setFavorites((fs) => fs.filter((x) => pairKey(x) !== pairKey(f)))}
        onOpenHistory={(h) => {
          setCatId(h.cat)
          setPairs((p) => ({ ...p, [h.cat]: { from: h.from, to: h.to, input: h.raw ?? h.input } }))
          if (window.scrollY > 120) window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
        onClearHistory={() => {
          setHistory([])
          notify('Riwayat dihapus')
        }}
      />

      <footer className="foot">
        <p>
          Takar menghitung di perangkatmu. Riwayat dan favorit tersimpan di browser ini. Kurs mata uang dari open.er-api.com.
        </p>
        <p className="muted">
          Pintasan: <kbd>Ctrl K</kbd> atau <kbd>/</kbd> cari, <kbd>Alt S</kbd> tukar satuan.
        </p>
        <p className="muted">
          Dibuat oleh{' '}
          <a href="https://audhyno.vercel.app" target="_blank" rel="noopener">
            Dude Audhyno Danarto
          </a>
          .
        </p>
      </footer>

      <CommandSearch
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onPick={goTo}
        currencies={currencyList}
      />

      <div className="toast-region" aria-live="polite">
        {toast && (
          <div key={toast.id} className="toast">
            {toast.msg}
          </div>
        )}
      </div>
    </div>
  )
}

function history_replace(hash: string) {
  window.history.replaceState(null, '', hash)
}

function CatLink(p: { id: string; name: string; icon: string; active: boolean; onPick: (id: string) => void }) {
  return (
    <li>
      <a
        href={`#/${p.id}`}
        aria-current={p.active ? 'page' : undefined}
        onClick={(e) => {
          e.preventDefault()
          p.onPick(p.id)
        }}
      >
        <CatIcon name={p.icon} />
        <span>{p.name}</span>
      </a>
    </li>
  )
}

function ThemeToggle({ theme, onChange }: { theme: Theme; onChange: (t: Theme) => void }) {
  const next: Record<Theme, Theme> = { system: 'light', light: 'dark', dark: 'system' }
  const label: Record<Theme, string> = { system: 'Tema: ikuti sistem', light: 'Tema: terang', dark: 'Tema: gelap' }
  const I = theme === 'dark' ? Moon : theme === 'light' ? Sun : Monitor
  return (
    <button type="button" className="icon-btn" onClick={() => onChange(next[theme])} aria-label={label[theme]} title={label[theme]}>
      <I size={18} aria-hidden />
    </button>
  )
}

function SettingsPanel({
  settings,
  onChange,
  onClose,
}: {
  settings: Settings
  onChange: (s: Settings) => void
  onClose: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!ref.current?.parentElement?.contains(e.target as Node)) onClose()
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return (
    <div className="settings" ref={ref} role="dialog" aria-label="Pengaturan angka">
      <fieldset>
        <legend>Format angka</legend>
        <div className="seg">
          {(['id-ID', 'en-US'] as Locale[]).map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={settings.locale === l}
              onClick={() => onChange({ ...settings, locale: l })}
            >
              {l === 'id-ID' ? '1.234,5' : '1,234.5'}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Desimal</legend>
        <div className="seg">
          {(['auto', 0, 2, 4, 6, 8] as const).map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={settings.precision === p}
              onClick={() => onChange({ ...settings, precision: p })}
            >
              {p === 'auto' ? 'Otomatis' : p}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="check">
        <input
          type="checkbox"
          checked={settings.grouping}
          onChange={(e) => onChange({ ...settings, grouping: e.target.checked })}
        />
        Pakai pemisah ribuan
      </label>
    </div>
  )
}

function Logo() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
      <rect x="1" y="6" width="26" height="16" rx="2" fill="var(--tape)" stroke="var(--ink)" strokeWidth="1.5" />
      {[5, 9, 13, 17, 21].map((x, i) => (
        <line key={x} x1={x} x2={x} y1="6" y2={i % 2 === 0 ? 14 : 11} stroke="var(--ink)" strokeWidth="1.5" />
      ))}
      <line x1="24" x2="24" y1="4" y2="24" stroke="var(--mark)" strokeWidth="2" />
    </svg>
  )
}
