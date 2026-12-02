---
title: 'Halaman Materi lengkap di sidebar'
type: 'feature'
ticket: '8'
created: '2026-12-02'
status: built
route: 'full'
route_source: 'auto'
review: ''
review_source: ''
lenses_ran: []
review_loop_iteration: 0
context: ['{project-root}/_bmad-output/specs/spec-excel-practice/content-generation.md', '{project-root}/_bmad-output/planning-artifacts/ux-designs/ux-excel-practice-2026-10-22/EXPERIENCE.md']
---

## Intent

**Problem:** Kartu Materi Practice (5.7) hanya 2–4 kartu ringkas. Itu pengingat, bukan pelajaran, jadi pemula belum benar-benar belajar sebelum latihan (user, 2026-12-02).

**Approach:**
- Tambah menu **Materi** di sidebar, di antara Level Map dan Settings.
- Struktur halaman:
  - `/materi` menampilkan daftar Level 1–4 beserta topiknya.
  - `/materi/[level]/[topik]` menampilkan satu topik.
- Setiap topik dijelaskan dari awal, berisi:
  - pengertian dan kapan dipakai;
  - susunan rumus, argumen per argumen;
  - 2–3 contoh, masing-masing berupa tabel data kecil, rumus, dan hasilnya;
  - kesalahan yang sering terjadi;
  - pintasan keyboard yang relevan.
- Semua topik **boleh dibaca kapan saja**, tidak ikut kunci level (user).
- Kartu Materi Practice tetap ada, ditambah tautan "Baca materi lengkap" ke topik yang sesuai.

## Boundaries & Constraints

**Always:**
- Isi pelajaran ditaruh di `src/content/levels/0N-*/lessons.ts`.
- Tipe `Lesson` ditambahkan di `level-module.ts` sebagai field opsional `lessons` di `LevelModule` (AD-1, AD-2, AD-10).
- `defineLevelModule` memvalidasi pelajaran dengan aturan berikut:
  - id topik unik;
  - setiap `MateriCard.lessonId` menunjuk ke topik yang ada;
  - setiap topik punya minimal 2 contoh;
  - tanpa fungsi M365 (`addM365Issue`).
- Teks mengikuti R7:
  - Bahasa Indonesia santai, nama Excel dalam bahasa Inggris, contoh dari domain manufaktur.
  - Istilah Excel ditulis dengan markup backtick, ditampilkan sebagai `<code lang="en">` lewat `RichText`.
  - Pintasan ditulis `[[Ctrl+T]]`.
- Contoh di pelajaran memakai data dan nama kolom yang berbeda dari skenario soal, supaya tidak membocorkan kunci.
- Halaman bersifat statis (server component). Tidak ada fetch DB.
- Tampilan mengikuti DESIGN.md. Di HP, tabel contoh bisa digulir ke samping di dalam kartunya.

**Never:**
- Kolom atau tabel DB baru, migrasi, tracking "sudah dibaca", atau poin.
- Gating level pada halaman Materi.
- Mengubah soal, kunci, atau `contentVersion` item. Pelajaran tidak masuk snapshot.

## Topik (draf, 19 topik)

**Level 1 Fondasi**
1. Rumus dan alamat sel (`=`, A1, operator + − * /, urutan hitung)
2. Referensi relatif, absolut, dan campuran (`$`, [[F4]])
3. Isi cepat (fill handle, [[Ctrl+D]], [[Ctrl+Enter]])
4. `SUM`, `AVERAGE`, `COUNTA`, `MAX`, `MIN`, AutoSum [[Alt+=]], dan porsi persen
5. Excel Table ([[Ctrl+T]], Total Row, structured reference `Table1[Kolom]`)
6. `SORT`, `SORTBY`, `FILTER`, dan spill

**Level 2 Logika**

7. Operator perbandingan (`=`, `<>`, `>`, `>=`) dan hasil TRUE/FALSE
8. `IF`: syarat, hasil benar, hasil salah (termasuk hasil hitungan dan teks kosong `""`)
9. `IFS` dan `IF` bertingkat
10. `AND` dan `OR` di dalam `IF`
11. `COUNTIF` dengan kriteria teks dan `">"&sel`

**Level 3 Hitung bersyarat**

12. `COUNTIFS`: banyak syarat berpasangan
13. `SUMIF` dan `SUMIFS` (kolom yang dijumlah ditulis paling depan)
14. `AVERAGEIF` dan `AVERAGEIFS` (serta `#DIV/0!`)
15. `MAXIFS` dan `MINIFS`
16. Kriteria dari sel: operator dalam kutip lalu `&`, dan mengunci rentang

**Level 4 Cari data**

17. `VLOOKUP` (nomor kolom, `FALSE`, `#N/A`)
18. `XLOOKUP` (lookup/return array, `if_not_found`, cari ke kiri)
19. `MATCH` dan `INDEX`+`MATCH`

## Rencana kerja

1. Kontrak:
   - Tambah tipe `Lesson` di `level-module.ts`, dengan field `id`, `title`, `summary`, `sections`, `syntax`, `examples`, `mistakes` dan `shortcuts`.
   - Setiap `examples[]` berisi `table`, `formula`, `result` dan `note`.
   - Tambah `lessonId?` di `MateriCard`, lalu validasinya.
2. Konten: `lessons.ts` untuk 4 level, diisi 19 topik di atas. Draf teks dikirim ke user untuk disetujui sebelum dibangun.
3. UI:
   - Item sidebar "Materi" di `sidebar-content.tsx`, juga di mobile drawer.
   - Halaman `src/app/(app)/materi/page.tsx` dan `[level]/[topik]/page.tsx`.
   - Komponen `LessonView`, dengan tabel contoh, blok rumus, hasil, dan navigasi "Sebelumnya/Berikutnya".
   - Tautan "Baca materi lengkap" di `MateriSheet` dan Level Detail Panel.
4. Tes:
   - lint konten pelajaran;
   - DOM halaman Materi dan sidebar;
   - tautan kartu ke topik;
   - halaman topik yang tidak ada mengembalikan 404.
5. Review oleh dua reviewer, patch, PR. Setelah itu user mengecek di Production.

Teks UI baru (perlu disetujui): menu "Materi", judul halaman "Materi", tautan "Baca materi lengkap", serta "Sebelumnya" / "Berikutnya".

## Review Triage Log
- Review gabungan (2026-12-02): 1 blocker (contoh `$A2*B$1` merujuk header teks → header angka + tes), 3 should-fix (lang tabel, aria-labelledby, satu pembentuk URL `lessonPath`), 3 nit (komentar dynamicParams, nav tanpa span kosong, lang "Baris") — semua diterapkan. User menyetujui 20 topik termasuk IFERROR dan tautan kartu lintas level.
