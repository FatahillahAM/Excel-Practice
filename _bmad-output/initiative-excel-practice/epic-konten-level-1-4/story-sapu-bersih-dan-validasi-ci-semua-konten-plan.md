---
title: 'Sapu bersih dan validasi CI semua konten'
type: 'chore'
ticket: '6'
created: '2026-12-02'
status: built
route: 'oneshot'
route_source: 'auto'
review: 'quick'
review_source: 'auto'
lenses_ran: []
review_loop_iteration: 0
---

## Intent

Tutup epic 5 dengan dua hal:
1. Disposisi semua entri `deferred-work.md` yang dipindah ke epic 5.
2. Satu tes CI berparameter atas semua item Level 1–4: 20 Practice + 4 Test = 24 item.

## Boundaries

- Tanpa teks UI baru, tanpa migrasi, tanpa perubahan soal, kunci, atau `contentVersion`.
- Tes tidak boleh di-skip atau dilemahkan.

## Disposisi deferred-work (epic 5)

| Entri | Disposisi |
|---|---|
| Operator intersection di `normalizeFormula` | done — 5.4 |
| `_xludf.` → `unknown_function` | done — 5.3 |
| `t="str"` dengan `<v>` kosong | done — 5.3 (dihitung "" Excel; benar bila kunci "") |
| Istilah Excel sebagai `<code lang="en">` | done — 5.5 (RichText) |
| Tip dobel di Results | done — 5.5 (dedupe) |
| Jenis item (Test/Practice) dari registry live | sudah ada: `itemView` jatuh ke `itemFromId` (akhiran `-T`), dengan tes |
| Test "unavailable" tanpa penjelasan | done — Level 1–4 punya Test (5.1–5.5); Level 5–9 di luar V1 |
| Hitungan "levels passed of 9" di sidebar | done / dicek di Production 4.7 (D) |
| Gating Start di HP (cek kelas CSS saja) | tetap accepted |

## Tes CI berparameter (`src/content/levels/all-items.test.ts`)

Untuk setiap item di registry, dengan setiap skenario dan 2 seed:
- Total poin = 100.
- Tanpa fungsi khusus M365 di semua teks, termasuk Tip, hint, Materi, dan pelajaran.
- Dua seed berbeda menghasilkan data yang berbeda.
- Kunci jawaban dihitung ulang dari data ter-generate dan hasilnya cocok, memakai outcome/aturan yang sudah ada per level bila tersedia.
- Item Test tidak punya Materi.
- Setiap Practice punya 2–4 kartu, dan semua tautan kartu bisa di-resolve.

## Verify

- Tes CI hijau untuk ke-24 item.
- Tidak ada entri epic 5 yang masih terbuka di `deferred-work.md`.

## Review Triage Log
- Self-review (quick): tes baru 24 item × skenario × 2 seed tanpa skip; kunci L02–L04 dicek lewat helper outcome yang ada, L01 lewat fixture emas (tidak dihitung ulang penuh — diterima, menghindari duplikasi generator). Koreksi tabel disposisi: `_xludf.`/`t="str"` selesai di 5.3; fallback jenis item sudah ada.
