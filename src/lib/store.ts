import { useEffect, useState } from 'react'

export function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw === null ? initial : (JSON.parse(raw) as T)
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* storage full or blocked: keep in memory only */
    }
  }, [key, value])
  return [value, setValue] as const
}

export type HistoryItem = {
  id: string
  cat: string
  from: string
  to: string
  input: string
  /** What the user typed, used to restore the entry. */
  raw?: string
  output: string
  at: number
}

export type FavoritePair = { cat: string; from: string; to: string }

export const pairKey = (p: FavoritePair) => `${p.cat}:${p.from}:${p.to}`
