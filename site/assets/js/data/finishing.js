// Konten pembelajaran Finishing & Pengukuran (Pertemuan 4).
// Kunci pada `components` HARUS sama dengan nama objek di file Blender/GLB.

export const machine = {
  id: 'finishing',
  title: 'Finishing & Pengukuran',
  subtitle: 'Finishing & Inspection',
  model: 'assets/models/alat_ukur.glb',
  home: { focus: 'Surface_Plate', dir: [0.5, 0.75, 1], dist: 0.75 },
};

export const groups = [
  { title: 'Alat Ukur', keys: ['Vernier_Caliper', 'Caliper_Slider', 'Micrometer', 'Micrometer_Thimble', 'Dial_Indicator', 'Dial_Needle', 'Magnetic_Stand', 'Roughness_Tester'] },
  { title: 'Alat Bantu', keys: ['Surface_Plate', 'V_Blocks', 'Workbench'] },
  { title: 'Alat Finishing', keys: ['Deburring_Tool', 'Needle_Files', 'Abrasive_Paper'] },
  { title: 'Benda Kerja', keys: ['Shaft'] },
];

export const components = {
  Vernier_Caliper: { name: 'Vernier Caliper', alias: 'Jangka sorong', desc: 'Alat ukur serbaguna untuk dimensi luar (rahang bawah), dalam (rahang atas), dan kedalaman (batang ujung). Ketelitian 0,05 atau 0,02 mm (nonius), atau 0,01 mm untuk versi digital.', tip: 'Tutup rahang dan pastikan menunjuk nol sebelum mengukur. Tekan ringan dan jaga rahang tegak lurus benda kerja.' },
  Caliper_Slider: { name: 'Sliding Jaw & Vernier', alias: 'Rahang geser & skala nonius', desc: 'Rahang yang digeser dengan ibu jari. Skala nonius pada rahang ini memberi pembacaan pecahan milimeter. Sekrup pengunci menahan posisi rahang.' },
  Micrometer: { name: 'Outside Micrometer', alias: 'Mikrometer luar', desc: 'Alat ukur diameter atau tebal dengan ketelitian 0,01 mm (ada versi 0,001 mm). Rentang setiap mikrometer 25 mm (0–25, 25–50, dst.). Terdiri atas rangka C, anvil, spindle, sleeve berskala, thimble, ratchet, dan pengunci.', tip: 'Pegang rangka pada bagian berlapis isolator agar panas tangan tidak memuaikan rangka. Simpan dengan anvil dan spindle sedikit terbuka.' },
  Micrometer_Thimble: { name: 'Thimble & Ratchet', alias: 'Thimble & ratchet', desc: 'Satu putaran thimble menggeser spindle 0,5 mm. Keliling thimble dibagi 50 garis, sehingga 1 garis = 0,01 mm. Ratchet berbunyi "klik" saat tekanan ukur cukup, agar tekanan selalu sama.' },
  Dial_Indicator: { name: 'Dial Indicator', alias: 'Jam ukur', desc: 'Mengukur penyimpangan (bukan ukuran mutlak), misalnya kerataan, kesejajaran, atau run-out (kebulatan putar). Ketelitian umumnya 0,01 mm per garis.' },
  Dial_Needle: { name: 'Dial Needle', alias: 'Jarum dial', desc: 'Jarum bergerak ketika contact point terdorong. Selisih simpangan terbesar dan terkecil (TIR, total indicator reading) menunjukkan besar penyimpangan.' },
  Magnetic_Stand: { name: 'Magnetic Stand', alias: 'Dudukan magnet', desc: 'Dudukan dial indicator dengan alas magnet yang dapat diaktifkan dengan tombol, serta lengan yang dapat diatur posisinya.' },
  Roughness_Tester: { name: 'Surface Roughness Tester', alias: 'Alat ukur kekasaran', desc: 'Jarum (stylus) ditarik di atas permukaan untuk mengukur kekasaran, misalnya Ra dalam µm.' },
  Surface_Plate: { name: 'Surface Plate', alias: 'Meja rata granit', desc: 'Bidang acuan yang sangat rata untuk pengukuran dan pemeriksaan.', tip: 'Jaga tetap bersih dan tutup setelah dipakai. Jangan meletakkan benda berat atau memukul di atasnya.' },
  V_Blocks: { name: 'V-Blocks', alias: 'Blok V', desc: 'Penumpu benda kerja silindris agar posisinya stabil dan sumbunya sejajar surface plate.' },
  Workbench: { name: 'Workbench', alias: 'Meja kerja', desc: 'Meja tempat surface plate dan alat ukur diletakkan.' },
  Deburring_Tool: { name: 'Deburring Tool', alias: 'Alat pembuang bram', desc: 'Pisau berputar untuk menghilangkan bram (burr) di tepi lubang dan sisi benda kerja dengan cepat dan rapi.' },
  Needle_Files: { name: 'Needle Files', alias: 'Kikir jarum', desc: 'Kikir kecil dengan berbagai penampang untuk merapikan sudut, alur, dan lubang kecil.' },
  Abrasive_Paper: { name: 'Abrasive Paper', alias: 'Kertas amplas', desc: 'Untuk menghaluskan permukaan secara bertahap dari grit kasar ke halus (mis. 240, 400, lalu 800). Jangan mengamplas bidang yang harus presisi ukurannya.' },
  Shaft: { name: 'Turned Shaft', alias: 'Poros hasil bubut', desc: 'Contoh hasil Job 1: poros Ø30 mm. Diameternya diperiksa dengan jangka sorong dan mikrometer, lalu kebulatan putarnya (run-out) dengan dial indicator.' },
};

export const operations = {
  Caliper_Measure: {
    label: 'Ukur dengan Jangka Sorong',
    noSpindle: true,
    focus: 'Shaft',
    view: [-0.6, 0.45, 1],
    dist: 0.32,
    steps: [
      { t: 0, text: 'Rahang dibuka sedikit lebih besar dari benda kerja, lalu benda kerja diletakkan sedalam mungkin di antara rahang.' },
      { t: 1.5, text: 'Rahang geser didorong dengan ibu jari sampai menyentuh benda kerja dengan tekanan ringan. Rahang dijaga tegak lurus sumbu poros.' },
      { t: 2.0, text: 'Kunci rahang, lalu baca skala. Contoh hasil: 29,98 mm (ketelitian 0,02 mm).' },
      { t: 3.5, text: 'Rahang dibuka kembali. Ulangi di beberapa posisi dan arah untuk memeriksa kebulatan.' },
    ],
  },
  Micrometer_Measure: {
    label: 'Ukur dengan Mikrometer',
    noSpindle: true,
    focus: 'Micrometer',
    view: [0.6, 0.4, 1],
    dist: 0.3,
    steps: [
      { t: 0, text: 'Thimble diputar sehingga spindle maju mendekati benda kerja.' },
      { t: 2.5, text: 'Menjelang menyentuh, putar ratchet sampai berbunyi klik 2–3 kali agar tekanan ukur konsisten.' },
      { t: 2.75, text: 'Baca skala sleeve dan thimble. Contoh hasil: 29,98 mm (ketelitian 0,01 mm).' },
      { t: 4.0, text: 'Spindle dibuka kembali. Jangan menarik mikrometer dari benda kerja dalam keadaan terkunci.' },
    ],
  },
  Runout_Check: {
    label: 'Periksa Run-out',
    noSpindle: true,
    focus: 'Dial_Indicator',
    view: [0.5, 0.35, 1],
    dist: 0.28,
    steps: [
      { t: 0, text: 'Contact point dial indicator diletakkan tegak lurus di atas poros dengan sedikit tekanan awal, lalu jarum dinolkan.' },
      { t: 1.0, text: 'Poros diputar perlahan di atas V-block. Jarum bergerak naik-turun mengikuti ketidakbulatan dan eksentrisitas poros.' },
      { t: 5.0, text: 'Selisih penunjukan terbesar dan terkecil adalah run-out (TIR), misalnya 0,03 mm. Bandingkan dengan toleransi pada gambar kerja.' },
    ],
  },
};

export const sequence = {
  label: 'Simulasi Lengkap',
  spindleFirst: false,
  start: 'Persiapan: benda kerja dibersihkan dari geram dan bram, dibiarkan dingin, lalu alat ukur diperiksa titik nolnya.',
  focus: 'Shaft',
  view: [0.2, 0.6, 1],
  dist: 0.45,
  ops: [
    { op: 'Caliper_Measure', prefix: 'Langkah 1/3 · ' },
    { op: 'Micrometer_Measure', prefix: 'Langkah 2/3 · ' },
    { op: 'Runout_Check', prefix: 'Langkah 3/3 · ' },
  ],
  end: 'Selesai. Semua hasil ukur dicatat di lembar pemeriksaan (inspection sheet) dan dibandingkan dengan toleransi gambar kerja.',
};

export const quiz = [
  {
    q: 'Jangka sorong 0,02 mm: skala utama menunjukkan 24 mm dan garis nonius ke-23 segaris. Hasil pengukurannya adalah…',
    options: ['24,23 mm', '24,46 mm', '24,46 cm', '26,3 mm'],
    answer: 1,
    explain: 'Hasil = 24 + 23 × 0,02 = 24,46 mm.',
  },
  {
    q: 'Mikrometer: skala sleeve 12,5 mm terlihat dan garis thimble 37 segaris. Hasilnya adalah…',
    options: ['12,37 mm', '12,87 mm', '12,537 mm', '13,37 mm'],
    answer: 1,
    explain: 'Hasil = 12,5 + 37 × 0,01 = 12,87 mm.',
  },
  {
    q: 'Fungsi ratchet pada mikrometer adalah…',
    options: ['Mengunci spindle', 'Menyamakan tekanan ukur', 'Mengubah satuan', 'Membersihkan anvil'],
    answer: 1,
    explain: 'Ratchet slip pada tekanan tertentu sehingga setiap pengukuran memakai tekanan yang sama.',
  },
  {
    q: 'Dial indicator paling tepat digunakan untuk…',
    options: ['Mengukur panjang 200 mm', 'Mengukur penyimpangan seperti run-out dan kerataan', 'Mengukur sudut', 'Mengukur kekerasan'],
    answer: 1,
    explain: 'Dial indicator membandingkan penyimpangan terhadap titik acuan (pengukuran komparatif).',
  },
  {
    q: 'Ukuran pada gambar Ø30 ± 0,05. Hasil ukur manakah yang DITOLAK?',
    options: ['29,96 mm', '30,04 mm', '30,07 mm', '30,00 mm'],
    answer: 2,
    explain: 'Batas ukuran 29,95–30,05 mm. 30,07 mm melebihi batas atas.',
  },
  {
    q: 'Simbol suaian H7/g6 menunjukkan…',
    options: ['Suaian longgar (clearance fit) sistem lubang dasar', 'Suaian paksa', 'Toleransi geometrik', 'Kekasaran permukaan'],
    answer: 0,
    explain: 'H = lubang dasar, g = poros sedikit lebih kecil, sehingga terbentuk suaian longgar yang presisi (mis. untuk bagian yang meluncur).',
  },
  {
    q: 'Nilai Ra pada kekasaran permukaan menyatakan…',
    options: ['Tinggi puncak tertinggi', 'Rata-rata aritmetik penyimpangan profil dari garis tengah', 'Kekerasan bahan', 'Diameter rata-rata'],
    answer: 1,
    explain: 'Ra (µm) adalah parameter kekasaran yang paling umum. Contoh: N7 = Ra 1,6 µm (hasil bubut/frais halus).',
  },
  {
    q: 'Bram (burr) pada tepi benda kerja sebaiknya…',
    options: ['Dibiarkan', 'Dihilangkan dengan kikir atau deburring tool sebelum diukur dan diserahkan', 'Diampelas sampai ukuran berubah', 'Dicat'],
    answer: 1,
    explain: 'Bram berbahaya (tajam) dan membuat pengukuran tidak akurat.',
  },
  {
    q: 'Mengapa benda kerja sebaiknya dibiarkan dingin sebelum diukur?',
    options: ['Agar warnanya berubah', 'Karena logam memuai saat panas sehingga ukurannya lebih besar', 'Agar lebih keras', 'Tidak ada pengaruh'],
    answer: 1,
    explain: 'Pengukuran presisi mengacu pada suhu 20 °C. Benda kerja yang panas akan terbaca lebih besar.',
  },
  {
    q: 'Kesalahan baca karena posisi mata tidak tegak lurus terhadap skala disebut…',
    options: ['Kesalahan paralaks', 'Kesalahan nol', 'Kesalahan kosinus', 'Kesalahan alat'],
    answer: 0,
    explain: 'Lihat skala tegak lurus. Pada jangka sorong nonius, paralaks sering terjadi.',
  },
];
