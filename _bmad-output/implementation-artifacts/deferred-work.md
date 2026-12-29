# Deferred Work

- source_plan: `/home/user/Excel-Practice/_bmad-output/initiative-excel-practice/epic-fondasi-platform/story-tracer-scaffold-with-supabase-ter-deploy-ke-vercel-productio-plan.md`
  summary: Catat versi seed (next 16.4.2, react 19.3.1, typescript 5.9.3, @supabase/ssr 0.12.7, @supabase/supabase-js 2.118.0, tailwindcss 4.3.3, eslint-config-next 16.4.2, Node 24.x) di Notes epic fondasi lewat bmad-preview-ticketing.
  evidence: Field `unknown` entry 1 meminta versi seed dicatat di Notes epic, tetapi bmad-build tidak boleh menulis file tiket; versinya saat ini hanya ada di Implementation Notes plan.
- source_plan: `/home/user/Excel-Practice/_bmad-output/initiative-excel-practice/epic-fondasi-platform/spike-s1-apakah-template-xlsm-yang-di-patch-tetap-utuh-di-excel-20-plan.md`
  summary: Buktikan bahwa `xl/vbaProject.bin` tetap byte-identik setelah Excel 2021 membuka, menjalankan Finish, dan menyimpan file hasil patch, sebelum cek `IDENTITY_ALTERED` (AD-6) dibangun di S3 atau epic 2.
  evidence: Unverified, high bila benar. S1 hanya menguji membuka tanpa menyimpan. Bila Excel menulis ulang `vbaProject.bin` saat save (misalnya cache kode terkompilasi), setiap kiriman asli akan ditolak. Terjawab dengan membandingkan SHA-256 `vbaProject.bin` file yang disimpan Excel dengan registry (`d8aa9aa6…a9df`).
- source_plan: `/home/user/Excel-Practice/_bmad-output/initiative-excel-practice/epic-fondasi-platform/spike-s2-apakah-rumus-dan-nilai-terbaca-benar-dari-file-simpanan-e-plan.md`
  summary: Ubah sidik jari template di AD-4/AD-6 dari SHA-256 byte `xl/vbaProject.bin` menjadi hash sumber VBA hasil dekompresi per modul, lewat `bmad-architecture`, sebelum S3 dan cek `IDENTITY_ALTERED` dibangun.
  evidence: Terverifikasi, high. Fixture S2 yang disimpan Excel 2021 punya hash `vbaProject.bin` `9618df59…8ec4`, berbeda dari registry `d8aa9aa6…a9df`. Excel membuat ulang `ID=`, `CMG`, `DPB`, `GC` di stream `PROJECT` dan cache kompilasi setiap kali menyimpan, sedangkan sumber VBA semua modul identik. Dengan aturan sekarang, setiap kiriman asli akan ditolak.
- source_plan: `_bmad-output/initiative-excel-practice/epic-fondasi-platform/story-sidik-jari-sumber-vba-ad-4-menggantikan-hash-vbaproject-bin-plan.md`
  summary: AD-4 ignores modules the template does not pin, so code added to ThisWorkbook, a sheet module, or a new module keeps the identity, while exam-bridge.md says changed macro code means identity altered.
  evidence: matchesTemplate compares pinned modules only (tested "extra standard module" case); options are requiring unpinned modules to normalize empty or recording that added code is accepted (spine decision).
  status: done — `matchesTemplate` now requires every module the template does not pin to normalize to empty (`EMPTY_MODULE_SHA256`), as AD-4 says; added code in ThisWorkbook, a sheet or a new module is `IDENTITY_ALTERED`, a new sheet's empty module and S3 still match (story 2.3, 2026-11-03).
- source_plan: `_bmad-output/initiative-excel-practice/epic-fondasi-platform/story-sidik-jari-sumber-vba-ad-4-menggantikan-hash-vbaproject-bin-plan.md`
  summary: AD-4 says registry values are recomputed in CI, but the repo has no CI workflow that runs npm test.
  evidence: no .github/workflows; Vercel only runs next build, so the registry recompute test runs only locally.
- source_plan: `_bmad-output/initiative-excel-practice/epic-fondasi-platform/spike-s3-apakah-tombol-finish-bisa-mengirim-file-ke-https-dari-lap-plan.md`
  summary: POST /api/submissions/macro is public and runs readWorkbook on any body with no bound on inflated size, so a small zip bomb can exhaust the function.
  evidence: read.ts has no uncompressed-size or entry cap (pre-existing since S2); the spine defers the upload size limit to epic 2; bound inflated size and body size before or inside readWorkbook when submit() lands.
  status: done — the macro route refuses bodies over 4 MiB (`MAX_SUBMISSION_BYTES`) with 413 `FILE_TOO_LARGE` before reading (Content-Length) or while streaming; `readWorkbook` caps a package at 1 000 entries and 32 MiB inflated in total, inflating each part as a stream without trusting declared sizes (→ `NOT_EXCEL`) (story 2.3, 2026-11-03). The upload route's limit and its web message stay with entry 5. Upload closed too: `POST /api/submissions/upload` reads through the same `readBoundedBody` (`src/app/api/submissions/http.ts`) and `FILE_TOO_LARGE` message (story 2.5; confirmed in sweep 2.11, 2026-11-09).
- source_plan: `_bmad-output/initiative-excel-practice/epic-fondasi-platform/spike-s3-apakah-tombol-finish-bisa-mengirim-file-ke-https-dari-lap-plan.md`
  summary: Epic 2 modFinish follow-ups — map each AD-6 code to an Indonesian message box (rejection-codes.ts contract), give non-network hints for 413, TLS/certificate and local TEMP failures, and fix the TempCopyPath comment (always .xlsm).
  evidence: S3's modFinish shows the raw code and always blames the connection; any VBA edit needs a template rebuild and laptop run, so these ride the epic 2 VBA change.
  status: done — story 2.9: `modFinish.bas` maps every answer to a `macroMessages` box, with non-network hints for 413, TLS and TEMP and the `TempCopyPath` comment "Always .xlsm"; laptop check steps 6–13 passed in Preview (2026-11-06) (sweep 2.11, 2026-11-09).
- source_plan: `_bmad-output/initiative-excel-practice/epic-fondasi-platform/spike-s3-apakah-tombol-finish-bisa-mengirim-file-ke-https-dari-lap-plan.md`
  summary: Mark when template v1 counts as released (before the first real attempt) so a later modFinish change ships as v2 instead of an in-place registry edit.
  evidence: S3 changed v1 in place twice because v1 was unreleased; nothing records or enforces the release point.
  status: done — story 2.12: after the end-to-end Production run passed, `templates.ts` marks v1 `released` (2026-11-09, file SHA-256 `aa2b82e2…`) and `templates.test.ts` fails with "released — ship exam.v2.xlsm" if the committed file changes; README procedure now produces v2 (2026-11-09). Previously: moved — story 2.12 (sweep 2.11, 2026-11-09).
- source_plan: `_bmad-output/initiative-excel-practice/epic-fondasi-platform/story-environment-dev-supabase-dev-preview-ke-dev-dan-migrasi-sql-plan.md`
  summary: AD-9 says every table has owner-only RLS and the browser never calls tables, but app_meta has a public select policy so the unauthenticated /health can read schema_version with the publishable key.
  evidence: /health has no session and the service-role client is limited to the macro path; either add a spine exception for non-user metadata (bmad-architecture) or read it differently once Google sign-in exists (entry 7).
- source_plan: `_bmad-output/initiative-excel-practice/epic-fondasi-platform/story-sign-in-with-google-dengan-allowlist-satu-akun-plan.md`
  summary: A sign-in without a valid browser time zone succeeds but leaves no profiles row until a later sign-in, which AD-8 consumers (streaks, freezes) will assume exists.
  evidence: ensureProfile returns 'skipped' and the session lasts ~30 days; create or require the profile before the first AD-8 consumer lands (epic 3).
  status: done — story 2.1: `requireProfile` in `start-actions.ts` creates the profile from the form's zone before the attempt, and answers `profileMissing` when it still cannot (sweep 2.11, 2026-11-09).
- source_plan: `_bmad-output/initiative-excel-practice/epic-fondasi-platform/story-sign-in-with-google-dengan-allowlist-satu-akun-plan.md`
  summary: Verify on Preview that a non-allowlisted Google account sees "Akun ini nggak terdaftar" (hook message reaching error_description with the not_allowlisted marker).
  evidence: Unverified against real Supabase Auth; if the text does not pass through, rejected accounts see the network message (still no session).
- source_plan: `_bmad-output/initiative-excel-practice/epic-fondasi-platform/story-app-shell-tema-dark-excel-sidebar-header-dan-toggle-tema-plan.md`
  summary: No component-rendering test harness, so Settings' "Not set" and first-load-failure branches (and other Server/Client Component rendering) are verified only by hand.
  evidence: Repo has vitest in node only (no jsdom/testing-library); add a harness when the first content surface (Dashboard) lands.

- source_plan: `_bmad-output/initiative-excel-practice/epic-fondasi-platform/story-bukti-ujung-ke-ujung-unduh-dari-production-finish-server-mem-plan.md`
  summary: Contract test that runs the real migration (grants, RLS, RPC parameter names) against the adapter's column and function names.
  evidence: 1.9 tests mock every Supabase client; a renamed parameter or dropped grant shows only as `proofRecorded: false` in Production. Build it with `attempts` in epic 2 (local Supabase or pgTAP); `bridge_proofs` is dropped then.
  status: done — `supabase/tests/contract.db.test.ts` applies every migration to Postgres 16 with a Supabase stub (grants, RLS, the in-progress index, the `received_at` trigger), `npm run test:db` and CI job `db-contract` (story 2.2, 2026-11-03).
- source_plan: `_bmad-output/initiative-excel-practice/epic-fondasi-platform/story-bukti-ujung-ke-ujung-unduh-dari-production-finish-server-mem-plan.md`
  summary: Drop `bridge_proofs`, its RPC and `/dev/bridge-proof` once epic 2's `attempts` and `submit()` exist.
  evidence: Proof-only table and page (1.9 Design Notes).
  status: done — `/dev/bridge-proof`, `bridge-proofs.ts` removed and migration `20261102000002_drop_bridge_proofs.sql` drops the table and RPC (story 2.1 tracer, 2026-11-02).
- source_plan: `_bmad-output/initiative-excel-practice/epic-fondasi-platform/story-bukti-ujung-ke-ujung-unduh-dari-production-finish-server-mem-plan.md`
  summary: Production logs "unstable value `Date.now()` while prerendering" on `/settings` and `/dev/bridge-proof` from supabase-js `_loadSession` in `getSessionUser`.
  evidence: Vercel runtime logs 2026-10-30 07:09–07:11 (deploy `dpl_gqdTPjsoZFdPpD2nzNBssV483EhS`), level error, pages still render; likely needs `await connection()` (or reading cookies first) before the session read under `cacheComponents`. Fix in the 1.10 refactor sweep.
- source_plan: `_bmad-output/initiative-excel-practice/epic-percobaan-kiriman-file/story-tracer-start-l1-p1-unduh-finish-file-received-plan.md`
  summary: Delete `attempt-files/<id>/` when an attempt row is deleted (compensation path, profile cascade).
  evidence: 2.1 review; no Storage delete policy or cleanup job, files become unreachable.
  status: open — still in the post-V1 backlog (initiative Notes); no epic owns a Storage delete policy (sweep 9.8, 2026-12-29); was: moved — post-V1 backlog (initiative Notes): U7 defers `attempt-files` cleanup and keeps `submission-<n>` for regrading; no V1 epic owns a Storage delete policy (user decision 3.10) (sweep 3.10, 2026-11-19).
- source_plan: `_bmad-output/initiative-excel-practice/epic-percobaan-kiriman-file/story-tracer-start-l1-p1-unduh-finish-file-received-plan.md`
  summary: ExamStatus polling/auto-download loop and the template trace on the deployed `/levels` function have no automated check.
  evidence: 2.1 verification-gap lens; needs a DOM harness (epic 4) and a post-build trace check.
  status: done — loop: `exam-status.dom.test.tsx` covers poll, redirect and slow timer (3.3) and the elapsed tick (4.6, "(f) tick" tests) (sweep 4.6, 2026-11-20); trace done — `next.config.test.ts` checks `outputFileTracingIncludes["/levels"]`, and Start downloaded the file in Production (2.1) and Preview (2.9) (sweep 2.11, 2026-11-09).
- source_plan: `_bmad-output/initiative-excel-practice/epic-percobaan-kiriman-file/story-siklus-percobaan-ad-5-di-core-dan-tes-kontrak-db-plan.md`
  summary: The database does not fence service-role status writes against AD-5 (only the TS machine does); and abandoning a `received` attempt while grading runs makes the grader's compare-and-set come back `lost`.
  evidence: 2.2 review; decide a check trigger and the grader's `lost` handling with grading (epic 3).
  status: closed — migration `20261110000001_attempts_status_fence` (status fence trigger) and the `grading_requested_at` compare-and-set handle the grader's `lost` (3.3, live dev + prod, Decision 3.3 done) (sweep 3.10, 2026-11-19).
- source_plan: `_bmad-output/initiative-excel-practice/epic-percobaan-kiriman-file/story-submit-penuh-lima-kode-ad-6-dan-batas-ukuran-plan.md`
  summary: Bounded inflate relies on JSZip's private `ZipObject#internalStream` (jszip 3.10.2 pinned) and checks the budget per chunk; revisit on any jszip upgrade.
  evidence: 2.3 review; a version bump could silently drop the zip-bomb guard.
  status: done — `read.test.ts` › "jszip pin (bounded inflate)" fails unless jszip is 3.10.2 and `ZipObject.prototype.internalStream` is a function ("periksa ulang bounded inflate sebelum menaikkan jszip") (sweep 2.11, 2026-11-09).
- source_plan: `_bmad-output/initiative-excel-practice/epic-percobaan-kiriman-file/story-layar-exam-lengkap-plan.md`
  summary: The Orbit Loader pause/play toggle (`data-paused`, label switch) and the button's absence under reduced motion after hydration have no automated test; neither have the ExamStatus tick/poll/slow-timer effects.
  evidence: 2.4 review (medium if wrong, unverified); add with the DOM test harness in epic 4.
  status: done — `orbit-loader.dom.test.tsx` (pause/play `data-paused` and label, no button under OS reduced motion, the Settings switch or in the server render) and the ExamStatus tick in `exam-status.dom.test.tsx` (sweep 4.6, 2026-11-20); was: moved — epic 4 (sweep 2.11, 2026-11-09).
- source_plan: `_bmad-output/initiative-excel-practice/epic-percobaan-kiriman-file/story-upload-dropzone-dan-route-upload-plan.md`
  summary: Upload Dropzone interaction (focus return after a rejection, alert/status announcements, drag-over, keyboard activation, disabled input while uploading) has no automated test.
  evidence: 2.5 review (medium if wrong, unverified); add with the DOM test harness in epic 4.
  status: done — `upload-dropzone.dom.test.tsx` (focus back after a rejection or failure, alert and polite Uploading… status, drag-over label/border, Tab to the input, input disabled while uploading, one send per drop) (sweep 4.6, 2026-11-20); was: moved — epic 4 (sweep 2.11, 2026-11-09).
- source_plan: `_bmad-output/initiative-excel-practice/epic-percobaan-kiriman-file/story-level-detail-panel-level-1-plan.md`
  summary: Level Detail Panel has no "Start Test" once all practices are done, and no done state for a passed Test; the "Active" eyebrow is hard-coded.
  evidence: 2.6 review; unreachable until Test content and graded progress exist (epics 3–4) — add with them.
  status: done — 4.3 added "Start Test" / "Try the Test again" and the passed-Test state; 4.5 made the eyebrow follow the level state (Active / Passed / Locked / Under Construction) and wrapped the panel in the Level Map (`story-level-map-detail-panel-3d-plan.md`, 2026-11-20).
- source_plan: `_bmad-output/initiative-excel-practice/epic-percobaan-kiriman-file/story-konten-level-1-practice-1-plan.md`
  summary: Start's session `insert … select("id")` with column-level select grants and the service-role `update (snapshot) … select("id")` are verified only in SQL, not through PostgREST.
  evidence: 2.8 review (medium if wrong, unverified); a Preview Start after applying migration 20261104000001 to dev settles it.
  status: done — migration `20261104000001` is applied to dev and prod; in dev all six Preview attempts of 2026-11-06 (abandoned 3, graded 2 via SQL, open 1) have `snapshot` filled, so both PostgREST paths work (sweep 2.11, 2026-11-09).
- source_plan: `_bmad-output/initiative-excel-practice/epic-percobaan-kiriman-file/story-attempt-card-resume-abandon-dan-kunci-start-plan.md`
  summary: Abandon dialog behaviour (error slot, stale-error hiding, close on done, pending lock, focus trap and return) has no automated test.
  evidence: 2.7 review (medium if wrong, unverified); add with the DOM test harness in epic 4.
  status: done — `abandon-button.dom.test.tsx` (error slot, stale error hidden on reopen, close and focus to the `<h1>` on done incl. unmount, pending lock incl. Esc, focus trap and return) (sweep 4.6, 2026-11-20); was: moved — epic 4 (sweep 2.11, 2026-11-09).
- source_plan: `_bmad-output/initiative-excel-practice/epic-percobaan-kiriman-file/story-modfinish-pesan-per-kode-dan-tutup-workbook-plan.md`
  summary: The new macro messages (NOT_EXCEL, tlsFailed, tempFailed, saveFailed) are [ASSUMPTION] in `src/messages/id.ts` but have no row in EXPERIENCE.md › Message set.
  evidence: 2.9 review; add the rows with the next UX doc revision.
  status: done — EXPERIENCE.md › System message set has illustrative rows for Not an Excel file (Macro), Too large (Upload + macro), Macro TLS failed, Macro TEMP copy failed and Macro save failed, verbatim from `src/messages/id.ts`, whose comments point to them (sweep 2.11, 2026-11-09).
- source_plan: `_bmad-output/initiative-excel-practice/epic-percobaan-kiriman-file/story-submit-penuh-lima-kode-ad-6-dan-batas-ukuran-plan.md`
  summary: Storage and status writes of `submit()` are checked only through mocks (2.3 Review Triage Log #16, deferred to a manual `dev` check; recorded here by sweep 2.11).
  evidence: 2.3 review (low); the route tests mock `storeSubmissionFile` and `markReceived`.
  status: done — laptop check 2.9 in Preview (dev): submissions were accepted and the exam screen moved to received; each rejection code answered per attempt status (sweep 2.11, 2026-11-09).
- source_plan: `_bmad-output/initiative-excel-practice/epic-penilaian-hasil-tips/story-tracer-l01-p1-dinilai-results-muncul-sendiri-di-production-plan.md`
  summary: The exam screen's poll effect (redirect to Results when the status route returns `resultId`, `leaving` state) has no DOM test; only the server render is tested.
  evidence: 3.1 review (medium if wrong); add with the DOM test harness in entry 3.3.
  status: done — exam-status.dom.test.tsx (3.3)
- source_plan: `_bmad-output/initiative-excel-practice/epic-penilaian-hasil-tips/story-tracer-l01-p1-dinilai-results-muncul-sendiri-di-production-plan.md`
  summary: No test proves behaviour when migration `20261109000001_attempts_result` is only partly applied (column present without grants or trigger).
  evidence: 3.1 review (low); migrations are applied whole via Supabase MCP, dev then prod.
  status: closed — migrations are applied whole via Supabase MCP, dev then prod (AD-13); `20261109000001` and `20261110000001` are live in both (Decisions 3.1 done, 3.3 done) (sweep 3.10, 2026-11-19).
- source_plan: `_bmad-output/initiative-excel-practice/epic-penilaian-hasil-tips/story-lima-pemeriksa-alasan-fixture-emas-dan-tes-paritas-plan.md`
  summary: `normalizeFormula` removes every space outside strings, so Excel's intersection operator (`$E$2:$E$13 $E:$E`) merges two references and `uses_reference` fails a valid formula.
  evidence: 3.2 review (low-medium); rare in V1 content.
  status: done — 5.4 (`normalizeFormula` keeps one space between two references, the intersection operator; `formula.test.ts`, `checkers.test.ts`, L03-P2 golden `intersection` fixture) (sweep 5.6, 2026-12-02); was: moved — epic 5 (changes grading results; decide with content that uses the operator) (sweep 3.10, 2026-11-19).
- source_plan: `_bmad-output/initiative-excel-practice/epic-penilaian-hasil-tips/story-lima-pemeriksa-alasan-fixture-emas-dan-tes-paritas-plan.md`
  summary: `_xludf.` (function unknown to the Excel that saved the file) is not stripped; `uses_functions` then reports a missing function instead of the real `#NAME?` problem.
  evidence: 3.2 review (low); V1 targets Excel 2021, which knows every V1 function.
  status: done — 5.3 (`_xludf.` prefix stripped and reported as an unknown function before other checks, `UNKNOWN_FUNCTION_RE` in `checkers.ts`; L02-P1/P3 `_xludf` fixtures) (sweep 5.6, 2026-12-02); was: moved — epic 5 (changes reason text; V1 targets Excel 2021) (sweep 3.10, 2026-11-19).
- source_plan: `_bmad-output/initiative-excel-practice/epic-penilaian-hasil-tips/story-lima-pemeriksa-alasan-fixture-emas-dan-tes-paritas-plan.md`
  summary: A formula cell with `t="str"` and an empty cached `<v></v>` (written by some non-Excel tools) reads as `""` and gets `wrong_value` instead of `not_calculated`.
  evidence: 3.2 review (low); Excel 2021 does not write this shape.
  status: done — 5.3 (an empty `t="str"` result reads as Excel's own "": right where the key is "", else `wrong_value`; `checkers.test.ts`) (sweep 5.6, 2026-12-02); was: moved — epic 5 (changes the reason; only non-Excel writers produce this shape) (sweep 3.10, 2026-11-19).
- source_plan: `_bmad-output/initiative-excel-practice/epic-penilaian-hasil-tips/story-kontrak-hint-dan-tips-snapshot-v2-konten-l01-p1-plan.md`
  summary: Tip ids are unique only within a level (one id, one content across its items × scenarios × seeds); nothing checks that two levels do not reuse an id with different content.
  evidence: 3.4 review; the Tips collection (3.9) keys by id, so add a cross-level check in the registry with it.
  status: done — the registry throws at load when one Tip id has different content in two levels (`assertTipsAgreeAcrossLevels`, 3.9)
- source_plan: `_bmad-output/initiative-excel-practice/epic-penilaian-hasil-tips/story-kontrak-hint-dan-tips-snapshot-v2-konten-l01-p1-plan.md`
  summary: `grade()` does not compare `hintsUsed` with the snapshot's `hintQuota`; a count above the quota would still be graded (5 points each).
  evidence: 3.4 review; `hintsUsed` comes from `hint_reveals` in 3.5, whose `reveal_hint` RPC enforces the quota — add the check (or a clamp) there.
  status: done — grade() throws above the quota; reveal_hint and the hint_reveals fence enforce it (3.5)
- source_plan: `_bmad-output/initiative-excel-practice/epic-penilaian-hasil-tips/story-kontrak-hint-dan-tips-snapshot-v2-konten-l01-p1-plan.md`
  summary: An attempt whose stored snapshot is v1 (written before 3.4) ends `grading_failed` (`snapshot_invalid`), and Try again only repeats that failure.
  evidence: 3.4 review; only attempts open before the deploy have v1 snapshots — the orchestrator checks Production for `open`/`received`/`grading_failed` attempts before the merge and abandons any first.
  status: closed — Decision 3.4 done: prod had no running attempt before the merge; new attempts write v2 (sweep 3.10, 2026-11-19).
- source_plan: `_bmad-output/initiative-excel-practice/epic-penilaian-hasil-tips/story-kontrak-hint-dan-tips-snapshot-v2-konten-l01-p1-plan.md`
  summary: Every question needs 1–3 hints even when the level's `hintQuota` is 0 (the Ujian Akhir allows none).
  evidence: 3.4 review; revisit when the Ujian Akhir content is written (hints optional, or not stored, when the quota is 0).
  status: done — 7.4: with quota 0 no hints are required (`hintsRuleIssue` in `level-module.ts`); the final exam has none (sweep 9.8, 2026-12-29); was: moved — epic Ujian Akhir (only the final exam has quota 0; decide with its content) (sweep 3.10, 2026-11-19).
- source_plan: `_bmad-output/initiative-excel-practice/epic-penilaian-hasil-tips/story-hint-dari-awal-sampai-akhir-plan.md`
  summary: Deploying the code before migration 20261113000001 breaks grading (`loadForGrading` counts `hint_reveals`: every load fails, U4 restarts, then `grading_failed`) and the hint group; only the AD-13 order (migration first) guards it.
  evidence: 3.5 review; no runtime fallback when the table is missing.
  status: closed — migration `20261113000001_hint_reveals` is live in dev and prod (Decision 3.5 done); the AD-13 order (migration first) is the standing guard (sweep 3.10, 2026-11-19).
- source_plan: `_bmad-output/initiative-excel-practice/epic-penilaian-hasil-tips/story-hint-dari-awal-sampai-akhir-plan.md`
  summary: Rows written past the fence (trigger disabled, or a restore) can make `hintsUsed` exceed `hintQuota`; `grade()` throws, the attempt goes `grading_failed`, and Try again repeats the same failure.
  evidence: 3.5 review; the fence makes it unreachable through any role while the trigger is on — fix the data by hand if it ever happens.
  status: closed — unreachable while the fence trigger is on; restores disable triggers by design (3.3 triage #14) (sweep 3.10, 2026-11-19).
- source_plan: `_bmad-output/initiative-excel-practice/epic-penilaian-hasil-tips/story-hint-dari-awal-sampai-akhir-plan.md`
  summary: A snapshot written outside the app with a fractional `hintQuota` or question `number` (e.g. `3.0`) is read by `reveal_hint` / the fence as invalid (quota 0, `snapshot_invalid`, or no such question), while zod may accept it differently.
  evidence: 3.5 review; the app writes only integers (`examSnapshotSchema`), so this needs a hand-written snapshot.
  status: closed — the app writes integers only (`examSnapshotSchema`); needs a hand-written snapshot (sweep 3.10, 2026-11-19).
- source_plan: `_bmad-output/initiative-excel-practice/epic-penilaian-hasil-tips/story-layar-results-isi-dan-varian-plan.md`
  summary: Browser-only behaviour of Results (scroll-snap, CSS smooth scroll, the stacked phone layout, `document.title` and focus on the `<h1>` after the exam screen's `router.replace`) has no automated test; jsdom tests stub the geometry.
  evidence: 3.6 review; there is no browser test layer — these are checked by hand in Production (plan › Verification).
  status: done — checked by hand on a laptop in Production (3.11); the phone layout, not shown then, opened at 360 px in both languages without overflow or cut-off text (sweep 9.8, 2026-12-29); was: moved — 3.11 (manual Production checks; no browser test layer) (sweep 3.10, 2026-11-19).
- source_plan: `_bmad-output/initiative-excel-practice/epic-penilaian-hasil-tips/story-layar-results-isi-dan-varian-plan.md`
  summary: Excel terms inside wrong-answer reasons and Tip bodies (`SUMIFS`, `$A$1`) are not wrapped in `<code lang="en">` as in the mockup: the whole text is `lang="id"`.
  evidence: 3.6 review; stored reasons and Tips are plain strings — needs markup in the content contract or a tokenizer at render.
  status: done — 5.5 (`RichText`: Excel terms in hints, Tips and reasons render as `<code lang="en">`; `core/content/rich-text.ts`, `components/ui/rich-text.tsx`) (sweep 5.6, 2026-12-02); was: moved — epic 5 (needs markup in the content contract) (sweep 3.10, 2026-11-19).
- source_plan: `_bmad-output/initiative-excel-practice/epic-penilaian-hasil-tips/story-layar-results-isi-dan-varian-plan.md`
  summary: The mockup's ≥80 panel styling is not built: `glow-soft` radial tint on the Outcome panel, the coin's gradient and inset rings, and the panel's hover `glow` border.
  evidence: 3.6 review; 3.6 has a flat `primary` face with a static glow — assign to 3.7 or a polish entry.
  status: done — 4.4 (`PASS_PANEL` tint and hover border, `COIN` gradient and rings) (2026-11-20); was: moved — epic 4 (new visuals, not cleanup; Results polish beside "New record"; user decision 3.10) (sweep 3.10, 2026-11-19).
- source_plan: `_bmad-output/initiative-excel-practice/epic-penilaian-hasil-tips/story-layar-results-isi-dan-varian-plan.md`
  summary: Two questions carrying the same Tip id show as two separate Tips Cards on Results.
  evidence: 3.6 review; one card per question is the frozen rule — revisit if content reuses a Tip within one item (the Tips collection in 3.9 dedupes by id).
  status: done — 5.5 (`tipCards` shows one card per Tip id listing every question that carries it; `results-view.dom.test.tsx`) (sweep 5.6, 2026-12-02); was: moved — epic 5 (one card per question is the frozen rule; revisit with content that reuses a Tip) (sweep 3.10, 2026-11-19).
- source_plan: `_bmad-output/initiative-excel-practice/epic-penilaian-hasil-tips/story-layar-results-isi-dan-varian-plan.md`
  summary: A Test item later removed from the registry loses its "Test passed / not passed" heading and falls back to "`<itemId>` — S/100": the item kind comes from the live registry, not the stored Result.
  evidence: 3.6 review; store the kind with the attempt/Result, or derive it from the item id, when Test items exist (epic 5).
  status: done — `itemView` falls back to `itemFromId` (suffix `-T` → test) and the curriculum level name when the registry lacks the item; `level-module.test.ts`, `results-view.dom.test.tsx` (L03-T) (sweep 5.6, 2026-12-02); was: moved — epic 5 (Test items exist only in epic 5) (sweep 3.10, 2026-11-19).
- source_plan: `_bmad-output/initiative-excel-practice/epic-penilaian-hasil-tips/story-gerak-results-plan.md`
  summary: Browser-only Results motion has no automated test: the badge turn, the count-up (incl. the `@property` fallback), the Fire Effect's look, the scroll lift, and whether the Tailwind 3D utilities (`perspective-*`, `transform-3d`, `backface-hidden`, `rotate-y-180`) emit the expected CSS.
  evidence: 3.7 review; jsdom runs no CSS animation — tests cover the trigger attributes and `globals.test.ts` string checks; the rest is checked by hand in a browser (plan › Verification).
  status: done — checked by hand in Production (3.11); under reduced motion no animation runs on Results (360 px check, sweep 9.8, 2026-12-29); was: moved — 3.11 (manual browser checks, as the 3.6 browser-only entry) (sweep 3.10, 2026-11-19).
- source_plan: `_bmad-output/initiative-excel-practice/epic-penilaian-hasil-tips/story-gerak-results-plan.md`
  summary: Save-Data and `deviceMemory ≤ 4` keep the badge turn, count-up and Fire Effect; only the 3D scroll scene is dropped.
  evidence: 3.7 review; AD-12 limits only scenes on these signals (plan › Design Notes [ASSUMPTION]); revisit if low-end devices show jank.
  status: closed — AD-12 limits only scenes on these signals; accepted in 3.7 review (sweep 3.10, 2026-11-19).
- source_plan: `_bmad-output/initiative-excel-practice/epic-penilaian-hasil-tips/story-history-plan.md`
  summary: The `page-enter` drop animation still runs on `/history` and `/history/<id>`, whose Results render static.
  evidence: 3.8 review; `page-enter` is the global page transition (reduced motion already turns it off), not Results motion — `mode="static"` covers turn, count-up, glow, fire and scene only; revisit if the History detail should open fully still.
  status: closed — global page transition, reduced motion turns it off; accepted in 3.8 review (sweep 3.10, 2026-11-19).
- source_plan: `_bmad-output/initiative-excel-practice/epic-penilaian-hasil-tips/story-history-plan.md`
  summary: Two attempts started in the same minute show identical dates in the History list; their order comes from the `id desc` tiebreak, which is not visible.
  evidence: 3.8 review; the date format is `dateStyle: medium, timeStyle: short` (no seconds); revisit if users start several attempts per minute.
  status: closed — accepted date format (`dateStyle: medium, timeStyle: short`); one user; accepted in 3.8 review (sweep 3.10, 2026-11-19).
- source_plan: `_bmad-output/initiative-excel-practice/epic-penilaian-hasil-tips/story-penilaian-gagal-try-again-pagar-ad-5-dan-harness-dom-plan.md`
  summary: The `attempts_result_only_when_graded` check (migration 20261109) still accepts `closed` with a result, though the 20261110 status fence already refuses `graded → closed`; the 20261110 header documents it as dead (3.3 Review Triage Log #11; recorded here by sweep 3.10).
  evidence: 3.3 review; removing it needs a migration.
  status: done — 4.2's migration `20261119000001_freezes.sql` replaces the check with `result is null or status = 'graded'` (live in dev and prod with 4.2) (sweep 4.6, 2026-11-20); was: moved — epic 4 (sweep 3.10, 2026-11-19).
- source_plan: `_bmad-output/initiative-excel-practice/epic-penilaian-hasil-tips/story-penilaian-gagal-try-again-pagar-ad-5-dan-harness-dom-plan.md`
  summary: The exam screen's slow-message anchor resets when the page reloads (3.3 Review Triage Log #13; recorded here by sweep 3.10).
  evidence: 3.3 review; cosmetic.
  status: closed — cosmetic, accepted in 3.3 review; a fix would change visible timing (sweep 3.10, 2026-11-19).
- source_plan: `_bmad-output/initiative-excel-practice/epic-progres-streak-dashboard/story-tracer-progres-level-path-plan.md`
  summary: A v1 level with no Test item stays active with the Test shown "unavailable", and no explanation why (4.1 Review Triage Log, deferred).
  evidence: 4.1 review; the registry has no `L01-T` yet, so no level can be passed in Production until Test content ships.
  status: done — 5.1–5.5: Level 1–4 each have a Test (L01-T…L04-T); Levels 5–9 are outside V1 (sweep 5.6, 2026-12-02); was: moved — epic 5 (konten-level-1-4): needs the Test items; the explanation goes away once each level has its Test (sweep 4.6, 2026-11-20).
- source_plan: `_bmad-output/initiative-excel-practice/epic-progres-streak-dashboard/story-tracer-progres-level-path-plan.md`
  summary: "No cache across devices" for progress is checked by hand only (4.1 Review Triage Log, accepted).
  evidence: 4.1 review; progress is a per-request server read with no `cache`/`revalidate`.
  status: accepted — nothing caches the read, so a second device sees the same state on its next load; no test layer spans two browsers (sweep 4.6, 2026-11-20).
- source_plan: `_bmad-output/initiative-excel-practice/epic-progres-streak-dashboard/story-streak-freeze-streak-hero-plan.md`
  summary: A freeze committing while an attempt for the same day is being graded can waste one freeze (4.2 Review Triage Log, accepted).
  evidence: 4.2 review; grading does not lock the profile row the freeze fence locks.
  status: accepted — rare race with a bounded cost (one of two weekly freezes, the streak itself is unharmed); locking the profile during grading would slow every grade for it. No code (sweep 4.6, 2026-11-20).
- source_plan: `_bmad-output/initiative-excel-practice/epic-progres-streak-dashboard/story-streak-freeze-streak-hero-plan.md`
  summary: The "Streak restarted" message (EXPERIENCE.md › Streak Hero states) was deferred from 4.2 because a one-time message seemed to need storage.
  evidence: 4.2 Implementation Notes and Open Questions; AD-7 allows no stored state but freezes.
  status: done — derived, nothing stored: `streak().restarted` is true on the first visit after a reset (today and yesterday not covered, a covered day 2–7 days back; a freeze today ends it) and Streak Hero shows `streakMessages.restarted` at zero; tests in `streak.test.ts` and `streak-hero.dom.test.tsx` (sweep 4.6, 2026-11-20).
- source_plan: `_bmad-output/initiative-excel-practice/epic-progres-streak-dashboard/story-gerbang-test-practice-again-hp-plan.md`
  summary: A stored Result that no longer matches `resultSchema` is dropped from progress and could hide a passed Test (4.3 Review Triage Log, accepted).
  evidence: 4.3 review; prod Results all validate today.
  status: accepted — every stored Result validates; only a future schema change could drop one, so revisit with any `resultSchema` version bump. No code (sweep 4.6, 2026-11-20).
- source_plan: `_bmad-output/initiative-excel-practice/epic-progres-streak-dashboard/story-gerbang-test-practice-again-hp-plan.md`
  summary: The phone Start gating DOM test checks the CSS classes only (4.3 Review Triage Log, accepted).
  evidence: 4.3 review; jsdom has no media queries and CSS-only gating was the approved approach.
  status: accepted — `PHONE_QUERY` is still used by the Level Map's bottom sheet (not dead); the gating was checked by hand on a phone in Production (4.3, 4.5) (sweep 4.6, 2026-11-20).
- source_plan: `_bmad-output/initiative-excel-practice/epic-progres-streak-dashboard/story-level-map-detail-panel-3d-plan.md`
  summary: App Sidebar's Level Map count ("L3") and footer "levels passed of 9" (EXPERIENCE.md › App Sidebar) are not built (deferred from 4.5).
  evidence: 4.5 Review Triage Log; the sidebar lives in the shared layout and reads no progress today; 4.6's frozen boundaries allow no new visible UI besides "Streak restarted".
  status: done — 5.1 (sidebar "L{n}" badge and "{passed} of 9 levels passed", `sidebar-content.tsx`, `sidebar-content.dom.test.tsx`; checked in Production 4.7) (sweep 5.6, 2026-12-02); was: moved — epic 5 (konten-level-1-4): with no Test item in the registry no level can be passed, so the count would read 0 of 9 for every user until Test content ships; build it with the first Test (sweep 4.6, 2026-11-20).
- source_plan: `_bmad-output/initiative-excel-practice/epic-progres-streak-dashboard/story-level-map-detail-panel-3d-plan.md`
  summary: Manual checks after the Level Map merge: Chrome scene plays, Firefox / reduced motion static frame, phone sheet (4.5 Review Triage Log).
  evidence: 4.5 Production Follow-up and Production Evidence.
  status: done — user checked on Production: timed intro playing (Firefox too, after the switch from the scroll timeline), static under reduced motion, phone sheet (user, 2026-11-20) (sweep 4.6, 2026-11-20).
- source_plan: `_bmad-output/initiative-excel-practice/epic-progres-streak-dashboard/story-streak-freeze-streak-hero-plan.md`
  summary: A freeze used at streak 0 yields a 1-day streak (4.2 Review Triage Log, accepted).
  evidence: 4.2 review; Use freeze is shown de-emphasised at zero by approved decision.
  status: accepted — consistent with the approved "Use freeze shown de-emphasised at 0"; a frozen day counts as covered. No code (sweep 4.6, 2026-11-20).
- source_plan: `_bmad-output/initiative-excel-practice/epic-progres-streak-dashboard/story-streak-freeze-streak-hero-plan.md`
  summary: Streak Hero streams in its own Suspense boundary (4.2 Review Triage Log, accepted).
  evidence: 4.2 review; the numeral is in the server HTML (no client fetch), `page.test.tsx` checks it.
  status: accepted — the Level Path and the hero load independently; the final numeral still arrives in the server HTML. No code (sweep 4.6, 2026-11-20).
- source_plan: `_bmad-output/initiative-excel-practice/epic-progres-streak-dashboard/story-records-new-record-panel-80-plan.md`
  summary: Records runs three parallel reads: records, capped progress for `canStart`, time zone (4.4 Review Triage Log, accepted).
  evidence: 4.4 review.
  status: accepted — the reads run in parallel and the narrow records read is uncapped; merging them would bring back the 5000-row cap. No code (sweep 4.6, 2026-11-20).
- source_plan: `_bmad-output/initiative-excel-practice/epic-progres-streak-dashboard/story-records-new-record-panel-80-plan.md`
  summary: Records rows validate only an integer score 0–100, not the full Result (4.4 Review Triage Log, accepted).
  evidence: 4.4 review; `listRecordAttempts` reads `result->score`.
  status: accepted — keeps the read narrow; a non-integer or out-of-range score drops the row. No code (sweep 4.6, 2026-11-20).
- source_plan: `_bmad-output/initiative-excel-practice/epic-progres-streak-dashboard/story-records-new-record-panel-80-plan.md`
  summary: The "New record" badge shows only on live Results, not on History detail; the ≥80 tint also shows on History (static) (4.4 Review Triage Log, accepted).
  evidence: 4.4 review.
  status: accepted — "New record" is a moment of the attempt just finished; History shows the past result. No code (sweep 4.6, 2026-11-20).
- source_plan: `_bmad-output/initiative-excel-practice/epic-progres-streak-dashboard/story-level-map-detail-panel-3d-plan.md`
  summary: The phone sheet's hidden dialog title repeats the level name for screen readers (4.5 Review Triage Log, accepted).
  evidence: 4.5 review; the dialog library warns without a title.
  status: accepted — the dialog needs an accessible name; the repeat is one short heading. No code (sweep 4.6, 2026-11-20).
