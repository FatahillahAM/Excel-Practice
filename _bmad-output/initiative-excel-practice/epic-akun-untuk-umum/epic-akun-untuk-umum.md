---
type: epic
title: "Akun untuk umum"
parent: initiative-excel-practice
covers: [CAP-17]
after: []
status: done
assignee: ""
risk: high
---

# Akun untuk umum

## Description

Siapa pun bisa mendaftar dengan email dan password atau dengan akun Google, lalu masuk dengan cara yang sama. Tiap akun punya progres, streak, rekor, dan riwayat sendiri.

## Outcome

Orang lain bisa memakai aplikasi tanpa bantuan El Zavier, dan datanya tidak bercampur.

## Requirements

Semua memetakan ke CAP-17.

- R1: daftar dengan nama, email, dan password (minimal 8 karakter); akun aktif setelah kode 6 angka dari email dimasukkan.
- R2: daftar atau masuk dengan akun Google; email yang sama menjadi satu akun.
- R3: lupa password: kode 6 angka ke email, lalu password baru.
- R4: progres, streak, rekor, riwayat, dan file tiap akun hanya terlihat oleh pemiliknya.
- R5: formulir dilindungi CAPTCHA, dan percobaan baru dibatasi per akun per hari.
- R6: pesan tidak membocorkan apakah sebuah email sudah terdaftar.
- R7: user bisa menghapus akunnya sendiri, dan ada halaman Privasi yang menjelaskan data yang disimpan.
- R8: semua teks dua bahasa dan nyaman di 360 px.

## Done when

1. Orang baru mendaftar lewat email di Production, memverifikasi kode, dan mulai dari Level 1 dengan streak 0.
2. Orang baru mendaftar lewat Google di Production; akun El Zavier tetap masuk dengan data yang sama.
3. Lupa password berhasil di Production.
4. Dua akun di Production tidak saling melihat data.
5. Akun uji bisa dihapus dari Pengaturan.

## Boundaries

Bukan: papan peringkat, berbagi progres, peran admin, pembayaran, login media sosial lain.

## Notes

- Decision: pendaftaran terbuka untuk umum; email dikirim lewat Gmail khusus aplikasi (custom SMTP Supabase, app password diisi user sendiri di Supabase, tidak di repo dan tidak di chat) (user, 2026-12-30). Mengubah non-goal "satu pengguna" di spec.
- Assumption: verifikasi memakai kode 6 angka, bukan tautan, supaya email boleh dibuka di perangkat lain dan pemindai tautan tidak menghabiskan kodenya.
- Assumption: CAPTCHA memakai Cloudflare Turnstile (gratis, biasanya tanpa teka-teki); batas percobaan baru 40 per akun per hari.
- Urutan buka: kode masuk Production dulu; pendaftaran baru terbuka saat hook Before User Created dimatikan di Supabase.
- Decision: 11.1 selesai — login Google user berhasil di Production, pendaftaran tetap tertutup, data tetap 87 percobaan, log bersih (user, 2026-12-30). Email dan Turnstile sungguhan diuji di 11.3.
- Decision: 11.2 selesai — halaman Privasi dan kartu Akun sesuai di Production, akun pemilik tanpa tombol hapus, log bersih (user, 2026-12-30). Hapus akun sungguhan diuji di 11.3.
- Decision: 11.3 dan epic 11 selesai — pendaftaran terbuka untuk umum sejak 2027-01-01; kelima Done when terbukti di Production, data El Zavier tetap 87 percobaan dan 168 file (user, 2027-01-01).
