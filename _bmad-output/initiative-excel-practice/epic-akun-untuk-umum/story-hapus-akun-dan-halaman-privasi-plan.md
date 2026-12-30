---
title: "Hapus akun dan halaman Privasi"
ticket: 2
status: built
---

# Hapus akun dan halaman Privasi (11.2)

Rencana dan teks disetujui user 2026-12-30 ("Setuju, build 11.2"). Teks Inggris dan tautan "Kembali" disetujui sesudah melihat tangkapan layar ("Setuju, buka PR 11.2").

## Keputusan user (2026-12-30)

- Akun pemilik dilindungi: tombol tidak tampil, server juga menolak.
- Kontak di halaman Privasi: Gmail khusus aplikasi, dari env `CONTACT_EMAIL` (diisi user di Vercel; kosong = bagian kontak tidak tampil).

## Yang dibangun

1. **Hapus akun** di kartu Akun (Pengaturan), di bawah Keluar. Dialog meminta mengetik HAPUS (Inggris: DELETE).
   - `POST /api/account/delete` memakai id dari sesi yang dicek ke server Auth, tidak pernah dari form; service client dipakai sesudah pemeriksaan itu. Urutan: file di `attempt-files` milik percobaan akun itu, lalu `auth.admin.deleteUser`, lalu file disapu sekali lagi untuk kiriman yang sedang dinilai.
   - Baris profiles, attempts, hint_reveals, dan freezes ikut terhapus lewat foreign key cascade (dicek di Production 2026-12-30). Tanpa migrasi.
   - Gagal menghapus file = akun tidak dihapus, user bisa mencoba lagi.
2. **Halaman Privasi** `/privacy`, bisa dibuka tanpa login; tautan di Login dan Pengaturan.
3. **Cara masuk yang benar** di Pengaturan dan dialog Keluar: sekarang selalu "Akun Google"; akun email harus tampil "Akun email".
4. Ikut serta: password tidak pernah masuk ke alamat URL saat form dikirim sebelum hidrasi (commit sesudah PR 65).

## Teks

| Tempat | Teks |
|---|---|
| Baris Pengaturan | Hapus akun · "Progres, riwayat, dan file latihanmu ikut terhapus." · tombol **Hapus akun** |
| Dialog, judul | Hapus akun ini? |
| Dialog, isi | "Semua progres, hari beruntun, rekor, riwayat, dan file latihan akan dihapus permanen. Ini tidak bisa dibatalkan." |
| Dialog, isian | "Ketik HAPUS untuk melanjutkan" · **Batal** · **Hapus permanen** · "Menghapus…" |
| Gagal | "Akun belum terhapus. Coba lagi, ya." |
| Login sesudahnya | "Akunmu sudah dihapus." |
| Tautan | Privasi |
| Cara masuk | Akun Google · Akun email |

Halaman Privasi:

- **Privasi** — "Berlaku sejak 30 Desember 2026."
- **Data yang disimpan** — Nama dan email. Password, dalam bentuk teracak yang tidak bisa kami baca (hanya akun email). Zona waktu. Jawaban, nilai, waktu, dan hint tiap percobaan, serta file Excel yang kamu kirim.
- **Untuk apa** — "Hanya untuk masuk ke akunmu, menilai latihan, dan menampilkan progresmu. Tidak ada iklan, tidak ada pelacak, dan datamu tidak dijual."
- **Siapa yang bisa melihat** — "Pengguna lain tidak bisa melihat datamu. Pengelola aplikasi bisa mengakses database untuk memperbaiki masalah."
- **Layanan yang dipakai** — Supabase (akun, database, dan file), Vercel (server web), Google (masuk dengan Google dan pengiriman email kode), Cloudflare (pemeriksaan anti-bot di halaman login).
- **Cookie** — "Dipakai supaya kamu tetap masuk dan untuk menyimpan pilihan tema dan bahasa."
- **Menghapus data** — "Buka Pengaturan › Hapus akun. Akun dan semua datanya langsung dihapus permanen."
- **Kontak** — "Ada pertanyaan soal data? Tulis ke (email)."

## Verifikasi

- Tes: hanya id dari sesi yang dihapus, file milik akun itu saja, akun pemilik ditolak, kegagalan di tiap langkah.
- Semua alur dibuka lewat `next start` di 360 px dan desktop, dua bahasa; teks Inggris disetujui user dari tangkapan layar.
- Penghapusan akun sungguhan diuji dengan akun uji di 11.3.
