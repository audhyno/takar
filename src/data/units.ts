export type Unit = {
  id: string
  name: string
  symbol: string
  /** Multiply by this to get the category's base unit. */
  factor?: number
  toBase?: (v: number) => number
  fromBase?: (v: number) => number
  note?: string
  aliases?: string[]
}

export type CategoryKind = 'linear' | 'currency' | 'base' | 'color'

export type Category = {
  id: string
  name: string
  kind: CategoryKind
  icon: string
  defaultFrom: string
  defaultTo: string
  units: Unit[]
  blurb: string
}

const u = (id: string, name: string, symbol: string, factor: number, extra: Partial<Unit> = {}): Unit => ({
  id,
  name,
  symbol,
  factor,
  ...extra,
})

export const LINEAR_CATEGORIES: Category[] = [
  {
    id: 'panjang',
    name: 'Panjang',
    kind: 'linear',
    icon: 'ruler',
    defaultFrom: 'm',
    defaultTo: 'ft',
    blurb: 'Dari nanometer sampai tahun cahaya.',
    units: [
      u('nm', 'Nanometer', 'nm', 1e-9),
      u('um', 'Mikrometer', 'µm', 1e-6, { aliases: ['mikron'] }),
      u('mm', 'Milimeter', 'mm', 1e-3),
      u('cm', 'Sentimeter', 'cm', 1e-2),
      u('dm', 'Desimeter', 'dm', 0.1),
      u('m', 'Meter', 'm', 1),
      u('dam', 'Dekameter', 'dam', 10),
      u('hm', 'Hektometer', 'hm', 100),
      u('km', 'Kilometer', 'km', 1000),
      u('in', 'Inci', 'in', 0.0254, { aliases: ['inch', 'inchi'] }),
      u('ft', 'Kaki', 'ft', 0.3048, { aliases: ['feet', 'foot'] }),
      u('yd', 'Yard', 'yd', 0.9144),
      u('mi', 'Mil', 'mi', 1609.344, { aliases: ['mile'] }),
      u('nmi', 'Mil laut', 'nmi', 1852, { aliases: ['nautical mile'] }),
      u('au', 'Satuan astronomi', 'AU', 1.495978707e11),
      u('ly', 'Tahun cahaya', 'ly', 9.4607304725808e15, { aliases: ['light year'] }),
    ],
  },
  {
    id: 'massa',
    name: 'Massa',
    kind: 'linear',
    icon: 'weight',
    defaultFrom: 'kg',
    defaultTo: 'lb',
    blurb: 'Termasuk ons dan kuintal versi Indonesia.',
    units: [
      u('ug', 'Mikrogram', 'µg', 1e-9),
      u('mg', 'Miligram', 'mg', 1e-6),
      u('ct', 'Karat', 'ct', 2e-4, { aliases: ['carat'] }),
      u('g', 'Gram', 'g', 1e-3),
      u('ons', 'Ons (Indonesia)', 'ons', 0.1, { note: '1 ons = 100 g' }),
      u('kg', 'Kilogram', 'kg', 1),
      u('kw', 'Kuintal', 'kw', 100, { note: '1 kuintal = 100 kg' }),
      u('t', 'Ton', 't', 1000),
      u('oz', 'Ons (AS/UK)', 'oz', 0.028349523125, { aliases: ['ounce'] }),
      u('lb', 'Pon', 'lb', 0.45359237, { aliases: ['pound'] }),
      u('st', 'Stone', 'st', 6.35029318),
      u('ston', 'Ton pendek (AS)', 'sh tn', 907.18474, { aliases: ['short ton'] }),
      u('lton', 'Ton panjang (UK)', 'long tn', 1016.0469088, { aliases: ['long ton'] }),
    ],
  },
  {
    id: 'suhu',
    name: 'Suhu',
    kind: 'linear',
    icon: 'thermometer',
    defaultFrom: 'c',
    defaultTo: 'f',
    blurb: 'Celsius, Fahrenheit, Kelvin, Reamur, Rankine.',
    units: [
      { id: 'c', name: 'Celsius', symbol: '°C', toBase: (v) => v, fromBase: (v) => v },
      { id: 'f', name: 'Fahrenheit', symbol: '°F', toBase: (v) => ((v - 32) * 5) / 9, fromBase: (v) => (v * 9) / 5 + 32 },
      { id: 'k', name: 'Kelvin', symbol: 'K', toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
      { id: 'r', name: 'Reamur', symbol: '°Ré', toBase: (v) => (v * 5) / 4, fromBase: (v) => (v * 4) / 5, aliases: ['reaumur'] },
      { id: 'ra', name: 'Rankine', symbol: '°Ra', toBase: (v) => ((v - 491.67) * 5) / 9, fromBase: (v) => ((v + 273.15) * 9) / 5 },
    ],
  },
  {
    id: 'volume',
    name: 'Volume',
    kind: 'linear',
    icon: 'beaker',
    defaultFrom: 'l',
    defaultTo: 'galus',
    blurb: 'Dapur, laboratorium, dan barel minyak.',
    units: [
      u('ml', 'Mililiter', 'mL', 1e-3, { aliases: ['cc'] }),
      u('cm3', 'Sentimeter kubik', 'cm³', 1e-3),
      u('cl', 'Sentiliter', 'cL', 1e-2),
      u('dl', 'Desiliter', 'dL', 0.1),
      u('l', 'Liter', 'L', 1),
      u('m3', 'Meter kubik', 'm³', 1000, { aliases: ['kubik'] }),
      u('tsp', 'Sendok teh (AS)', 'tsp', 0.00492892159375),
      u('tbsp', 'Sendok makan (AS)', 'tbsp', 0.01478676478125),
      u('floz', 'Ons cairan (AS)', 'fl oz', 0.0295735295625),
      u('cup', 'Cangkir (AS)', 'cup', 0.2365882365),
      u('pt', 'Pint (AS)', 'pt', 0.473176473),
      u('qt', 'Quart (AS)', 'qt', 0.946352946),
      u('galus', 'Galon (AS)', 'gal', 3.785411784),
      u('galuk', 'Galon (UK)', 'gal UK', 4.54609),
      u('in3', 'Inci kubik', 'in³', 0.016387064),
      u('ft3', 'Kaki kubik', 'ft³', 28.316846592),
      u('bbl', 'Barel minyak', 'bbl', 158.987294928),
    ],
  },
  {
    id: 'luas',
    name: 'Luas',
    kind: 'linear',
    icon: 'square-dashed',
    defaultFrom: 'm2',
    defaultTo: 'ha',
    blurb: 'Tanah, rumah, sampai tumbak dan bata.',
    units: [
      u('mm2', 'Milimeter persegi', 'mm²', 1e-6),
      u('cm2', 'Sentimeter persegi', 'cm²', 1e-4),
      u('m2', 'Meter persegi', 'm²', 1),
      u('tumbak', 'Tumbak / bata', 'tumbak', 14, { note: 'Satuan tanah Jawa Barat, 1 tumbak = 14 m²', aliases: ['bata'] }),
      u('are', 'Are', 'a', 100),
      u('ha', 'Hektare', 'ha', 1e4),
      u('km2', 'Kilometer persegi', 'km²', 1e6),
      u('in2', 'Inci persegi', 'in²', 0.00064516),
      u('ft2', 'Kaki persegi', 'ft²', 0.09290304),
      u('yd2', 'Yard persegi', 'yd²', 0.83612736),
      u('ac', 'Ekar', 'ac', 4046.8564224, { aliases: ['acre'] }),
      u('mi2', 'Mil persegi', 'mi²', 2589988.110336),
    ],
  },
  {
    id: 'kecepatan',
    name: 'Kecepatan',
    kind: 'linear',
    icon: 'wind',
    defaultFrom: 'kmh',
    defaultTo: 'mph',
    blurb: 'Kendaraan, angin, sampai cahaya.',
    units: [
      u('ms', 'Meter per detik', 'm/s', 1),
      u('kmh', 'Kilometer per jam', 'km/j', 1 / 3.6),
      u('mph', 'Mil per jam', 'mph', 0.44704),
      u('fts', 'Kaki per detik', 'ft/s', 0.3048),
      u('kn', 'Knot', 'kn', 1852 / 3600),
      u('mach', 'Mach', 'Ma', 343, { note: 'Kecepatan suara di udara 20 °C' }),
      u('c', 'Kecepatan cahaya', 'c', 299792458),
    ],
  },
  {
    id: 'waktu',
    name: 'Waktu',
    kind: 'linear',
    icon: 'clock',
    defaultFrom: 'h',
    defaultTo: 'min',
    blurb: 'Nanodetik sampai abad.',
    units: [
      u('ns', 'Nanodetik', 'ns', 1e-9),
      u('us', 'Mikrodetik', 'µs', 1e-6),
      u('ms', 'Milidetik', 'ms', 1e-3),
      u('s', 'Detik', 'dtk', 1, { aliases: ['second'] }),
      u('min', 'Menit', 'mnt', 60, { aliases: ['minute'] }),
      u('h', 'Jam', 'jam', 3600, { aliases: ['hour'] }),
      u('d', 'Hari', 'hari', 86400, { aliases: ['day'] }),
      u('wk', 'Minggu', 'mgg', 604800, { aliases: ['week', 'pekan'] }),
      u('mo', 'Bulan', 'bln', 2629746, { note: 'Rata-rata kalender Gregorius' }),
      u('yr', 'Tahun', 'thn', 31556952, { note: 'Rata-rata kalender Gregorius' }),
      u('dec', 'Dekade', 'dekade', 315569520),
      u('cen', 'Abad', 'abad', 3155695200),
    ],
  },
  {
    id: 'data',
    name: 'Data digital',
    kind: 'linear',
    icon: 'hard-drive',
    defaultFrom: 'gb',
    defaultTo: 'mb',
    blurb: 'Desimal (KB) dan biner (KiB), juga bit.',
    units: [
      u('bit', 'Bit', 'bit', 1 / 8),
      u('kbit', 'Kilobit', 'kbit', 125),
      u('mbit', 'Megabit', 'Mbit', 125e3),
      u('gbit', 'Gigabit', 'Gbit', 125e6),
      u('b', 'Byte', 'B', 1),
      u('kb', 'Kilobyte', 'KB', 1e3),
      u('mb', 'Megabyte', 'MB', 1e6),
      u('gb', 'Gigabyte', 'GB', 1e9),
      u('tb', 'Terabyte', 'TB', 1e12),
      u('pb', 'Petabyte', 'PB', 1e15),
      u('kib', 'Kibibyte', 'KiB', 1024),
      u('mib', 'Mebibyte', 'MiB', 1024 ** 2),
      u('gib', 'Gibibyte', 'GiB', 1024 ** 3),
      u('tib', 'Tebibyte', 'TiB', 1024 ** 4),
    ],
  },
  {
    id: 'tekanan',
    name: 'Tekanan',
    kind: 'linear',
    icon: 'gauge',
    defaultFrom: 'psi',
    defaultTo: 'bar',
    blurb: 'Ban, cuaca, dan tensimeter.',
    units: [
      u('pa', 'Pascal', 'Pa', 1),
      u('hpa', 'Hektopascal', 'hPa', 100),
      u('kpa', 'Kilopascal', 'kPa', 1e3),
      u('mpa', 'Megapascal', 'MPa', 1e6),
      u('mbar', 'Milibar', 'mbar', 100),
      u('bar', 'Bar', 'bar', 1e5),
      u('atm', 'Atmosfer', 'atm', 101325),
      u('psi', 'Pon per inci persegi', 'psi', 6894.757293168),
      u('mmhg', 'Milimeter raksa', 'mmHg', 133.322387415),
      u('inhg', 'Inci raksa', 'inHg', 3386.389),
      u('torr', 'Torr', 'Torr', 101325 / 760),
    ],
  },
  {
    id: 'energi',
    name: 'Energi',
    kind: 'linear',
    icon: 'flame',
    defaultFrom: 'kcal',
    defaultTo: 'kj',
    blurb: 'Kalori makanan, listrik, dan fisika.',
    units: [
      u('ev', 'Elektronvolt', 'eV', 1.602176634e-19),
      u('j', 'Joule', 'J', 1),
      u('kj', 'Kilojoule', 'kJ', 1e3),
      u('mj', 'Megajoule', 'MJ', 1e6),
      u('cal', 'Kalori', 'cal', 4.184),
      u('kcal', 'Kilokalori', 'kkal', 4184, { aliases: ['kalori makanan'] }),
      u('wh', 'Watt-jam', 'Wh', 3600),
      u('kwh', 'Kilowatt-jam', 'kWh', 3.6e6, { aliases: ['listrik'] }),
      u('btu', 'British thermal unit', 'BTU', 1055.05585262),
      u('ftlb', 'Kaki-pon', 'ft·lbf', 1.3558179483314003),
    ],
  },
  {
    id: 'daya',
    name: 'Daya',
    kind: 'linear',
    icon: 'zap',
    defaultFrom: 'hp',
    defaultTo: 'kw',
    blurb: 'Mesin, AC, dan listrik rumah.',
    units: [
      u('w', 'Watt', 'W', 1),
      u('kw', 'Kilowatt', 'kW', 1e3),
      u('mw', 'Megawatt', 'MW', 1e6),
      u('hp', 'Tenaga kuda (mekanis)', 'hp', 745.6998715822702),
      u('ps', 'Tenaga kuda (metrik)', 'PS', 735.49875, { aliases: ['dk', 'pk'] }),
      u('btuh', 'BTU per jam', 'BTU/h', 0.29307107017, { note: 'Kapasitas AC' }),
      u('kcalh', 'Kilokalori per jam', 'kkal/j', 1.16222222222),
    ],
  },
  {
    id: 'sudut',
    name: 'Sudut',
    kind: 'linear',
    icon: 'triangle-right',
    defaultFrom: 'deg',
    defaultTo: 'rad',
    blurb: 'Derajat, radian, gradian.',
    units: [
      u('deg', 'Derajat', '°', 1),
      u('rad', 'Radian', 'rad', 180 / Math.PI),
      u('grad', 'Gradian', 'grad', 0.9),
      u('arcmin', 'Menit busur', '′', 1 / 60),
      u('arcsec', 'Detik busur', '″', 1 / 3600),
      u('turn', 'Putaran', 'put', 360),
    ],
  },
  {
    id: 'frekuensi',
    name: 'Frekuensi',
    kind: 'linear',
    icon: 'audio-waveform',
    defaultFrom: 'mhz',
    defaultTo: 'khz',
    blurb: 'Gelombang radio sampai putaran mesin.',
    units: [
      u('rpm', 'Putaran per menit', 'rpm', 1 / 60),
      u('hz', 'Hertz', 'Hz', 1),
      u('khz', 'Kilohertz', 'kHz', 1e3),
      u('mhz', 'Megahertz', 'MHz', 1e6),
      u('ghz', 'Gigahertz', 'GHz', 1e9),
    ],
  },
  {
    id: 'bbm',
    name: 'Konsumsi BBM',
    kind: 'linear',
    icon: 'fuel',
    defaultFrom: 'kml',
    defaultTo: 'l100',
    blurb: 'km/L, L/100 km, dan mpg.',
    units: [
      { id: 'kml', name: 'Kilometer per liter', symbol: 'km/L', toBase: (v) => v, fromBase: (v) => v },
      {
        id: 'l100',
        name: 'Liter per 100 km',
        symbol: 'L/100km',
        toBase: (v) => (v === 0 ? Infinity : 100 / v),
        fromBase: (v) => (v === 0 ? Infinity : 100 / v),
      },
      { id: 'mpgus', name: 'Mil per galon (AS)', symbol: 'mpg', toBase: (v) => v * 0.425143707, fromBase: (v) => v / 0.425143707 },
      { id: 'mpguk', name: 'Mil per galon (UK)', symbol: 'mpg UK', toBase: (v) => v * 0.354006189, fromBase: (v) => v / 0.354006189 },
    ],
  },
]


export const SPECIAL_CATEGORIES: Category[] = [
  {
    id: 'mata-uang',
    name: 'Mata uang',
    kind: 'currency',
    icon: 'banknote',
    defaultFrom: 'USD',
    defaultTo: 'IDR',
    blurb: 'Kurs harian lebih dari 150 mata uang.',
    units: [],
  },
  {
    id: 'basis',
    name: 'Basis bilangan',
    kind: 'base',
    icon: 'binary',
    defaultFrom: '10',
    defaultTo: '2',
    blurb: 'Biner, oktal, desimal, heksadesimal, basis 2–36.',
    units: [],
  },
  {
    id: 'warna',
    name: 'Warna',
    kind: 'color',
    icon: 'palette',
    defaultFrom: 'hex',
    defaultTo: 'rgb',
    blurb: 'HEX, RGB, HSL, HSV, CMYK.',
    units: [],
  },
]

export const CATEGORIES: Category[] = [...LINEAR_CATEGORIES, ...SPECIAL_CATEGORIES]

export function getCategory(id: string): Category | undefined {
  return CATEGORIES.find((c) => c.id === id)
}

export function convertLinear(value: number, from: Unit, to: Unit): number {
  const base = from.toBase ? from.toBase(value) : value * (from.factor ?? 1)
  return to.fromBase ? to.fromBase(base) : base / (to.factor ?? 1)
}
