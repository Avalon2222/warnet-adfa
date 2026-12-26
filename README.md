# Warnet ADFA

**Play whenever. The lights never go out.** Demo website untuk gaming hall dan cafe 24 jam: harga, kalkulator paket, promo yang mengikuti tanggal, menu cafe, dan booking lewat WhatsApp dalam satu halaman.

> **Proyek konsep** rancangan [ADFA STONES](https://adfastones.com/?ref=warnet-adfa). Warnet ADFA adalah nama contoh. Alamat, kontak, harga, menu, dan promo di dalamnya adalah data contoh untuk memperlihatkan cara kerja situsnya.

![Beranda](docs/screenshots/beranda.png)

## Bahasa visual

Temanya diturunkan dari suasana ruangan gaming hall, bukan dari template gaming pada umumnya:

| Di ruangan | Di website |
| --- | --- |
| Garis LED biru berpola jalur sirkuit di fasad dan plafon | Garis pemisah antarbagian, ilustrasi fasad, garis di bawah header |
| Sudut terpotong (chamfer) di pintu dan bilik konsol | Semua kartu, tombol, dan panel memakai sudut terpotong |
| Bilik PlayStation berwarna putih dengan layar gelap | Kartu harga berbentuk pod putih dengan "layar" gelap |
| Cahaya ungu di area PC, biru di area PlayStation, merah di ruang VIP | Sakelar **Lampu** di header mengganti warna aksen seluruh halaman |
| Papan nama merah di atas pintu | Wordmark merah di header dan ilustrasi |

Semua gambar adalah ilustrasi vektor yang digambar sendiri dan diberi label "Ilustrasi". Foto tempat usaha tinggal dipasang saat situs dipakai sungguhan.

## Fitur

- **Kalkulator main.** Mencari kombinasi paket 1, 3, dan 5 jam yang paling murah untuk durasi apa pun, termasuk saat mengambil paket lebih panjang justru lebih hemat. Jika jam mulai diisi, Paket Begadang (22.00 sampai 06.00) ikut dibandingkan.
- **Booking lewat WhatsApp.** Formulir mengikuti aturan booking: PC bayar penuh, PlayStation dan VIP dengan DP minimal 30%, VIP PC paling lambat H-1 dengan minimal 2 PC dan 3 jam, toleransi telat 20 menit. Pesan WhatsApp tersusun otomatis.
- **Promo yang tahu tanggal.** Promo yang sedang berlaku tampil paling depan, yang belum mulai diberi tanggal mulai, dan yang sudah lewat hilang dengan sendirinya.
- **Arena.** Empat area (PC, PlayStation, VIP, cafe) dengan ilustrasi dan warna lampu masing-masing.
- **Daftar game** PC dan PS5 dengan pencarian, serta **menu cafe** lengkap dengan harga.
- **Tanya jawab yang bisa berhitung.** Tulis "PS5 malam ini jam 9, 5 jam" dan asisten menampilkan kartu biaya dengan tombol yang langsung mengisi formulir booking. Bisa juga dari anggaran ("budget 50 ribu"), dan obrolan sebelumnya diingat. Bekerja tanpa kunci API; dengan `GROQ_API_KEY`, percakapannya ditangani model bahasa.
- **Angka tidak pernah dari model.** Total selalu dihitung mesin harga, dan jawaban model yang menyebut nominal di luar data ditolak otomatis.
- **Dua bahasa**, Indonesia dan Inggris. Tanpa pelacak, tanpa cookie pihak ketiga, font di-host sendiri.

| Harga dan kalkulator | Booking |
| --- | --- |
| ![Harga](docs/screenshots/harga.png) | ![Booking](docs/screenshots/booking.png) |

| Promo | Tampilan HP |
| --- | --- |
| ![Promo](docs/screenshots/promo.png) | <img src="docs/screenshots/hp-arena.png" width="280" alt="Tampilan HP"> |

## Mode demo dan mode resmi

Satu sakelar di `src/data/site.ts` menentukan perilaku situs:

```ts
official: false,
```

| | `official: false` (sekarang) | `official: true` |
| --- | --- | --- |
| Keterangan "Proyek konsep" | Tampil di bagian atas dan footer | Hilang |
| Tombol WhatsApp | Membuka WhatsApp tanpa nomor tujuan | Langsung ke nomor admin |
| Mesin pencari | Diminta tidak mengindeks | Boleh mengindeks |

Untuk memakainya di usaha sungguhan, isi nama, alamat, dan nomor admin di `site.ts`, ganti data di `src/data/`, lalu ubah satu baris itu.

## Data

Semua isi halaman tinggal di `src/data/` dan mudah diganti:

- `site.ts`: nama, alamat, koordinat peta, kontak.
- `prices.ts`: harga paket per perangkat dan jendela Paket Begadang.
- `promos.ts`: promo beserta tanggal, jam, dan hari berlakunya.
- `menu.ts`, `games.ts`: menu cafe dan daftar game.
- `faq.ts`: aturan booking dan pertanyaan yang sering muncul.

Tidak ada ulasan yang dikarang. Bagian rating hanya memperlihatkan contoh tampilan angka dan topik.

## Menjalankan

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`. Beberapa parameter berguna untuk demo:

- `?lang=en` membuka versi bahasa Inggris.
- `?t=2026-12-26T23:30` membekukan jam (WIB) untuk melihat promo dan Paket Begadang pada waktu tertentu.
- `?jenis=ps5&durasi=5&jam=20:00#booking` langsung mengisi formulir booking.

```bash
npm test          # 42 tes untuk mesin harga, booking, promo, dan tanya jawab
npm run typecheck
npm run build
```

Tanya jawab berjalan tanpa konfigurasi. Untuk jawaban dari model bahasa, isi `GROQ_API_KEY` (lihat `.env.example`); faktanya tetap dibatasi pada data di `src/data/`.

## Struktur

```
src/data/        isi: harga, promo, menu, game, aturan
src/lib/         mesin: pricing, booking, promos, time, chat
src/components/  tampilan tiap bagian dan ilustrasi SVG
src/app/         halaman, gaya, dan rute /api/chat
tests/           tes mesin dan konsistensi data
```

Dibangun dengan Next.js 16, React 19, TypeScript, dan CSS biasa.

## In English

A demo website for a 24-hour gaming hall and cafe. "Warnet ADFA" is a sample name, and the address, contacts, prices, menu and promos are sample data; the page says so on every screen.

The visual language comes from the room itself: circuit-trace LED lines, chamfered corners, white console pods, a violet PC arena, and a red sign. The header has a light switch that re-tints the whole page the way each zone is lit.

Under the hood there is a package calculator that finds the cheapest mix of 1, 3 and 5 hour packages (and compares the flat overnight package), a booking form that follows the house booking terms and writes the WhatsApp message for you, date-aware promos, a searchable game list, the cafe menu, and a chat assistant that turns "PS5 tonight at 9, 5 hours" into a price card and a pre-filled booking form. Totals always come from the pricing engine, never from the language model. One flag, `official` in `src/data/site.ts`, turns the demo into a real site once the business details are filled in.

## Lisensi

Hak cipta dilindungi, bukan open source. Lihat [LICENSE](LICENSE).
