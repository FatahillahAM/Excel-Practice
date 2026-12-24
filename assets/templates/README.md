# Template ujian `.xlsm`

Folder ini menyimpan template ujian per versi (`exam.v<N>.xlsm`, spine AD-4) dan sumber VBA-nya di `vba/` untuk direview. Server tidak pernah membuat workbook dari nol: ia membuka template, mengisi sel dan custom property, lalu menutupnya lagi tanpa menyentuh tombol atau VBA.

Template saat ini: `exam.v1.xlsm` (dirilis); `exam.v2.xlsm` dibuat lewat [Membuat `exam.v2.xlsm`](#membuat-examv2xlsm-timer-ujian-akhir-ticket-73). Panduan di bawah membuat `exam.v1.xlsm` untuk spike S1. Ikuti persis: patcher mengandalkan nama sheet, alamat sel, dan nama property ini. Bila layout final nanti berbeda, itu menjadi template baru `exam.v2.xlsm`, bukan perubahan pada v1.

## Layout v1

| Sheet | Sel | Isi (ditulis server) |
|---|---|---|
| `Instructions` | B2 | Judul |
| `Instructions` | B4 | Skenario |
| `Instructions` | B6:B10 | Lima perintah soal |
| `Instructions` | D2 | Tombol **Finish** (bukan sel; tombol diletakkan di atas D2) |
| `Data` | mulai A1 | Data soal |

Semua sel di atas **dibiarkan kosong** di template. Jangan mengetik teks contoh, rumus, atau apa pun di sel lain.

## Membuat `exam.v1.xlsm` di Excel 2021

### 1. Siapkan Excel

1. Tampilkan tab **Developer** bila belum ada: **File → Options → Customize Ribbon**, centang **Developer** di kolom kanan, **OK**.
2. Unduh `assets/templates/vba/modFinish.bas` dari GitHub (buka filenya, tombol **Download raw file**). Jangan menyalin isinya lewat copy-paste: file harus diimpor apa adanya.

### 2. Workbook dan sheet

1. **File → New → Blank workbook**.
2. Klik kanan tab `Sheet1` → **Rename** → `Instructions`.
3. Klik **+** di sebelah tab untuk menambah sheet, lalu rename menjadi `Data`. Urutan tab: `Instructions`, lalu `Data`. Tidak ada sheet lain.
4. Sheet `Data` dibiarkan kosong sama sekali.

### 3. Format sheet `Instructions`

Format hanya sel yang disebut, jangan seluruh kolom atau baris (pilih sel, bukan huruf kolom).

1. Klik kanan header kolom **B** → **Column Width** → `80` → **OK**. (Lebar kolom boleh; yang dilarang hanya memberi format sel ke seluruh kolom.)
2. Pilih **B2** → **Home → Bold**, ukuran font `14`.
3. Pilih **B4**, lalu tahan Ctrl dan pilih **B6:B10** → **Home → Wrap Text**.
4. Biarkan semua sel kosong.

### 4. Impor modul VBA

1. Tekan **Alt+F11** (Visual Basic Editor).
2. Di panel **Project**, pilih `VBAProject (Book1)` (nama workbook yang sedang dibuat).
3. **File → Import File…** → pilih `modFinish.bas` → **Open**. Modul `modFinish` muncul di folder **Modules**.
4. Jangan memberi password pada VBA project (**Tools → VBAProject Properties → Protection** dibiarkan kosong).
5. Tutup Visual Basic Editor.

### 5. Tombol Finish

1. **Developer → Insert → Form Controls → Button (Form Control)** (ikon pertama di baris Form Controls, bukan ActiveX Controls).
2. Gambar tombol di atas sel **D2**.
3. Di dialog **Assign Macro**, pilih `Finish` → **OK**.
4. Klik kanan tombol → **Edit Text** → ganti teks menjadi `Finish`, lalu klik sel lain.

### 6. Tiga custom property

1. **File → Info → Properties** (di kanan) **→ Advanced Properties → Custom**.
2. Tambahkan tiga property berikut satu per satu. Untuk tiap property: isi **Name**, pilih **Type** `Text`, isi **Value** `TEMPLATE`, klik **Add**.

   | Name | Type | Value |
   |---|---|---|
   | `WHE_AttemptToken` | Text | `TEMPLATE` |
   | `WHE_ServerUrl` | Text | `TEMPLATE` |
   | `WHE_TemplateVersion` | Text | `TEMPLATE` |

3. Pastikan ketiganya tampil di daftar **Properties** bagian bawah dengan Type `Text`, lalu **OK**.

### 7. Uji cepat sebelum menyimpan

Klik tombol **Finish**. Karena property masih `TEMPLATE`, MsgBox **Finish** harus menampilkan:

```
File ini tidak berisi data ujian yang lengkap.

Unduh ulang file ujian dari aplikasi.
```

Pesan ini membuktikan tombol sudah terhubung ke macro. Bila muncul pesan lain (misalnya "Cannot run the macro"), ulangi langkah 5.

Pesan yang sama juga muncul bila nama property salah ketik, jadi periksa juga: **File → Info → Properties → Advanced Properties → Custom** harus berisi tepat tiga property `WHE_AttemptToken`, `WHE_ServerUrl`, `WHE_TemplateVersion`, masing-masing bernilai `TEMPLATE`. Bila ada yang beda nama, kurang, atau lebih, ulangi langkah 6. Tutup dialog dengan **OK**.

### 8. Simpan

1. Klik sel **A1** di sheet `Instructions` agar sheet itu yang aktif saat file dibuka.
2. **File → Save As → Browse**, **Save as type** `Excel Macro-Enabled Workbook (*.xlsm)`, nama file `exam.v1.xlsm` → **Save**.
3. Tutup Excel.

## Mengirim template ke repo

1. Buka repo `FatahillahAM/Excel-Practice` di GitHub, pilih branch kerja yang sedang dipakai untuk pekerjaan template ini (bukan `main`), lalu masuk ke folder `assets/templates/`.
2. **Add file → Upload files**, seret `exam.v1.xlsm`.
3. Pilih **Commit directly to the … branch** untuk branch kerja itu (bukan `main`) → **Commit changes**.
4. Beri tahu agent. Agent menjalankan `git pull`, lalu `node scripts/spike-s1.ts --template <file>` dan menyalin baris `registry entry:` (sidik jari VBA: hash per modul yang tidak kosong, dihitung adapter) ke `src/adapters/workbook/templates.ts`, lalu menjalankan `node scripts/spike-s1.ts` tanpa `--template` dan mengirim file hasil patch beserta token yang dicetak.

## Menguji file hasil patch di laptop (spike S1)

Langkah ini untuk `modFinish` versi S1, yang hanya menampilkan tiga property. Sejak spike S3, **Finish** mengirim file ke server: ikuti [Menguji Finish di laptop (spike S3)](#menguji-finish-di-laptop-spike-s3).

1. Simpan file yang dikirim agent (`spike-s1-….xlsm`) ke folder Trusted Location, atau klik kanan file → **Properties → General**, centang **Unblock** → **OK**. Tanpa ini, Windows memblokir macro dari file unduhan.
2. Buka file di Excel 2021, lalu catat:
   - Apakah muncul dialog perbaikan ("We found a problem with some content…")? Bila ya, salin teks dialog dan isi daftar perbaikannya.
   - Sheet `Instructions`: judul di B2, skenario dua baris di B4 dengan tanda `&`, `<`, dan `"` tampil apa adanya, lima soal di B6:B10.
   - Sheet `Data`: tabel mulai A1; kolom angka rata kanan (angka, bukan teks).
3. Bila ada bar **Enable Content**, klik. Klik **Finish**. MsgBox menampilkan tiga property; `WHE_AttemptToken` harus sama dengan token yang dicetak agent. Tekan **Ctrl+C** saat MsgBox terbuka untuk menyalin isinya, lalu tempel ke chat.
4. Tutup tanpa menyimpan.

## Membuat `exam.v2.xlsm` (timer Ujian Akhir, ticket 7.3)

v2 = salinan `exam.v1.xlsm` dengan tiga perubahan VBA dan satu property baru. Sheet, sel, tombol, dan format tidak diubah.

- `vba/modFinish.bas` (v2): menambah kode `TIME_LIMIT_PASSED` dan `FinishAuto` (Finish otomatis saat waktu habis: file diterima → workbook langsung ditutup tanpa kotak pesan; gagal/ditolak → kotak pesan seperti Finish dan workbook tetap terbuka supaya bisa di-upload lewat web). Sumber v1 dibekukan di `vba/v1/modFinish.bas`.
- `vba/modTimer.bas` (baru): membaca `WHE_DeadlineUtc`. Bila isinya `TEMPLATE`/kosong (semua soal Level 1–9), timer tidak melakukan apa pun. Bila berisi deadline, status bar menampilkan **Sisa waktu m:ss** (diperbarui tiap ≤15 detik) dan di deadline menjalankan `FinishAuto`.
- `vba/ThisWorkbook.txt`: kode yang ditempel di modul `ThisWorkbook` (`Workbook_Open`/`Workbook_Activate` → mulai timer, `Workbook_BeforeClose` → hentikan timer).

Tidak perlu **Abandon** percobaan lama: file v1 yang sudah diunduh tetap dinilai dengan sidik jari v1.

### 1. Siapkan file

1. Dari branch kerja di GitHub, unduh (tombol **Download raw file**, jangan copy-paste isi `.bas`): `assets/templates/exam.v1.xlsm`, `assets/templates/vba/modFinish.bas`, `assets/templates/vba/modTimer.bas`, `assets/templates/vba/ThisWorkbook.txt`.
2. Klik kanan `exam.v1.xlsm` → **Properties → General**, centang **Unblock** → **OK**. Ganti nama file menjadi `exam.v2.xlsm` (salinan; file v1 asli tidak dipakai lagi).
3. Buka `exam.v2.xlsm` di Excel 2021. Bila ada bar **Enable Content**, klik.

### 2. Ganti `modFinish`, impor `modTimer`

1. **Alt+F11**. Di panel **Project**, buka **Modules** di bawah `VBAProject (exam.v2.xlsm)`, klik kanan `modFinish` → **Remove modFinish…** → **No** (tidak perlu export).
2. Pilih `VBAProject (exam.v2.xlsm)` → **File → Import File…** → `modFinish.bas` (yang baru) → **Open**.
3. **File → Import File…** lagi → `modTimer.bas` → **Open**. Folder **Modules** kini berisi `modFinish` dan `modTimer`.

### 3. Tempel kode `ThisWorkbook`

1. Di folder **Microsoft Excel Objects**, klik dua kali **ThisWorkbook**. Jendela kodenya harus kosong (bila ada `Option Explicit`, hapus juga).
2. Buka `ThisWorkbook.txt` di Notepad, **Ctrl+A**, **Ctrl+C**, lalu klik di jendela kode ThisWorkbook dan **Ctrl+V**. Jangan mengetik apa pun lagi.
3. **Debug → Compile VBAProject**. Tidak boleh ada pesan error; bila ada, salin teksnya ke chat dan berhenti.
4. Jangan memberi password pada VBA project. Tutup Visual Basic Editor.

### 4. Property keempat `WHE_DeadlineUtc`

1. **File → Info → Properties → Advanced Properties → Custom**.
2. Name `WHE_DeadlineUtc`, Type `Text`, Value `TEMPLATE` → **Add** → **OK**.
3. Daftar kini berisi tepat empat property, semua bernilai `TEMPLATE`: `WHE_AttemptToken`, `WHE_ServerUrl`, `WHE_TemplateVersion`, `WHE_DeadlineUtc`.

### 5. Uji cepat

1. Klik tombol **Finish** → MsgBox "File ini tidak berisi data ujian yang lengkap." (tombol masih terhubung ke `Finish`). Bila "Cannot run the macro", klik kanan tombol → **Assign Macro** → `Finish` → **OK**.
2. Status bar kiri bawah **tidak** menampilkan "Sisa waktu" (deadline masih `TEMPLATE`, timer diam).
3. **Alt+F8**: daftar macro hanya berisi `Finish` (`FinishAuto` sengaja tersembunyi). `StartTimer`, `StopTimer`, `Tick` boleh ikut tampil; jangan dijalankan.

### 6. Simpan dan kirim

1. Klik sel **A1** di sheet `Instructions`. **Ctrl+S** (format `.xlsm`). Tutup Excel.
2. Unggah `exam.v2.xlsm` ke `assets/templates/` di branch kerja (seperti [Mengirim template ke repo](#mengirim-template-ke-repo)), lalu beri tahu agent. Agent menjalankan `node scripts/spike-s1.ts --template assets/templates/exam.v2.xlsm`, menambah entri `2` di `src/adapters/workbook/templates.ts` (pin `modFinish`, `modTimer`, `ThisWorkbook`) dan mengubah `CURRENT_TEMPLATE_VERSION` menjadi `2`. Sebelum itu `templates.test.ts` sengaja gagal ("file v2 ada tanpa entri").

### 7. Cek timer di laptop (Preview)

Sejak 7.4 Ujian Akhir punya konten dan Start `UA` terbuka setelah Test L09 lulus; file `UA` membawa deadline dari database dan tiga sheet data yang ditambahkan server (Produksi, Downtime, Master Mesin; template sendiri tetap hanya berisi Instructions dan Data). Langkah di bawah (dari 7.3) menguji timer dengan file soal biasa yang deadline-nya diisi tangan (property tidak ikut sidik jari VBA, jadi file tetap diterima); uji dengan `UA` asli ada di `_bmad-output/initiative-excel-practice/epic-ujian-akhir/ujian-akhir-fixture-panduan.md` › 0:

1. Matikan Vercel Authentication di Preview selama uji (lihat catatan Preview di bawah). Di Preview branch kerja, **Start** Level 1 · Practice 1, simpan file di folder kerja **non-trusted** dan **jangan** buka dulu.
2. Hitung jam UTC sekarang + 3 menit (WIB − 7 jam), misalnya `2026-12-09T03:15:00Z`. Buka file dengan macro mati (folder non-trusted: klik **Enable Editing** bila diminta, tapi **jangan** klik **Enable Content**), **File → Info → Properties → Advanced Properties → Custom**, pilih `WHE_DeadlineUtc`, isi Value tadi → **Modify** → **OK**, **Ctrl+S**, tutup.
3. Pindahkan file ke folder Trusted Location (atau Unblock) dan buka. Status bar: **Sisa waktu 2:5x**, terus turun.
4. Diamkan. Di deadline file tersimpan, terkirim tanpa kotak pesan, lalu tertutup (Excel ikut tertutup bila tidak ada workbook lain). Web menampilkan hasil penilaian.
5. Ulangi dengan Practice lain, tapi cabut Wi-Fi sebelum deadline: kotak "File belum terkirim…" muncul dan workbook tetap terbuka.
6. Kirim hasil 4–5 ke chat. Penolakan `TIME_LIMIT_PASSED` (kiriman setelah deadline+30 s) baru bisa diuji end-to-end setelah item `UA` punya konten (7.4); kode itu sudah dites di server (7.2) dan teksnya dicek `modfinish-source.test.ts`.

## Mengganti `modFinish` di `exam.v1.xlsm`

**v1 dirilis 2026-11-09** (story 2.12, setelah uji end-to-end di Production): `exam.v1.xlsm` tidak pernah diubah lagi. `templates.ts` mencatat `released` dengan SHA-256 seluruh file, dan `templates.test.ts` gagal ("released — ship exam.v2.xlsm") bila byte file berubah. Sejak itu prosedur di bawah dipakai untuk membuat `exam.v2.xlsm`: mulai dari salinan `exam.v1.xlsm` yang disimpan dengan nama `exam.v2.xlsm`, ganti modul seperti langkah 1–4, unggah sebagai file baru, lalu agent menambah entri registry v2 (sidik jari dari `node scripts/spike-s1.ts --template assets/templates/exam.v2.xlsm`) sebelum v2 menjadi `CURRENT_TEMPLATE_VERSION`. Entri dan file v1 dibiarkan apa adanya. Teks di bawah adalah riwayat saat v1 belum dirilis.

Prosedur ini dipakai setiap kali `vba/modFinish.bas` berubah selagi v1 belum dirilis: spike S3 (Finish mulai mengirim file) dan story 2.9 (Finish menyimpan workbook, menampilkan satu pesan per kode jawaban server, lalu menutup workbook bila file diterima). Versi template tetap v1, jadi file `exam.v1.xlsm` yang sama diubah di tempat. Selain modul, tidak ada yang diubah: sheet, sel, tombol, dan custom property dibiarkan. Setelah v1 dirilis, perubahan modul menjadi template baru `exam.v2.xlsm` (spine AD-4).

Mengganti modul membuat file dari percobaan lama yang masih terbuka ditolak dengan `IDENTITY_ALTERED`, jadi **Abandon** dulu percobaan yang masih terbuka di Dashboard.

**Uji di Preview:** bila file dibuat oleh deployment Preview (`WHE_ServerUrl` alamat Preview), Vercel Authentication (Project Settings › Deployment Protection) mengalihkan POST macro ke halaman login Vercel. Macro lalu melapor "File belum terkirim…" dengan "Detail: HTTP 200", dan tidak ada log function di Vercel. Matikan Vercel Authentication selama uji laptop di Preview (macro tidak bisa mengirim header bypass), lalu nyalakan lagi sesudahnya. Production tidak terdampak.

### 1. Siapkan file

1. Unduh `assets/templates/exam.v1.xlsm` dan `assets/templates/vba/modFinish.bas` dari branch kerja di GitHub (buka filenya, tombol **Download raw file**). Jangan menyalin isi `.bas` lewat copy-paste.
2. Klik kanan `exam.v1.xlsm` → **Properties → General**, centang **Unblock** → **OK** (atau simpan di Trusted Location).
3. Buka `exam.v1.xlsm` di Excel 2021. Bila ada bar **Enable Content**, klik.

### 2. Ganti modul

1. Tekan **Alt+F11** (Visual Basic Editor).
2. Di panel **Project**, buka folder **Modules** di bawah `VBAProject (exam.v1.xlsm)`, klik kanan `modFinish` → **Remove modFinish…**. Pertanyaan "export before removing?" dijawab **No**.
3. Pilih `VBAProject (exam.v1.xlsm)`, lalu **File → Import File…** → pilih `modFinish.bas` yang baru diunduh → **Open**. Modul `modFinish` muncul lagi di folder **Modules**.
4. **Debug → Compile VBAProject**. Tidak boleh muncul pesan error. Bila muncul, salin teksnya ke chat dan berhenti di sini.
5. Jangan mengetik apa pun di jendela kode dan jangan memberi password pada VBA project. Tutup Visual Basic Editor.

### 3. Periksa tombol dan property

1. Klik kanan tombol **Finish** → **Assign Macro**. `Finish` harus terpilih; bila tidak, pilih `Finish` → **OK**. Klik sel lain.
2. Klik tombol **Finish**. MsgBox harus menampilkan "File ini tidak berisi data ujian yang lengkap." (property masih `TEMPLATE`, jadi workbook tidak disimpan dan tidak ada yang dikirim).
3. **File → Info → Properties → Advanced Properties → Custom**: tiga property `WHE_*` masih ada dengan nilai `TEMPLATE`. Tutup dialog tanpa mengubah apa pun.

### 4. Simpan dan kirim

1. Klik sel **A1** di sheet `Instructions`.
2. **Ctrl+S** (tetap `exam.v1.xlsm`, format `.xlsm`). Tutup Excel.
3. Unggah `exam.v1.xlsm` ke `assets/templates/` di branch kerja yang sama, seperti di [Mengirim template ke repo](#mengirim-template-ke-repo), lalu beri tahu agent. Orchestrator menghitung ulang sidik jari registry v1 (`node scripts/spike-s1.ts --template assets/templates/exam.v1.xlsm`), meng-commit template baru beserta sidik jari itu ke branch kerja, dan memberi tahu bila Preview branch itu siap. Perubahan ini sampai ke Production lewat PR berikutnya dari branch kerja ke `main`.

### 5. Buat ulang fixture `s3-excel2021.xlsm`

Fixture `src/adapters/workbook/__fixtures__/s3-excel2021.xlsm` adalah salinan v1 yang disimpan Excel setelah ditambah sheet dan dibuka VBA editor-nya. Setelah modul diganti, fixture lama tidak cocok lagi dengan v1, jadi dibuat ulang dari template baru dengan nama dan path yang sama.

1. Di Preview branch kerja, **Start** Level 1 · Practice 1, simpan file ke folder kerja, lalu buka di Excel 2021 (**Unblock** atau Trusted Location seperti di atas; bila ada bar **Enable Content**, klik).
2. Klik **+** di sebelah tab sheet untuk menambah satu sheet baru (biarkan namanya).
3. Tekan **Alt+F11**, klik dua kali `modFinish` agar kodenya tampil, jangan mengetik apa pun, lalu tutup Visual Basic Editor.
4. **File → Save As → Browse**, pilih folder **lain** dari folder kerja, **Save as type** `Excel Macro-Enabled Workbook (*.xlsm)`, nama file `s3-excel2021.xlsm` → **Save**. Tutup Excel.
5. Jangan klik **Finish** di file `s3-excel2021.xlsm`: Finish menyimpan file itu lagi, mengirimnya, lalu menutupnya, sehingga fixture bukan lagi salinan yang hanya disimpan Excel, dan percobaannya berubah menjadi `received`. Unggah `s3-excel2021.xlsm` ke `src/adapters/workbook/__fixtures__/` di branch kerja (**Add file → Upload files**, **Commit directly to the … branch**, bukan `main`), lalu beri tahu agent.

File percobaan di folder kerja tetap bisa dipakai untuk menguji **Finish** (file itu tidak ikut diubah oleh Save As). Setelah selesai menguji, **Abandon** percobaan itu di Dashboard supaya Start berikutnya tidak terkunci. Token di dalam fixture lalu milik percobaan dev yang sudah di-abandon: fixture hanya dipakai tes sidik jari, dan bila dikirim server menolaknya dengan `ATTEMPT_CLOSED`.

## Menguji Finish di laptop (spike S3)

Catatan riwayat: bagian ini menguji `modFinish` versi S3. Sejak story 2.9 pesannya mengikuti `macroMessages` di `src/messages/id.ts` (misalnya "File terkirim! Hasilnya muncul di web, ya."), workbook disimpan sebelum dikirim dan ditutup bila diterima, dan fixture dibuat ulang lewat langkah 5 di atas.

Mulai setelah agent memberi tahu bahwa endpoint sudah ada di Production dan mengirim file `spike-s1-….xlsm`.

### 1. Siapkan file

1. Simpan file ke folder Trusted Location, atau klik kanan file → **Properties → General**, centang **Unblock** → **OK**.
2. Buka di Excel 2021. Bila ada bar **Enable Content**, klik.

### 2. Kirim online

1. Pastikan laptop terhubung ke internet.
2. Klik **Finish**. MsgBox harus menampilkan "Terkirim. Server menerima file ini." dan "Ukuran file: … byte".
3. Tekan **Ctrl+C** saat MsgBox terbuka, tempel ke chat, lalu **OK**. Agent mencocokkan ukuran dan `tokenSha256` dengan log Production.

Bila MsgBox menampilkan "Server menolak file ini.", salin juga isinya (berisi **Kode**). Bila menampilkan "Gagal …", salin teks **Detail**-nya.

### 3. Tambah sheet dan buka VBA editor, lalu kirim lagi

1. Klik **+** di sebelah tab sheet untuk menambah sheet baru (biarkan namanya).
2. Tekan **Alt+F11**, klik dua kali `modFinish` agar kodenya tampil, jangan mengetik apa pun, lalu tutup Visual Basic Editor.
3. Kembali ke sheet `Instructions`, klik **Finish**. MsgBox harus menampilkan "Terkirim." lagi. Salin dengan **Ctrl+C** dan tempel ke chat.
4. **File → Save As → Browse**, **Save as type** `Excel Macro-Enabled Workbook (*.xlsm)`, nama file `s3-excel2021.xlsm` → **Save**. File ini menjadi fixture salinan simpanan Excel untuk registry v1.

### 4. Kirim tanpa jaringan

1. Matikan Wi-Fi (atau nyalakan Airplane mode) dan cabut kabel LAN bila ada.
2. Klik **Finish**. MsgBox harus menampilkan "Gagal mengirim file ke server." dan workbook tetap terbuka. Salin isinya ke chat, lalu **OK**.
3. Ketik `%TEMP%` di address bar File Explorer: tidak boleh ada file `whe-finish-….xlsm` yang tertinggal.
4. Nyalakan lagi jaringan. Tutup Excel **tanpa** menyimpan (file `s3-excel2021.xlsm` sudah tersimpan di langkah 3).

### 5. Kirim fixture

Unggah `s3-excel2021.xlsm` ke `src/adapters/workbook/__fixtures__/` di branch kerja spike ini (**Add file → Upload files**, **Commit directly to the … branch**, bukan `main`), lalu beri tahu agent.
