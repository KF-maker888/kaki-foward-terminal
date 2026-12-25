# Kaki Foward · Intelligence Terminal

Terminal berita 24 jam (PWA) yang membaca data dari pengumpul [`kaki-foward-collector`](https://github.com/KF-maker888/kaki-foward-collector) melalui Apps Script. Boleh dipasang sebagai app di laptop (Chrome/Edge) dan telefon (Android/iPhone).

## Ciri

- Carousel **10 berita terkini** (bertukar setiap 8 saat, jeda, sapu di telefon)
- Panel kiri: Radar global, Berita terkini, Viral sekarang, **Pengesan jurang**, kategori, kesihatan sumber
- Senarai berita dengan **URL penuh**, label BREAKING / TRENDING / KADAR FAEDAH / **BERBAYAR**, dan portal lain yang melapor cerita sama
- **Bacaan Sumber**: artikel dan video terkini dari sumber dalam `bacaan.csv` (repo pengumpul), dengan URL penuh. Di bawah Bank Cerita
- **Cerita Pilihan**: berita luar negara untuk storytelling, dilabel ikut bidang (tab `CERITA` dalam Sheet). Senarai di panel kanan, paparan penuh dari panel kiri
- **Skandal & Ekonomi** (bawah KATEGORI): perpustakaan sumber tentang skandal kewangan, scam bank, krisis ekonomi dan perniagaan. Senarainya dalam `src/kewangan.js`; Cerita Pilihan berlabel Kewangan dan Bisnes turut masuk secara automatik
- Panel kanan: Cerita Pilihan, Trending MY, Finance & Bursa, statistik ikut wilayah
- Butang **Jana dengan Claude**: hanya berjalan bila anda tekan. Di komputer ia membuka Claude Desktop dengan prompt siap diisi; di telefon ia menyalin prompt dan membuka claude.ai
- Berita **tidak disimpan** di peranti. Hanya URL Apps Script dan API_KEY disimpan dalam pelayar anda

## Hos percuma di Cloudflare Pages

1. https://dash.cloudflare.com → **Workers & Pages** → **Create** → tab **Pages** → **Connect to Git** → pilih `kaki-foward-terminal`
2. Tetapan build:
   - Framework preset: **Vite** (atau None)
   - Build command: `npm run build`
   - Build output directory: `dist`
3. **Save and Deploy**. Anda dapat alamat seperti `https://kaki-foward-terminal.pages.dev`
4. Buka alamat itu → masukkan URL Apps Script (`.../exec`) dan `API_KEY` → **Simpan & sambung**

Setiap kali kod dalam repo ini dikemas kini, Cloudflare membina semula secara automatik.

## Pasang sebagai app

- **Windows / Mac (Chrome atau Edge):** ikon Install di hujung kanan bar alamat → Install
- **Android (Chrome):** menu ⋮ → **Install app** / Add to Home screen
- **iPhone / iPad (Safari):** butang Kongsi → **Add to Home Screen**

Tetapan disimpan berasingan bagi setiap peranti, jadi masukkan URL dan API_KEY sekali pada setiap peranti.

## Pembangunan

```
npm install
npm run dev
```
