# Hero Puzzle Jadi Game yang Layak Dimainkan: Plan

- **Tanggal:** 2026-12-24
- **Status:** Disetujui 2026-12-24. Tugas 1–5 selesai; Tugas 6 selesai, sudah di-deploy. **Diganti pada 2026-12-24** oleh workflow hidup (lihat `../specs/2026-12-24-hero-workflow-design.md`); kode puzzle sudah dihapus.
- **Lanjutan dari:** `2026-11-08-hero-puzzle-product.md`

**Tujuan:** pengunjung punya alasan untuk memainkan puzzle sampai selesai, lalu mengulanginya. Setiap puzzle yang selesai memperkenalkan satu project.

**Pendekatan:** tetap SVG + CSS + hook yang sudah ada. Tanpa three.js dan tanpa dependensi baru. Tampilan awal hero tidak berubah; semua hal baru muncul setelah tombol main ditekan.

## 1. Kondisi sekarang

| Masalah | Akibat | Lokasi |
|---|---|---|
| Gambarnya selalu mockup yang sama | Tidak ada alasan main dua kali | `PuzzleProduct.js` (`Artwork`) |
| Saat selesai, garis keping hanya berkedip 0,7 detik | Tidak terasa menang | `hero-product.scss` (`hero-seam-flash`) |
| Hanya ada "N of 12 placed" | Tidak ada tantangan | `PuzzleProduct.js` |
| Tidak ada petunjuk posisi, atau tanda bahwa keping sudah dekat | Terasa menebak | `PuzzleProduct.js` |
| Keping yang sudah terkunci bisa menutupi keping lepas (urutan gambar mengikuti indeks) | Keping lepas sulit atau tidak bisa diambil | `PuzzleProduct.js` (`ordered`) |
| Hanya bisa dimainkan dengan mouse atau sentuhan | Pengguna keyboard tidak bisa main | `usePuzzleGame.js` |

## 2. Alur bermain yang baru

1. Hero tampil seperti sekarang, dengan tombol **Play puzzle**.
2. Mockup berganti menjadi screenshot project, lalu kepingnya teracak.
3. Pengunjung menyeret keping. Slot tujuan menyala saat keping cukup dekat, lalu keping mengunci.
4. Setelah selesai, keping bergelombang dari tengah ke tepi, lalu muncul hasilnya:
   `Global Agro Coco · 0:42 · 18 moves · Best 0:38`
5. Dua tombol: **View project** (scroll ke kartunya di bagian Work) dan **Next puzzle**.

Selama bermain tersedia: **Hint** (gambar utuh tampak samar), pilihan **12 / 24** keping, dan **Solve for me**.

## 3. Batasan

- Warna antarmuka tetap monokrom. Warna hanya datang dari screenshot project.
- Tanpa `Math.random`, dan HTML awal (SSR) tidak berubah, supaya LCP dan hidrasi aman.
- `prefers-reduced-motion`: tanpa gelombang dan tanpa transisi. Permainan tetap berfungsi penuh.
- Teks antarmuka berbahasa Inggris, mengikuti situs.
- Screenshot baru dipasang di puzzle setelah tombol main ditekan. File-nya sama dengan kartu Work, jadi tidak ada aset baru.

## 4. Tugas

### Tugas 1: Fondasi (tingkat kesulitan dan lapisan keping)
**File:** `puzzleGeometry.mjs`, `usePuzzleGame.js`, `PuzzleProduct.js`, `tests/puzzle-geometry.test.mjs`
- [x] Tambah `LEVELS`: 12 keping (4×3, `GRID` sekarang) dan 24 keping (6×4, sel 80×82,5, knob 10).
- [x] `usePuzzleGame` menerima grid aktif dan meneruskannya ke `shuffleLayout(seed, grid)`.
- [x] Urutan gambar: keping terkunci paling bawah, lalu keping lepas, lalu keping yang diseret.
- [x] Tes: untuk 24 keping, semua sisi saling mengunci, dan hasil acak tidak ada yang mulai di posisi benar atau keluar papan.

**Selesai jika:** keping lepas selalu bisa diambil di kedua tingkat.

### Tugas 2: Gambar dari project
**File:** `PuzzleProduct.js`, `Work.js`
- [x] Setelah main, `Artwork` memakai `<image>` screenshot project dengan `preserveAspectRatio="xMidYMid slice"`. Mode awal tetap mockup.
- [x] "Next puzzle" berganti project secara berurutan.
- [x] Pembungkus kartu di Work diberi `id="project-<id>"` sebagai tujuan **View project**.
- [x] Lihat kedelapan gambar sebagai puzzle. Gambar yang terlalu polos dikeluarkan dari daftar.

**Selesai jika:** setiap puzzle menampilkan project berbeda, dan **View project** berhenti di kartu yang benar.

### Tugas 3: Umpan balik saat bermain
**File:** `PuzzleProduct.js`, `hero-product.scss`
- [x] Garis tipis semua slot tampil di belakang keping.
- [x] Slot tujuan menebal hitam saat keping yang diseret berada dalam `SNAP_RADIUS`.
- [x] Keping yang diseret terangkat (bayangan), dan keping yang mengunci berdenyut singkat.
- [x] **Hint** menampilkan gambar utuh dengan opasitas rendah. Tombol memakai `aria-pressed`.

**Selesai jika:** pengunjung tahu apakah kepingnya pas sebelum melepasnya.

### Tugas 4: Skor dan momen menang
**File:** `puzzleGame.mjs` (baru, aturan permainan dan skor), `tests/puzzle-game.test.mjs` (baru), `usePuzzleGame.js`, `PuzzleProduct.js`, `hero-product.scss`
- [x] Waktu mulai saat keping pertama diambil dan berhenti saat selesai. Satu kali seret dihitung satu langkah.
- [x] Rekor waktu per tingkat disimpan di `localStorage`. Kalau penyimpanan diblokir, permainan tetap jalan tanpa rekor.
- [x] **Solve for me** tidak menghasilkan skor atau rekor.
- [x] Gelombang menang dengan CSS, memakai urutan `pieceOrder` dari tengah.
- [x] Tes: format waktu, perbandingan rekor, dan data rekor yang rusak.

**Selesai jika:** hasil tampil setelah menang dan rekor bertahan setelah halaman dimuat ulang.

### Tugas 5: Keyboard dan pembaca layar
**File:** `usePuzzleGame.js`, `PuzzleProduct.js`, `hero-product.scss`
- [x] Saat bermain, `aria-hidden` dilepas. Keping lepas bisa difokuskan dengan Tab dan punya label, misalnya "Piece 5 of 12".
- [x] Tombol panah menggeser keping, Shift+panah menggeser lebih jauh, dan keping mengunci otomatis saat dekat.
- [x] Setelah keping mengunci, fokus pindah ke keping lepas berikutnya. Garis fokus terlihat jelas.
- [x] Status dibacakan hanya saat keping mengunci dan saat menang, bukan setiap detik.

**Selesai jika:** puzzle 12 keping bisa diselesaikan tanpa mouse.

### Tugas 6: Verifikasi
- [x] `npm test` dan `npm run build` lulus.
- [x] Tes di build produksi: selesaikan 12 dan 24 keping dengan mouse, sentuhan (390 px), dan keyboard; ulangi dengan reduced motion.
- [x] Seret keping pada 24 keping dengan CPU diperlambat 4×. Kalau tersendat, posisi keping ditulis langsung ke elemen, bukan lewat state React.
- [x] Lighthouse mobile 3 kali, dibandingkan dengan build sekarang: LCP tidak naik di luar variasi antar-run, CLS ≤ 0,01.
- [x] Commit per tugas. Push dan deploy setelah disetujui.

## 5. Yang sengaja tidak dikerjakan

| Ide | Alasan |
|---|---|
| Puzzle 3D dengan three.js | Menambah sampai ±200 KB gzip, dan tidak membuat permainannya lebih seru. Bisa menyusul sebagai halaman `/lab/`. |
| Memutar keping | Sulit di layar sentuh dan memperlambat permainan |
| Keping saling menempel di luar posisinya | Logikanya jauh lebih rumit untuk manfaat kecil |
| Suara | Mudah mengganggu di situs portofolio |
| Papan skor online | Butuh server |

## 6. Keputusan yang perlu disetujui

| Keputusan | Usulan | Alternatif |
|---|---|---|
| Gambar puzzle | Screenshot project | Tetap mockup monokrom |
| Tingkat kesulitan | 12 dan 24 keping | Tambah 6 keping untuk yang ingin cepat |
| Tombol View project | Scroll ke kartunya | Langsung membuka modal project (perlu memindahkan state dari `Work.js`) |

## 7. Risiko utama

- **Screenshot cenderung putih:** banyak keping bisa terlihat mirip. Diatasi dengan garis slot, Hint, dan pemilihan gambar di Tugas 2.
- **24 keping di HP:** lebar satu keping sekitar 55 px. Cukup untuk jari, tetapi perlu dicoba di HP asli.
- **Halaman tidak bisa digulir saat jari berada di papan:** ini sudah terjadi sekarang selama bermain. Area di luar papan tetap bisa digulir.
