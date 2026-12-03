---
title: 'Uji end-to-end di Production'
type: 'chore'
ticket: '7'
created: '2026-11-27'
status: done
route: 'oneshot'
route_source: 'user'
review: 'none'
review_source: 'auto'
lenses_ran: []
review_loop_iteration: 0
---

## Intent

Prove epic 4 "Done when" 1–6 in Production with log/SQL evidence now that Level 1 has P1..P5 + Test (epic 5: 5.1, 5.2, 5.7). No code change; hitl run by the user, evidence by the agent (Vercel runtime logs, prod SQL `njkftlwsfpggrciyrwim`).

## Checklist (user runs, agent collects evidence)

| # | Done when | Langkah user di Production | Bukti agent |
|---|---|---|---|
| A | 1 Dashboard + Level Map | Buka Dashboard dan /levels (desktop + HP); cek Level Path, Streak Hero, rail, intro 3D; Settings → Reduce motion → frame statis | log tanpa error |
| B | 2 Gerbang Test | Selesaikan P1..P5 L1 (boleh skor berapa saja) → Test L01 terbuka | SQL: 5 practice graded + Test dapat di-start |
| C | 2 Test gagal diulang | Kerjakan Test L01 dengan skor < 80 → "Practice again"/ulang Test langsung tersedia | SQL: attempt Test graded < 80, attempt baru boleh dibuat |
| D | 2 Lulus Test | Test L01 skor ≥ 80 → Level 2 terbuka (Level 2 tampil "The Test for this level isn't ready yet." / belum ada konten) dan sidebar "1 of 9 levels passed" | SQL: Test ≥ 80; UI |
| E | 2 Akhir V1 | Tidak bisa diuji di Production sampai L04-T ada (5.5); dibuktikan tes fixture `level-progress` (lihat Notes) | tes CI |
| F | 3 Streak + freeze | Dashboard: hari ini belum aman + sisa waktu; besoknya pakai Use freeze bila belum mengerjakan | SQL `freezes`, `streak_days()` |
| G | 4 Rekor + Practice again | Ulang satu Practice lebih cepat → "New record"; pips/gerbang/status level tidak berubah | SQL durasi; UI |
| H | 5 HP | Di HP: angka streak muncul cepat (≤0,5 s), Use freeze jalan, Start menampilkan pesan HP tanpa membuat attempt | SQL: tidak ada attempt baru dari HP |
| I | 6 Production | Semua di atas | — |

## Notes

- Done when 2 "akhir V1" (Level 4) tetap dibuktikan lewat tes fixture sampai 5.5 (Decision epic 4, 2026-11-19); dicentang ulang di Production setelah 5.5.
- Vercel Hobby menyimpan log 1 jam: user melapor per kelompok langkah (A–C, D–E, F–H).

## Production Evidence

- Kelompok 1 (A–C), 2026-11-27, user: semua sesuai. Prod SQL: L01-P1 (100, 2026-11-19), L01-P2 100 (01:06Z), L01-P3 0 (01:09Z), L01-P4 0 (01:12Z), L01-P5 0 (01:13Z) graded → L01-T dimulai dan graded 15 (01:14Z, < 80); ulang Test tersedia (user). Log Vercel 55 menit terakhir: tanpa error (jendela run sudah di luar retensi 1 jam).
- Kelompok 2 (D), 2026-11-27, user: sesuai — Level 2 terbuka, sidebar "1 of 9 levels passed". Prod SQL: L01-T graded 100 (06:49Z), setelah percobaan 15 (Test gagal bisa diulang). Log Vercel 55 menit: 3 info, tanpa warning/error.
- Kelompok 3 G–H, 2026-11-27, user: sesuai. Prod SQL: L01-P3 ulang graded 100 dalam 68 s (06:54Z) vs 171 s sebelumnya → New record; tidak ada attempt baru open/abandoned dari HP setelah 06:54Z (Start di HP tidak membuat attempt). Log Vercel 55 menit: 9 info, tanpa warning/error. F (Use freeze) menunggu hari tanpa latihan.

- Kelompok 4 E–F, 2026-12-03: E (akhir V1) dicek user di Production setelah Test L04 graded 100 (5.5, 2026-12-02). F: Prod SQL `freezes` local_date 2026-12-03 (00:58Z); freeze tidak mengunci latihan (jatah 2/minggu). Log Vercel 55 menit: 1 info, tanpa warning/error. I: semua langkah A–H lulus di Production.

## Review Triage Log
