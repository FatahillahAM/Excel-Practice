---
title: "Pemeriksaan HP, Production, dan sapu bersih"
ticket: 8
status: built
---

## Rencana 9.8 (2026-12-29)

Tiket terakhir epic 9. Tanpa migrasi, tanpa dependensi baru.

### Keputusan user (2026-12-29)

- Empat hal kecil ikut dikerjakan: pesan HP langsung tampil, baris Materi di panel, geser untuk menutup, halaman 404 dua bahasa.
- Epic berikutnya: co-authoring (epic 8). Terjemahan isi belajar dicatat sesudahnya.

- Rencana dan teks barunya disetujui user sebelum build (2026-12-29).

### A. Hal kecil

1. **Pesan HP langsung tampil** (`start-control.tsx`; Beranda, panel Level, kartu Ujian Akhir). Di HP (`PHONE_QUERY`, lewat CSS) tombol Mulai diganti kalimat yang sudah ada, "Latihan dikerjakan di Excel laptop, ya. …", tanpa perlu ditekan. Tombol "Ulangi latihan" / "Ulangi Tes" tidak tampil di HP; panel level yang sudah lulus menampilkan pesannya satu kali di bawah. Saat ada percobaan berjalan, HP menampilkan alasan dan tautan "Ke percobaan itu", bukan pesan ini. Desktop tidak berubah.
2. **Baris Materi di panel** (`materi-sheet.tsx`, `prominent`). Barisnya sudah ada di atas tombol Mulai; ditambah keterangan kecil dan panah seperti mockup. Hanya tampil di level aktif yang latihannya belum selesai, jadi tidak terlihat di akun user (semua level sudah lulus); diperiksa lewat tes dan screenshot data contoh.
3. **Geser untuk menutup** (`level-map-client.tsx`). Hanya panel bawah di HP. Digeser dari gagang atau kepala panel; isi panel tetap bisa di-scroll. Menutup kalau digeser cukup jauh atau cukup cepat, selain itu kembali ke tempatnya. Tombol tutup, ketukan di luar, dan Esc tetap ada. Kurangi gerakan: panel mengikuti jari, tanpa animasi kembali.
4. **Halaman 404** (`not-found.tsx`). Di dalam aplikasi tampil dengan menu dan header; alamat lain memakai halaman sederhana. Bahasa mengikuti pilihan perangkat.

Subjudul "Side track" tidak dikerjakan: panel itu diganti isinya di epic 8.

### B. Pemeriksaan HP

- Semua halaman di lebar 360 px, dua bahasa, dengan Kurangi gerakan nyala dan mati: tidak melebar, tidak ada teks terpotong, target sentuh cukup besar, tanpa animasi saat Kurangi gerakan nyala, tanpa error konsol. Yang rusak diperbaiki di sini.
- User mengecek di HP sendiri dan di desktop, di Production, dengan daftar per butir "Done when" epic 9.

### C. Dokumen

- SPEC: CAP-13 dan CAP-14, bagian Constraints dan Assumptions yang masih menyebut skenario dibuat AI saat runtime diganti cara yang dipakai (bank skenario + generator, tanpa Claude API); label *Under Construction* di CAP-1 dan pertanyaan terbuka Pivot disesuaikan dengan yang sudah jadi.
- `content-generation.md`: tabel "Kapan skenario dibuat" dan kalimat API key.
- `deferred-work.md`: empat catatan yang masih "moved" diberi status akhir beserta bukti. Yang belum bisa ditutup tetap terbuka.
- Epic 3, 4, dan 5: semua tiketnya sudah `done`, epic-nya ditandai `done`. Epic 9 ditandai `done` setelah user mengecek Production.
- Daftar epic: terjemahan isi belajar ditambahkan sebagai epic 10, sesudah epic 8 (amplop saja, tiketnya dibuat saat inception).
- DESIGN.md dan EXPERIENCE.md untuk bagian A.

### Teks baru

| Tempat | Indonesia | English |
|---|---|---|
| Baris Materi di panel, keterangan | Bacaan singkat sebelum mulai. Tidak dinilai. | A short read before you start. Not graded. |
| 404, judul | Halaman tidak ditemukan | Page not found |
| 404, penjelasan | Alamatnya salah, atau halamannya sudah tidak ada. | The address is wrong, or the page is no longer there. |
| 404, tombol | Ke Beranda | Go to Dashboard |

### Verifikasi

- Tes: pesan HP dan tombol yang hilang (juga saat ada percobaan berjalan), geser jauh / pendek / cepat, isi panel tetap bisa di-scroll, 404 dalam dua bahasa.
- tsc, lint, vitest; `next build` + `next start` dengan Supabase tiruan; screenshot dilihat sebelum PR.
- Setelah merge: cek Production bersama user, lalu log Production.

## Hasil build (2026-12-29)

- Bagian A selesai sesuai rencana. Kartu Ujian Akhir di Beranda tidak mengulang pesan HP, karena kartu Lanjut belajar di halaman yang sama sudah menampilkannya.
- Pemeriksaan 360 px dengan data contoh: 24 halaman/keadaan, dua bahasa, gerakan normal dan dikurangi, ditambah panel Level. Tidak ada halaman melebar, teks terpotong, error konsol, atau animasi saat Kurangi gerakan nyala. Lima tautan pendek ("Kembali ke …", "Lewati pembuka") diberi area sentuh 44 px.
- Geser panel dicoba dengan sentuhan sungguhan di Chromium: jauh, cepat, kembali, dan saat gerakan dikurangi.
- Dokumen (bagian C) selesai. Satu catatan `deferred-work` tetap terbuka: penghapusan file `attempt-files`.
- Belum: pengecekan user di Production (desktop dan HP) dan status `done` untuk epic 9.
