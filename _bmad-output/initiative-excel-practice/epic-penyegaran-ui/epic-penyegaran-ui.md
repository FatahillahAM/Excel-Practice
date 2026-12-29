---
type: epic
title: "Penyegaran UI"
parent: initiative-excel-practice
covers: []
after: []
assignee: ""
risk: medium
status: done
---

# Penyegaran UI

## Description

Tampilan aplikasi dibuat lebih hidup dan menarik: Level Map 3D (CSS) dengan animasi, panel Level yang terbuka dinamis ke kanan, Dashboard yang berisi lebih dari daftar level, halaman Materi, History, Records, Tips & Trick dan Settings yang diperbarui, konfirmasi Logout, dan tampilan HP yang disesuaikan.

## Outcome

El Zavier betah membuka aplikasi tiap hari: Dashboard langsung menunjukkan apa yang dikerjakan berikutnya, progres, dan streak; tiap halaman terasa rapi dan konsisten.

## Requirements

- R1: Level Map tampil 3D ringan (node segi enam bersisi tebal dan berbayang, jalur melengkung) dengan CSS saja, tanpa library 3D; animasi pembuka yang ada diperhalus.
- R2: klik node Level memberi animasi dinamis dan panel Level terbuka dari kanan; di HP panel muncul dari bawah.
- R3: Dashboard berisi kartu Continue ke latihan berikutnya, progress bar latihan per level, status Ujian Akhir (n/5), streak lengkap (kalender minggu ini, rekor terpanjang, sudah latihan hari ini atau belum), sapaan sesuai waktu dengan jam dan tanggal lokal (lokasi hanya bila diizinkan browser), statistik (rata-rata skor, total latihan, waktu latihan minggu ini) dan satu Tip harian.
- R4: halaman Materi, History, Records, Tips & Trick dan Settings diperbarui mengikuti mockup yang disetujui user.
- R5: klik Logout membuka dialog konfirmasi sebelum keluar.
- R6: semua halaman nyaman di HP (lebar 360 px ke atas) dan menghormati prefers-reduced-motion.
- R7: teks aplikasi ada dalam dua bahasa, Indonesia (awal) dan English, dipilih di Settings per perangkat (9.9); isi belajar (Materi, soal, petunjuk, Tips, alasan jawaban salah) dan isi file Excel masih Indonesia; nama menu, fungsi, dan shortcut Excel tetap persis seperti Excel berbahasa Inggris.

## Done when

1. Mockup Level Map, Dashboard dan halaman lain disetujui user, dan DESIGN.md diperbarui.
2. Level Map 3D, animasi pembuka, dan panel Level kanan/bawah berjalan di desktop dan HP.
3. Dashboard memuat semua isi R3 dengan data nyata.
4. Materi, History, Records, Tips & Trick dan Settings sesuai mockup; Logout meminta konfirmasi.
5. Semua di atas dicek user di Production, di desktop dan HP.

## Boundaries

Tampilan dan interaksi saja. Bukan: aturan penilaian, konten level, skema database baru (kecuali data yang perlu untuk statistik Dashboard ternyata belum ada), co-authoring (epic 8). Gambar acuan dari aplikasi lain dipakai sebagai ide, bukan ditiru warna, logo atau gayanya.

## Notes

- Decision: epic baru Penyegaran UI dikerjakan sebelum epic 8; Level Map 3D memakai CSS ringan, bukan three.js; Dashboard memuat Continue + progres, streak lengkap, sapaan + jam lokal, statistik + Tip harian; mockup dulu sebelum build (user, 2026-12-28).
- Decision: 9.1 selesai — mockup dan semua teksnya disetujui; sapaan Inggris ("Good morning, {name}"), kalimat di bawahnya Indonesia; lokasi cukup kota dari zona waktu (tanpa layanan geocoding); panel level aktif otomatis terbuka di desktop setelah animasi pembuka; tombol Replay intro kecil tetap ada; node Test kecil terpisah di jalur; angka streak gradasi oranye sesuai DESIGN; milestone streak 3/7/14/30/60/100; statistik "7 hari terakhir"; ketersediaan data Dashboard/History dicek di 9.4/9.6, migrasi baru dikabarkan dulu (user, 2026-12-28).
- Decision: 9.2 selesai — Level Map hex CSS 3D, node Test per level, jalur melengkung, opener ~3 s + Replay intro, pop/shake, reduced motion; PR #55; dicek user di Production, tanpa error runtime (user, 2026-12-28).
- Decision: 9.3 selesai — panel Level: kolom ≥1024 px, sheet kanan 640–1023 px, bottom sheet <640 px; swap dan stagger, empty state, sorot baris Test, reduced motion; gating Start tidak berubah; PR #56; Production tanpa error runtime. Ditunda: pesan HP pengganti Start, baris Materi, subjudul Side track, drag-to-close (user, 2026-12-29).
- Decision: 9.4 selesai — Dashboard baru dan streak di header semua halaman; PR #57. Waktu latihan maksimal 60 menit per percobaan; latihan berjalan menggantikan Continue; milestone setelah 100 tiap 100 hari; statistik memakai 7 hari terakhir; chip zona waktu tanpa lokasi. Log Production bersih beberapa menit setelah deploy; user menandai selesai.
- Decision: 9.5 selesai — Materi, Records, dan Tips & Tricks baru; PR #58, perbaikan `/tips` yang gagal di server PR #59. Fastest dan bintang per level hanya skor ≥ 80; Review today setelah semua level lulus; Tips 24 per klik. Mulai 9.6, semua halaman dibuka lewat `next start` dengan Supabase tiruan sebelum PR. User menandai selesai (2026-12-29).
- Decision: 9.6 selesai — History baru, PR #60. Garis grafik dan lingkaran hijau mulai 80 (bukan 90 seperti mockup); semua percobaan tampil, 20 per klik; hari dan jam memakai waktu file diterima; New record di History dan Results hanya untuk nilai ≥ 80 dan harus mengalahkan semua percobaan sebelumnya. User mengecek Production dan menandai selesai (2026-12-29).
- Decision: Settings mendapat pilihan bahasa English / Indonesia untuk teks aplikasi dan isi belajar. Teks aplikasi = tiket 9, dikerjakan setelah 9.7 dan sebelum 9.8; terjemahan isi belajar (sampai sekitar 70.000 kata, termasuk rumus dan data contoh) = epic sendiri, diperiksa user per level. Aturan bahasa R7 dan SPEC disesuaikan di tiket 9 (user, 2026-12-29).
- Decision: 9.7 selesai — Settings baru (tanpa alamat email) dan satu dialog konfirmasi Logout untuk sidebar, drawer, menu avatar, dan Settings, PR #61. Teks dialog sesuai mockup, tidak menyebut latihan yang sedang berjalan; keterangan kecil berbahasa Indonesia sampai pilihan bahasa ada. User mengecek Production dan menandai selesai (2026-12-29).
- Decision: pilihan bahasa (9.9): awalnya Indonesia; pilihan Indonesia menerjemahkan semua kata termasuk menu, tombol, dan istilah (Beranda, Latihan, Tes, Hari beruntun, Jeda, Petunjuk); pilihan English ikut menerjemahkan nama (Final Exam, Graduated, Lessons). Isi belajar, alasan jawaban salah, dan isi file Excel tetap Indonesia sampai epic isi belajar (user, 2026-12-29).
- Decision: 9.9 selesai — pilihan bahasa Indonesia / English di Settings untuk semua teks aplikasi, PR #62. Teks ada di `src/messages/id.ts` dan `en.ts`, pilihan per perangkat (cookie `lang`), awalnya Indonesia. Belum ikut berganti: isi belajar dan alasan jawaban salah, isi file Excel dan kotak pesan macro (masih menyebut "Start" dan "History"), halaman 404 bawaan. Production dicek user, log bersih (user, 2026-12-29).
- Decision: 9.8 selesai — pemeriksaan HP 360 px dua bahasa, pesan laptop menggantikan tombol Mulai di HP, panel Level bisa digeser untuk menutup, keterangan di baris Materi, halaman 404 dua bahasa, dan perapian dokumen dari 7.6; PR #63. Production dicek user di desktop dan HP, tanpa error runtime. Subjudul "Side track" ikut epic 8. Epic 9 selesai (user, 2026-12-29).
