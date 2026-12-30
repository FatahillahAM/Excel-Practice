---
title: "Akses untuk beberapa akun pilihan"
status: built
---

## Rencana dan hasil (2026-12-30)

Diminta user supaya orang lain bisa mencoba aplikasi dengan akun Google mereka sendiri. Tanpa migrasi dan tanpa dependensi baru.

- `ALLOWED_EMAIL` menerima beberapa alamat dipisah koma; alamat pertama milik user. Baris yang sama ada di `private.auth_allowlist`. Pendaftaran umum tetap tertutup dan tidak ada email di repo.
- Nama dan inisial di sapaan, menu akun, dialog Keluar, dan Pengaturan mengikuti nama akun Google (paling panjang 40 huruf; tanpa nama: bagian email sebelum @). Akun user tetap "El Zavier" / "EZ".
- Data per akun sudah terpisah sejak awal lewat RLS; tidak ada yang diubah.
- Langkah menambah dan mencabut akses: `supabase/README.md`, "Letting someone else in".
- Dicek lewat `next start` di 360 px dan 1280 px: nama biasa, nama sangat panjang, dan akun user; tidak ada halaman melebar atau error konsol.
- Belum: mengisi alamat di Supabase, Vercel, dan Google Cloud; login orang pertama di Production.
