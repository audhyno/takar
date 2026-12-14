import {
  AudioWaveform,
  Banknote,
  Beaker,
  Binary,
  Clock,
  Flame,
  Fuel,
  Gauge,
  HardDrive,
  Palette,
  Ruler,
  SquareDashed,
  Thermometer,
  TriangleRight,
  Weight,
  Wind,
  Zap,
  type LucideIcon,
} from 'lucide-react'

const MAP: Record<string, LucideIcon> = {
  ruler: Ruler,
  weight: Weight,
  thermometer: Thermometer,
  beaker: Beaker,
  'square-dashed': SquareDashed,
  wind: Wind,
  clock: Clock,
  'hard-drive': HardDrive,
  gauge: Gauge,
  flame: Flame,
  zap: Zap,
  'triangle-right': TriangleRight,
  'audio-waveform': AudioWaveform,
  fuel: Fuel,
  banknote: Banknote,
  binary: Binary,
  palette: Palette,
}

export function CatIcon({ name, size = 18 }: { name: string; size?: number }) {
  const I = MAP[name] ?? Ruler
  return <I size={size} aria-hidden strokeWidth={1.75} />
}
