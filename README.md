# Teknologi Manufaktur: Web Pembelajaran 3D Interaktif

Media pembelajaran mata kuliah **Teknologi Manufaktur (MS702)**, D3 Teknik Mesin.
Mahasiswa dapat memutar model 3D mesin perkakas, mengklik komponennya, melihat
animasi cara kerja, menghitung parameter pemesinan, dan mengerjakan kuis.

## Isi situs (13 halaman, mengikuti RPS)

| Pertemuan | Halaman | Model & animasi |
|---|---|---|
| 1 | Mesin Gergaji (band saw) | stock setup, cutting |
| 2 | Kerja Bangku | menjepit, menggores, menggergaji, mengikir, menitik |
| 1 | Mesin Bubut | facing, turning, tailstock |
| 3 | Mesin Frais (vertikal & horizontal) | gerak X-Y-Z, slot milling, slab milling |
| 3 | Mesin Drill | pengeboran tembus, tinggi meja |
| 3 | Mesin Gerinda (datar & duduk) | surface grinding, mengasah pahat |
| 4 | Finishing & Pengukuran | jangka sorong, mikrometer, run-out + latihan membaca skala |
| 5–6, 10–11 | Mesin CNC (milling & turning) | program G-code berjalan bersama animasi |
| 7, 9 | 3D Printing (FDM) | homing, cetak lapis demi lapis + G-code |
| 12 | Laser Cutting | muat pelat, memotong kontur, ambil potongan |
| 13 | Injection Molding | satu siklus injeksi lengkap |
| 14–15 | Wire Cut & EDM Sinker | memotong kontur, membentuk rongga |

Setiap halaman berisi: model 3D (klik komponen untuk penjelasan), animasi cara kerja,
materi, K3, langkah kerja, kuis 3D, kuis pilihan ganda (urutan pilihan diacak),
dan glosarium. Beberapa halaman memiliki kalkulator.

## Bengkel Quest: lapisan gamifikasi (XP, badge, boss)

Gaya belajar meniru proyek mikrokredensial las (MataLas): setiap aksi memberi XP,
XP menaikkan pangkat, dan misi tuntas membuka badge. Tanpa login; progres
disimpan di `localStorage` browser masing-masing mahasiswa (kunci `bengkelquest-v1`).

| Halaman | Isi |
|---|---|
| `index.html` (Peta Misi) | kartu pemain, jalur pangkat, 16 misi per babak sesuai RPS, misi "NEXT" |
| `safety.html` (Misi 00) | game K3 geser kartu aman/bahaya, badge Safety First (≥ 90%) |
| `cnc-lab.html` | simulator CNC milling (dari repo CNC-simulator) mode pemula: 6 level G-code + mode bebas, Mode Pro membuka panel FANUC |
| `boss.html?b=uts` / `?b=uas` | boss battle: HP boss, 3 nyawa, timer, critical hit, soal dari kuis semua mesin terkait |
| `mesin-edm.html#lab` | Lab EDM: pilih proses, ukuran elektroda sinker, offset kawat wire cut, tuning pulsa (badge Spark Engineer) |
| `mesin-frais.html#lab` | Lab Frais Vertikal: pilih cutter, setting rpm + tuas mesin + feed, up vs down milling, cari tepi dengan edge finder & DRO (badge Milling Ace) |
| `mesin-bubut.html#lab` | Lab Bubut: pilih pahat, setting rpm + tabel headstock + waktu pemesinan, makan diameter pakai dial cross slide sampai masuk toleransi, hitung tirus compound/offset tailstock (badge Lathe Setter) |
| `injection-molding.html#lab` | Lab Injection Molding "Defect Doctor": kenali cacat dari sampel QC, hitung gaya jepit + pilih tonase mesin, tuning suhu/tekanan/holding/cooling sampai produk OK dan siklus masuk target, hitung waktu siklus & produksi (badge Defect Doctor) |
| `mesin-gerinda.html#lab` | Lab Gerinda Datar: pilih roda dari kodenya, cek batas putaran roda (K3), gerinda ke ukuran ±0,005 dengan downfeed + spark out + mikrometer, rencana pass dan cross feed (badge Precision Grinder) |
| `mesin-drill.html#lab` | Lab Drill "Hole Master": susun urutan proses lubang (center drill, pilot, reamer, tap, counterbore, countersink), tap drill + putaran mesin, bor lubang dalam dengan peck drilling + coolant, QC lubang H7 (badge Hole Master) |
| `mesin-gergaji.html#lab` | Lab Gergaji Pita "Cut Planner": cek TPI (gigi bersinggungan 3–24), blade speed + luas + waktu potong, rencana bakalan dengan kerf, setting down feed sambil membaca warna geram (badge Cut Planner) |
| `arena.html` | time attack 60 detik, XP berulang, rekor pribadi |
| `klasemen.html` | untuk dosen: tempel `Nama, KODE`, verifikasi kode skor, unduh CSV |

Sumber XP di halaman mesin: klik komponen (+5), animasi (+15), Simulasi Lengkap (+50),
Kuis 3D ≥ 8 (+60), kalkulator (+20), jawaban kuis benar (+10), kuis ≥ 80 (+100 dan badge misi),
membaca bagian materi (+5). Kotak "Misi kamu di sini" menampilkan daftar tugas per halaman.

Pangkat: Anak Baru Bengkel (0) → Operator Junior (500) → Operator (1500) → Machinist (3000)
→ CNC Programmer (4500) → Master Manufaktur (6500).

Kode skor (`TM-…`) berisi XP, jumlah badge, dan tanggal, ditandatangani dengan hash
nama. Ini mencegah salah ketik dan pengubahan iseng, bukan pengamanan tingkat ujian.
Daftar misi, badge, dan pangkat ada di `site/assets/js/xp.js`; level CNC Lab di
`site/assets/js/cnc-quest.js`; Lab per mesin di `site/assets/js/lab-*.js` (kerangka bersama `lab-core.js`); kartu K3 di `site/assets/js/safety.js`.

Hosting: lihat **[PANDUAN-HOSTING.md](PANDUAN-HOSTING.md)**.

## Struktur folder

```
site/                     <- folder yang diunggah ke hosting
  index.html              beranda
  mesin-bubut.html        halaman mesin bubut
  mesin-frais.html        halaman mesin frais (pilihan vertikal / horizontal)
  mesin-gergaji.html      halaman mesin gergaji pita (band saw)
  kerja-bangku.html       halaman kerja bangku (perkakas tangan)
  mesin-drill.html        halaman mesin drill duduk
  mesin-gerinda.html      halaman mesin gerinda (pilihan datar / duduk)
  mesin-cnc.html          halaman mesin CNC (pilihan milling / turning)
  printer-3d.html, laser-cutting.html, injection-molding.html
  mesin-edm.html          halaman wire cut & EDM sinker
  finishing.html          halaman finishing & pengukuran (dengan latihan membaca skala)
  assets/
    css/style.css
    js/viewer.js          viewer 3D (Three.js): orbit, klik komponen, animasi
    js/page-mesin.js      UI halaman: panel komponen, animasi, kuis, kalkulator
    js/data/mesin-bubut.js   SEMUA TEKS materi mesin bubut (mudah diedit)
    js/data/mesin-frais.js   SEMUA TEKS materi mesin frais (kedua tipe)
    js/data/*.js          SEMUA TEKS materi, satu file per halaman (mudah diedit)
    models/*.glb          model 3D hasil ekspor Blender
    img/                  gambar thumbnail
  vendor/three/           pustaka Three.js r170 (disertakan, tidak perlu internet/CDN)
blender/
  mesin_bubut.py          skrip pembuat model mesin bubut + animasi
  frais_vertikal.py       skrip mesin frais vertikal
  frais_horizontal.py     skrip mesin frais horizontal
  band_saw.py             skrip mesin gergaji pita
  kerja_bangku.py         skrip meja kerja, ragum, dan perkakas tangan
  mesin_drill.py          skrip mesin drill duduk
  gerinda_datar.py, gerinda_duduk.py   skrip mesin gerinda
  cnc_milling.py, cnc_turning.py       skrip mesin CNC
  printer_3d.py, laser_cutting.py, injection_molding.py
  wire_cut.py, edm_sinker.py
  alat_ukur.py            skrip alat ukur & finishing
  common.py, frais_common.py   fungsi bersama (geometri, material, animasi)
  *.blend                 file Blender hasil skrip (bisa dibuka/diedit)
```

## Mengedit materi

Semua teks (nama dan fungsi komponen, keterangan animasi, soal kuis, tabel cutting
speed) ada di `site/assets/js/data/` (satu file per mesin). Kunci pada `components` harus
sama dengan nama objek di Blender.

## Mengedit model 3D

1. Buka `blender/mesin_bubut.blend` di Blender (versi 4.2 atau lebih baru).
2. Setiap komponen adalah objek terpisah, misalnya `Headstock`, `Chuck`, atau `Cross_Slide`.
   Jangan mengganti nama objek tanpa mengubah kunci di file data.
3. Animasi disimpan sebagai **NLA track**. Nama track = nama klip yang dipakai web:
   - Mesin bubut: `Spindle_Rotation`, `Facing`, `Turning`, `Tailstock_Quill`
   - Frais vertikal: `Spindle_Rotation`, `Axis_XYZ`, `Quill_Feed`, `Slot_Milling`
   - Frais horizontal: `Spindle_Rotation`, `Axis_XYZ`, `Slab_Milling`
   - Band saw: `Spindle_Rotation` + `Spindle_Rotation_Teeth` (roda & gigi pita), `Stock_Setup`, `Cutting`
   - Kerja bangku: `Vise_Clamp`, `Marking`, `Sawing`, `Filing`, `Punching`
   - Mesin drill: `Spindle_Rotation`, `Drilling`, `Table_Height`
   - Gerinda datar: `Spindle_Rotation`, `Chuck_On`, `Surface_Grinding`
   - Gerinda duduk: `Spindle_Rotation`, `Tool_Sharpening`
   - CNC milling: `Spindle_Rotation`, `Door`, `Tool_Change`, `Slot_Program`
   - CNC turning: `Spindle_Rotation`, `Door`, `Chuck_Clamp`, `Turret_Index`, `Turning_Program`

   - 3D printer: `Homing`, `Printing`
   - Laser cutting: `Load_Sheet`, `Cutting`, `Part_Removal`
   - Injection molding: `Injection_Cycle`, `Safety_Gate`
   - Wire cut: `Spindle_Rotation` + `Spindle_Rotation_Wire`, `Tank_Fill`, `Wire_Cutting`
   - EDM sinker: `Tank_Fill`, `EDM_Sinking`
   - Alat ukur: `Caliper_Measure`, `Micrometer_Measure`, `Runout_Check`

   Untuk animasi program CNC, isi `program` di file data berupa daftar baris G-code
   beserta waktu mulainya (detik). Baris yang sedang dijalankan disorot di panel program.
   Semua klip yang namanya diawali `Spindle_Rotation` diputar bersama sebagai gerak
   utama mesin (spindle / pita). Frame 0 setiap klip harus sama dengan posisi diam
   model, karena exporter glTF memakai frame 0 sebagai posisi awal.
4. Ekspor: *File → Export → glTF 2.0*, format **GLB**, centang *Animation*, mode
   *NLA Tracks*. Simpan dengan nama yang sama di `site/assets/models/`.

Model juga dapat dibuat ulang sepenuhnya dari skrip:

```bash
blender -b -P blender/mesin_bubut.py
```

```bash
blender -b -P blender/frais_vertikal.py
```

```bash
blender -b -P blender/frais_horizontal.py
```

```bash
blender -b -P blender/band_saw.py
```

Skrip lain dijalankan dengan cara yang sama (`kerja_bangku.py`, `mesin_drill.py`,
`gerinda_datar.py`, `gerinda_duduk.py`).

Hasil akhir sebuah animasi (bahan terbuang, garis gores, potongan jatuh, dll.) tetap
terlihat sampai benda kerja baru dipasang (animasi bertanda `fresh` di file data)
atau tombol Reset ditekan.

## Menjalankan di komputer sendiri

Halaman harus dibuka melalui web server, bukan dengan klik dua kali file HTML,
karena browser memblokir pemuatan model dari `file://`.

```bash
cd site && python3 -m http.server 8000
```

Lalu buka <http://localhost:8000>.

## Hosting

Unggah **isi folder `site/`** ke hosting statis. Panduan lengkap dan daftar pemeriksaan
ada di [PANDUAN-HOSTING.md](PANDUAN-HOSTING.md). Paket ZIP dapat dibuat dengan:

```bash
cd site && zip -qr -9 ../dist/teknologi-manufaktur-site.zip .
```
