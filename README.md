# Takar

Konverter satuan lengkap berbahasa Indonesia. Dibuat dengan React, TypeScript, dan Vite.

## Fitur

- **17 kategori**: panjang, massa, suhu, volume, luas, kecepatan, waktu, data digital, tekanan, energi, daya, sudut, frekuensi, konsumsi BBM, mata uang, basis bilangan, warna.
- **Satuan lokal**: ons (100 g), kuintal, tumbak/bata, Reamur.
- **Mata uang**: kurs harian 160+ mata uang dari [open.er-api.com](https://open.er-api.com), cadangan dari frankfurter.app. Kurs di-cache 6 jam.
- **Input hitungan**: `1,5*12`, `(3+4)^2`, `20%`, `1e6`. Koma atau titik sebagai desimal.
- **Pita ukur**: hasil ditunjukkan di pita yang bergeser sesuai nilai.
- **Tabel semua satuan**: satu nilai dalam setiap satuan di kategorinya.
- **Basis bilangan**: biner, oktal, desimal, heksadesimal, basis 2–36, angka sebesar apa pun (BigInt), tampilan pola bit.
- **Warna**: HEX, RGB, HSL, HSV, CMYK, kontras WCAG, gradasi terang–gelap.
- **Riwayat dan favorit**, tersimpan di browser (localStorage).
- **Tautan berbagi**: state konversi ada di URL, misalnya `#/suhu/c/f/37`.
- **Pencarian global** (`Ctrl K` atau `/`), tukar satuan (`Alt S`).
- **Pengaturan angka**: format 1.234,5 atau 1,234.5, jumlah desimal, pemisah ribuan.
- Tema terang/gelap/ikuti sistem, responsif, dapat dipakai dengan keyboard.

## Menjalankan

```bash
npm install
npm run dev
```

Build produksi:

```bash
npm run build
```

## Deploy

Proyek Vite statis. Vercel mendeteksinya otomatis: build `npm run build`, output `dist`.
