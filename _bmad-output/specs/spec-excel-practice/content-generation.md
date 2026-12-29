# Pembuatan Soal

Siapa membuat apa dalam setiap soal, dan kapan. Dirujuk oleh CAP-6, CAP-13, CAP-14.

## Pembagian kerja

| Bagian soal | Dibuat oleh | Catatan |
|---|---|---|
| Cerita & perintah soal | AI, saat build | Bernuansa pekerjaan user; wajib terikat ke template/skema data generator agar cerita dan data cocok. |
| Data | Generator (program) | Diacak tiap percobaan. |
| Kunci jawaban | Generator (program) | Dihitung dari data percobaan itu; skor tidak pernah bergantung pada hitungan AI. |

## Kapan skenario dibuat

| Cakupan | Sumber skenario | Fase |
|---|---|---|
| Level 1–4 | Bank skenario, dibuat saat build; minimal 10 skenario per level (5 latihan + 1 Test per level) | V1 |
| Level 5–9 | Bank skenario, dibuat saat build; minimal 10 skenario per level | Next |
| Ujian Akhir | Bank skenario, dibuat saat build; minimal 20 skenario (sekarang 22), agar 5 percobaan berturut-turut berbeda | Next |

Tidak ada AI saat runtime, jadi tidak ada API key dan biaya per ujian. Data setiap percobaan dibuat generator dari seed baru (keputusan user, 2026-12-03 untuk Level 5–9 dan 2026-12-08 untuk Ujian Akhir).

## Bahasa

- Cerita, perintah soal, keterangan soal salah, hint, dan kartu Tips: bahasa Indonesia santai, menyapa *kamu*.
- Teks aplikasi di luar soal ada dalam dua bahasa (9.9); isi belajar di dokumen ini masih Indonesia sampai epic terjemahan isi belajar.
- Nama menu, tab, fungsi, dan shortcut Excel ditulis persis seperti Excel berbahasa Inggris (mis. `Data > Remove Duplicates`, `SUMIFS`, `Ctrl + T`).
- Keterangan menyebut sel, fungsi, dan alasan yang tepat (bukan "jawaban salah"). Contoh dan pesan lengkap: `EXPERIENCE.md` › Voice and Tone.

## Domain data

Produksi, maintenance, kaizen (improvement), time study, kapasitas gudang (warehouse / finished goods). Tidak ada data generik (penjualan toko, nilai siswa).

## Risiko

- **Skenario tidak masuk akal atau tidak cocok dengan data** → diredam oleh keterikatan skenario ke skema generator.
- **Bank skenario terasa berulang** bila terlalu kecil. Angka data tetap diacak; minimal 10 skenario per level.
