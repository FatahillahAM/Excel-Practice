# Penghitung lolos dan status Lulus: teks untuk review

Tiket 7.5. Dokumen ini berisi semua teks baru atau berubah yang dibaca user, persis seperti di kode:
- teks Results Ujian Akhir (label, vonis lolos, penghitung, Lulus), juga dipakai History
- teks Dashboard (Level Path) dan peta level (simpul dan panel Ujian Akhir)
- teks Records (grup Ujian Akhir)

Aturan bahasa (SPEC.md › Constraints): judul, tombol, dan label UI dalam bahasa Inggris; keterangan dan pesan sistem dalam bahasa Indonesia santai; "Ujian Akhir" tetap dipakai sebagai nama, dan "Lulus" dipakai sebagai nama status.
- Label UI (bahasa Inggris, di komponen): penghitung "{n}/5 passes in a row" (sepola dengan "x/5 practices done" yang sudah ada), "Best", "Record", tombol "Start Ujian Akhir".
- Nama (tanpa terjemahan, `lang="id"`): "Ujian Akhir", tag/status "Lulus".
- Keterangan dan pesan sistem (bahasa Indonesia, `finalExamMessages` di `src/messages/id.ts`, `lang="id"`): vonis Results, aturan lolos di panel, pesan setelah Lulus. Nadanya mengikuti pesan sistem yang sudah ada ("nggak", "ya").

## Aturan yang ditampilkan

- Lolos = status graded, skor ≥ 90, 0 hint, file diterima sebelum deadline + 30 detik (pagar server 7.2).
- Gagal (penghitung kembali ke 0): skor < 90, hint > 0, percobaan ditutup karena lewat waktu, percobaan open yang sudah lewat deadline + 30 detik, dan Abandon.
- Percobaan yang masih berjalan (open dalam waktu, received, grading_failed) tidak dihitung.
- Lulus = penghitung pernah mencapai 5; permanen. Ujian Akhir tetap bisa di-Start setelah Lulus.
- Penghitung ditampilkan sampai 5: setelah Lulus, lolos ke-6, ke-7, … tetap tampil "5/5 passes in a row".

## Teks baru

### Penghitung (Results, Dashboard, peta level)

- Label penghitung: "{n}/5 passes in a row" — `n` = jumlah lolos berturut-turut, maksimal tampil 5. Contoh: "3/5 passes in a row".
- Tag status: "Lulus"

### Results Ujian Akhir (juga History)

- Label di atas judul: "Ujian Akhir" (sebelumnya tampil kode "UA").
- Judul tidak berubah: "Ujian Akhir — {skor}/100".
- Di bawah judul: baris vonis, lalu label penghitung dengan tag "Lulus" bila sudah Lulus.

Baris vonis:
- Percobaan yang membuat penghitung mencapai 5 pertama kali: "Selamat, kamu Lulus Ujian Akhir! 5 kali lolos berturut-turut."
- Lolos (selain itu): "Lolos! Skor 90 ke atas, tanpa hint, tepat waktu."
- Belum lolos, satu alasan lalu "Penghitung mulai lagi dari 0.":
  - skor di bawah 90: "Belum lolos — butuh skor 90."
  - pakai hint: "Belum lolos — Ujian Akhir harus tanpa hint."
  - file diterima lewat batas waktu (cadangan; server sudah menolaknya): "Belum lolos — file diterima setelah waktu habis."
  - percobaan dibatalkan (cadangan; Results hanya untuk percobaan yang dinilai): "Belum lolos — percobaan dibatalkan."
  - hasil tidak terbaca (cadangan): "Belum lolos — hasilnya nggak bisa dibaca."
- Belum lolos setelah Lulus: ditambah "Status Lulus-mu tetap."
- Contoh lengkap: "Belum lolos — butuh skor 90. Penghitung mulai lagi dari 0. Status Lulus-mu tetap."

History (detail percobaan) memakai teks yang sama, dengan penghitung seperti saat percobaan itu selesai. Bila penghitung gagal dibaca, vonis diambil dari Result saja (skor dan hint) dan label penghitung tidak tampil.

### Panel Ujian Akhir di peta level

- Butir baru di daftar "what to expect": "Lolos = skor 90 ke atas, tanpa hint, dalam 60 menit. Lulus setelah 5 kali lolos berturut-turut." ("60" diambil dari batas waktu, sama seperti butir pertama panel.)
- Label penghitung "{n}/5 passes in a row" (dengan tag "Lulus" bila sudah Lulus).
- Setelah Lulus: "Kamu sudah Lulus. Ujian Akhir tetap bisa diulang; tiap percobaan tetap masuk streak dan rekor."
- Baris baru (label lama): "Best {skor} · Record {mm:ss}" ("—" bila belum ada percobaan yang dinilai).

### Simpul Ujian Akhir (peta level) dan baris Ujian Akhir (Dashboard)

- Keterangan di bawah nama: "{n}/5 passes in a row" (hanya saat Ujian Akhir terbuka). Nama simpul untuk pembaca layar, contoh: "Ujian Akhir Active 2/5 passes in a row".
- Label status: "Lulus" menggantikan "Active" setelah Lulus (contoh: "Ujian Akhir Lulus 1/5 passes in a row"). Tombol "Start Ujian Akhir" tetap ada.

### Records

- Grup baru setelah Level 9: judul "Ujian Akhir", satu baris "Ujian Akhir" dengan waktu terbaik ({mm:ss}), tanggal, skor "{skor}/100", dan tombol "Start Ujian Akhir" (teks tombol yang sudah ada) selama Ujian Akhir terbuka.

## Perilaku tampilan yang berubah (tanpa teks baru)

- Results Ujian Akhir: varian lolos (glow, putaran badge, efek api seperti Test lulus) hanya untuk percobaan yang lolos menurut aturan di atas; skor 80–89 kini tampil tenang (sebelumnya ikut ambang 80 level).
