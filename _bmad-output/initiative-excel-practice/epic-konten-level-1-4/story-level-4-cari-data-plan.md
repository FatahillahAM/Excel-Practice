---
title: 'Level 4 Cari data, akhir V1, istilah Excel dan aturan Tip dobel'
type: 'feature'
ticket: '5'
created: '2026-11-20'
status: 'built'
route: 'full'
route_source: 'auto'
review: ''
review_source: ''
lenses_ran: []
review_loop_iteration: 0
context: ['{project-root}/_bmad-output/specs/spec-excel-practice/content-generation.md', '{project-root}/_bmad-output/specs/spec-excel-practice/level-curriculum.md']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Level 4 (Cari data) belum ada sehingga V1 tidak punya akhir; istilah Excel di alasan dan Tip tampil sebagai teks Indonesia biasa (tanpa `<code lang="en">`); dan dua soal dengan id Tip sama tampil sebagai dua Tips Card di Results.

**Approach:** Modul `04-cari-data` (VLOOKUP, XLOOKUP, INDEX-MATCH; 5 latihan + Test, ≥10 skenario); lulus L04-T menampilkan akhir V1 ("Level 4 complete! Level 5 is coming soon"); kontrak konten mendapat markup istilah Excel (backtick, mis. `SUMIFS`) yang dirender `<code lang="en">` dengan backfill L01–L04 dan lint; Results menampilkan satu Tips Card per id Tip.

## Boundaries & Constraints

**Always:**
- R1–R8; jatah hint Level 4 = 0 (tanpa tombol hint aktif, Tip tetap); Test 6–8 soal, tanpa batas waktu, lulus ≥80.
- Fixture Excel hanya L04-T dan satu latihan (P2 XLOOKUP); lainnya buatan kode dengan nilai cache.
- Markup dirender aman (tanpa HTML mentah dari konten); lint gagal bila nama fungsi/ref Excel di teks konten tidak dibungkus.
- Tip dobel: satu kartu per id Tip, urutan kemunculan pertama, menyebut semua soal terkait.

**Never:**
- Level 5+ terbuka atau konten Level 5; mengubah gerbang; fungsi M365 (XLOOKUP/XMATCH boleh); migrasi DB.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| XLOOKUP benar | lookup kode part ke tabel master | nilai cocok kunci | — |
| VLOOKUP approximate keliru | tanpa `FALSE` di data tak urut | `wrong_value` | — |
| Kunci tidak ada | soal `if_not_found` | kunci "Tidak ada" sesuai instruksi | — |
| INDEX-MATCH | soal menerima INDEX+MATCH atau XLOOKUP | sesuai daftar any-of soal | — |
| Lulus L04-T | skor ≥80 | "Level 4 complete! Level 5 is coming soon"; tidak ada level baru terbuka; sidebar "4 of 9" | — |
| Istilah Excel | Tip berisi `SUMIFS` dibungkus | dirender `<code lang="en">SUMIFS</code>` | lint menolak yang tak dibungkus |
| Alasan | `missing_function` XLOOKUP | nama fungsi dalam `<code lang="en">` | — |
| Tip dobel | soal 2 & 4 memakai Tip id sama | satu Tips Card | — |
| Konten lama | Result tersimpan sebelum markup | teks tetap terbaca (markup opsional) | — |

</frozen-after-approval>

## Code Map

Depends on 5.4 (and transitively 5.1–5.3; backfill touches all modules). Code Map may shift once 5.4 lands.

- `src/content/levels/0{1,2,3}-*/` -- modules to backfill markup; latest module pattern.
- `src/core/content/level-module.ts` -- content text contract (instructions, hints, Tips).
- `src/core/grading/reasons.ts` -- `REASON_TEMPLATES`, `reasonText`.
- `src/components/results/tips-card.tsx`, `results-details.tsx`, `results-view.tsx` -- Tip rendering, card list.
- `src/components/results/outcome.ts` -- passed-Test outcome copy (V1 end).
- `src/core/progress/level-progress.ts` -- last v1 level / next phase.

## Tasks & Acceptance

**Execution:**
- [ ] `src/core/content/rich-text.ts` (+test) -- parse backtick-delimited Excel terms into segments `{ text, en }`; lint helper for unwrapped function names/refs.
- [ ] `src/components/**/rich-text.tsx` + `tips-card.tsx`, reason rendering -- render `<code lang="en">` segments.
- [ ] `src/core/grading/reasons.ts` -- wrap function/ref placeholders.
- [ ] `src/content/levels/01..03/*` -- backfill markup; `contentVersion` bump only if Instructions sheet text changes.
- [ ] `src/content/levels/04-cari-data/` -- scenarios (≥10), practice-1..5 (P1 VLOOKUP exact, P2 XLOOKUP, P3 XLOOKUP not-found/multi-column, P4 INDEX-MATCH, P5 mixed), test, index, registry.
- [ ] `04-cari-data/__fixtures__/`, `golden.test.ts` -- Excel P2 + T; code others.
- [ ] `src/components/results/results-details.tsx` (+DOM test) -- dedupe Tips by id.
- [ ] `src/components/results/outcome.ts`, level panel (+tests) -- V1-end copy after L04 pass.
- [ ] `src/content/levels/index.test.ts` -- content lint over all modules.

**Acceptance Criteria:**
- Given all L01–L04 content, when the lint test runs, then no Excel term is unwrapped.
- Given a user who passed L01–L04, when /levels renders, then L05+ stay Under Construction and V1-end message shows.

## Implementation Notes

## Plan Change Log

- 2026-12-01 (implementation): Reasons keep their stored text unchanged (no backticks in `REASON_TEMPLATES`); Results renders the cell, function and error terms of any reason as `<code lang="en">` with `reasonSegments`. Why: wrapping the templates would change every stored and golden `reasonText` (L01–L03 golden reasons must stay as they are) and old Results would differ from new ones.
- 2026-12-01: Markup is backticks in hints, Tip titles and bodies (Materi already had it); prompts are not marked, because they are written into the Instructions sheet. contentVersion bumped for L01 (6), L02 (2), L03 (3) since their hint and Tip text changed.
- 2026-12-01: Test L04 has 6 questions (the instruction-line cap, `MAX_QUESTIONS`), not 6–8. Hint quota 0, so each L04 question carries one hint (the snapshot contract needs ≥1) instead of three.
- 2026-12-01: V1-end copy reuses the approved Level Callout line "Level 4 complete — Level 5 is coming soon" (em dash, already in the level panel and Level Path) on Results, instead of the matrix's "Level 4 complete! Level 5 is coming soon".
- 2026-12-01: VLOOKUP is accepted only where the question allows any lookup (P5 Q1–Q2, T Q3) or teaches it (P1, T Q1); look-ups by name (look left) accept XLOOKUP or INDEX only. The approximate-match outcome is checked on code look-ups only: codes share a prefix and three digits, so the simulated binary search order equals Excel's; names (spaces, commas) could collate differently.
- 2026-12-01 (review): `IFERROR` around `XLOOKUP` (P3 Q1–Q3, T Q6) is accepted: valid Excel giving the same values; no check forbids it.
- 2026-12-01 (review): `XLOOKUP` with search_mode 2 (binary search) is accepted; it still has to give the key values.
- 2026-12-01 (review): the `approximate` outcome now also covers MATCH(…,-1) (`approximateIndex` `descending` mode, `APPROXIMATE_MODES`): by code, a descending match misses the key in at least one row, seeds 1–300 × every scenario. Look-ups by name have no approximate outcome, so a rare approximate or descending match by name can still give the right values.
- 2026-12-01 (review): P3 Q3 requires `$H2` exactly (`uses_reference` without `anyDollar`): the mixed reference is the lesson. Seed-7 data and expected scores unchanged; the prefilled files have the same contents.
- 2026-12-01: P3 "multi-column" is one XLOOKUP copied right over K:L with a mixed reference (`$H2`, `C$2:C$9`), not a spilled multi-column return.

## Review Triage Log

- Reviews (content+grading, UI+markup+intent), 2026-12-01: no blocking defects; keys recomputed for 19,800 exams.
- Fixed: MATCH(-1) covered by a descending approximate mode; P3 Q3 requires `$H2` exactly; tests for Tips search, hint markup, `reasonSegments` allowlist, `richSegments` edge cases; V1-end line linked via `aria-describedby`; Tips Card status as a list.
- Accepted (documented): IFERROR around XLOOKUP; XLOOKUP search_mode 2; rare approximate MATCH on name lookups.
- Done (hitl): prefilled fixtures re-saved by the user in Excel 2021 (calcChain present); golden P2 100/75, T 100/85/80. User approved all 5.5 copy (2026-12-01).

## Design Notes

- [ASSUMPTION] Markup syntax = backticks in content strings (no HTML in content); rendered as `<code lang="en">`.
- [ASSUMPTION] Hint quota Level 4 = 0: hint UI shows none available; Tips still render.
- [ASSUMPTION] Dedupe rule: one Tips Card per Tip id; the 3.9 Tips collection already dedupes.
- [ASSUMPTION] V1-end copy lives in Results/level panel; no new route.

**User steps (hitl, ~25 min):** `l04-p2-blank.xlsm`, `l04-t-blank.xlsm` with README cell lists.
1. Enable Editing; don't click Finish; `,`→`;` if rejected; Calculation Automatic.
2. **correct** → `*-correct.xlsm`; **typed-values** → `*-typed-values.xlsm`; **wrong-function** (T only, VLOOKUP where XLOOKUP required) → `l04-t-wrong-function.xlsm`.
3. Upload to `src/content/levels/04-cari-data/__fixtures__/`, commit, tell the agent.

## Open Questions

- Lint strictness: flag every uppercase token followed by `(` or A1 pattern? Recommendation: yes, with a small allowlist for Indonesian uppercase words.
- Merge or keep separate the Tip-dedupe change from content? Recommendation: keep in this ticket (small, already scoped) but separate commit.
- Should VLOOKUP be accepted where XLOOKUP is taught? Recommendation: accept any lookup that yields correct values except in the question that explicitly teaches XLOOKUP.

## Verification

**Commands:**
- `npm run lint`, `npx tsc --noEmit`, `npm test`, `npm run build` -- expected: all pass; L04 golden not skipped.

**Manual checks:**
- Results with a lookup reason: function name rendered as code; duplicate Tip shows once.
