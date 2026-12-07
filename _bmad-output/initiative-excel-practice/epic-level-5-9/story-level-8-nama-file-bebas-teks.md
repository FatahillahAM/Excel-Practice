# Level 8: nama file sumber bebas (teks)

Aturan baru: file sumber boleh diberi nama apa saja, begitu juga sheet-nya.
Nilai dinilai seperti biasa. Yang dicek hanya bahwa rumus, PivotTable, atau
query membaca file lain (bukan file soal). Nama `sumber-l08-pN.xlsx` dan sheet
`Sumber` tetap disebut, tapi hanya sebagai contoh.

## Teks bersama (semua soal)

**Langkah pertama (lama)**
> … Ganti nama sheet-nya menjadi Sumber, lalu Save As sumber-l08-p2.xlsx (Excel Workbook) di folder yang sama …

**Langkah pertama (baru)**
> Langkah pertama: blok A1:F15 di sheet Data, tekan Ctrl+X, buat workbook baru dengan Ctrl+N, klik A1 lalu Ctrl+V. Simpan workbook baru itu (Excel Workbook) di folder yang sama dengan file soal ini. Nama file dan sheet-nya bebas, misalnya sumber-l08-p2.xlsx dengan sheet Sumber. Biarkan file sumber tetap terbuka saat mengerjakan.

**Kalimat baris data (lama)**
> Data sumber ada di sheet Sumber file sumber-l08-p2.xlsx, baris 2 sampai 15.

**Kalimat baris data (baru)**
> Data sumber ada di file sumber, baris 2 sampai 15.

## Perubahan per soal

Kata "file sumber-l08-pN.xlsx" di prompt diganti menjadi "file sumber":

- **P2 Q1/Q2, P3 Q1/Q2, Test Q2/Q3:** "…dengan SUMIFS yang range-nya ada di **file sumber** (Jumlah di kolom E, Mesin di kolom B)." Pola yang sama dipakai untuk COUNTIFS, XLOOKUP, dan INDEX/MATCH.
- **P1 Q1, Test Q1:** tidak berubah. Contohnya tetap "misalnya =[sumber-l08-p1.xlsx]Sumber!E5".
- **P4 Q1:**
  > Buat PivotTable lewat Insert → PivotTable → From External Data Source → Choose Connection → Browse for More, pilih file sumber, lalu tabel sheet datanya (misalnya Sumber$). Pilih Existing Worksheet dan isi Location dengan sel H3 di sheet Data. …
- **P4 hint 2:**
  > Di jendela Existing Connections, klik Browse for More, cari file sumber di folder yang sama, lalu pilih tabel sheet datanya (namanya diakhiri `$`, misalnya `Sumber$`).
- **P5 Q1:**
  > Buat query lewat Data → Get Data → From File → From Workbook, pilih file sumber, lalu sheet datanya di Navigator. …
- **Test Q4:**
  > Buat PivotTable dari file sumber lewat Insert → PivotTable → From External Data Source (tabel sheet datanya, misalnya Sumber$), …
- **Test Q6:**
  > Muat sheet data file sumber dengan Power Query (Data → Get Data → From File → From Workbook) …

## Penilaian

| Checker | Lama | Baru |
|---|---|---|
| `external_link` | link harus ke `sumber-l08-pN.xlsx` | link ke file lain mana pun, bukan file soal |
| `pivot_source_external` | cache harus membaca `sumber-l08-pN.xlsx` | cache membaca file lain mana pun |
| `query_source_file` | `File.Contents` harus menyebut `sumber-l08-pN.xlsx` | `File.Contents`/`Web.Contents` ke file mana pun |
| nilai, `not_hard_coded` | tetap | tetap |

Golden test baru: jawaban benar dengan file sumber bernama `data-batch.xlsx`
dan sheet `Sheet1` tetap mendapat 100. Dibuat dengan mengganti nama file di
fixture yang sudah ada, jadi tidak perlu upload file baru.
