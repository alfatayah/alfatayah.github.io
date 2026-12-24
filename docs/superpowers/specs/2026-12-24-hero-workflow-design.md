# Hero: workflow hidup

- **Tanggal:** 2026-12-24
- **Status:** Sudah dibangun dan live. Ditulis setelah prototipe disetujui.
- **Menggantikan:** hero puzzle (`2026-11-08-hero-puzzle-product-design.md` dan plan `2026-12-24-hero-puzzle-game.md`).

## Tujuan
Puzzle dinilai kurang menarik: pengunjung harus bekerja dulu dan tidak jadi tahu keahlian pemilik situs. Hero baru bergerak sendiri dan menghubungkan empat keahlian di teks hero dalam satu cerita.

## Pendekatan yang dipertimbangkan
| Pendekatan | Untung | Rugi |
|---|---|---|
| **A. Workflow hidup (dipilih)** | Memperlihatkan cara kerja; empat keahlian tampil | Paling banyak dikerjakan; isinya ilustrasi |
| B. Etalase perangkat | Hasil asli langsung terlihat; paling cepat | Mirip bagian Work |
| C. Ketik perintah | Interaktif, tema AI | Jawaban disiapkan; belum ada project ber-tag AI |

## Perilaku
- Pesan masuk, AI membaca, Laravel menyimpan, notifikasi sampai di HP. Tiga pemicu (Chat, Form, Schedule) bergantian sampai pengunjung memilih sendiri.
- Setiap langkah bisa diganti dengan ketukan (atau Enter): pemicu, otak (AI, pgvector, OpenClaw), dan backend (Laravel, Express + MongoDB, n8n). Data mengalir ulang dari langkah itu. Tanpa disentuh, tiap pemicu memakai pasangan yang berbeda. Pilihannya diambil dari bagian Skills.
- Teks "I build ..." mengikuti langkah yang menyala.
- Desktop (≥1024 px): node bisa digeser dengan mouse, sentuhan, atau tombol panah. Di bawah itu alurnya vertikal: hanya diketuk, tidak bisa digeser.
- Ponsel: judul dulu, demo di bawahnya.
- Ada Pause. Saat animasi dikurangi, langsung tampil hasil akhir.
- Isi pesan adalah ilustrasi, bukan data asli.

## Berkas
- `src/components/hero/workflowScene.mjs`: aturan murni, dites di `tests/workflow-scene.test.mjs`.
- `src/components/hero/WorkflowDemo.js`, `src/styles/hero-workflow.scss`.

## Di luar lingkup
AI atau backend sungguhan, dependensi baru, contoh dari project asli.
