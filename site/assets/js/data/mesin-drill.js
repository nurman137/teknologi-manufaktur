// Konten pembelajaran Mesin Drill Duduk (pillar drilling machine).
// Kunci pada `components` HARUS sama dengan nama objek di file Blender/GLB.

export const machine = {
  id: 'mesin-drill',
  title: 'Mesin Drill Duduk',
  subtitle: 'Pillar Drilling Machine',
  model: 'assets/models/mesin_drill.glb',
};

export const groups = [
  { title: 'Rangka', keys: ['Base', 'Column', 'Rack', 'Emergency_Stop', 'Control_Switch'] },
  { title: 'Head & Spindle', keys: ['Head', 'Motor', 'Belt_Guard', 'Quill', 'Feed_Handle', 'Depth_Stop', 'Spindle', 'Drill_Chuck', 'Chuck_Key', 'Drill_Bit'] },
  { title: 'Meja & Pencekaman', keys: ['Table', 'Table_Crank', 'Table_Lock', 'Drill_Vise', 'Workpiece'] },
];

export const components = {
  Base: {
    name: 'Base',
    alias: 'Alas mesin',
    desc: 'Alas dari besi tuang yang menopang kolom dan dibaut ke lantai. Permukaannya memiliki T-slot sehingga dapat dipakai sebagai meja untuk benda kerja yang tinggi.',
  },
  Column: {
    name: 'Column',
    alias: 'Tiang',
    desc: 'Tiang silinder yang menopang head dan menjadi lintasan naik-turun meja.',
  },
  Rack: {
    name: 'Rack',
    alias: 'Batang gigi',
    desc: 'Batang bergigi di sepanjang kolom. Pinion pada engkol meja berkait dengan rack sehingga meja dapat dinaikkan atau diturunkan.',
  },
  Emergency_Stop: {
    name: 'Emergency Stop',
    alias: 'Tombol darurat',
    desc: 'Tombol merah untuk menghentikan mesin seketika dalam keadaan darurat.',
    tip: 'Ketahui letak emergency stop sebelum mulai bekerja.',
  },
  Control_Switch: {
    name: 'Control Switch',
    alias: 'Saklar on/off',
    desc: 'Tombol untuk menyalakan dan mematikan motor. Beberapa mesin juga memiliki saklar arah putaran (forward/reverse) untuk tapping.',
  },
  Head: {
    name: 'Head',
    alias: 'Kepala mesin',
    desc: 'Rumah bagi spindle, quill, dan mekanisme pemakanan (feed). Head dipasang di puncak kolom.',
  },
  Motor: {
    name: 'Motor',
    alias: 'Motor penggerak',
    desc: 'Motor listrik di belakang head yang memutar spindle melalui belt dan puli bertingkat.',
  },
  Belt_Guard: {
    name: 'Belt Guard',
    alias: 'Tutup belt & puli',
    desc: 'Penutup belt dan puli bertingkat. Kecepatan spindle diubah dengan memindahkan belt ke pasangan puli lain sesuai tabel kecepatan.',
    tip: 'Ganti posisi belt hanya ketika mesin mati dan stop kontak dicabut. Tutup kembali sebelum mesin dinyalakan.',
  },
  Quill: {
    name: 'Quill',
    alias: 'Selongsong spindle',
    desc: 'Selongsong yang membawa spindle bergerak naik-turun (feed) saat feed handle diputar. Quill digerakkan oleh rack dan pinion, lalu kembali ke atas oleh pegas.',
  },
  Feed_Handle: {
    name: 'Feed Handle',
    alias: 'Tuas pemakanan',
    desc: 'Tuas berlengan tiga untuk menurunkan quill dan mata bor ke benda kerja. Tekanan yang diberikan menentukan besar pemakanan (feed).',
    tip: 'Kurangi tekanan saat mata bor hampir tembus, agar mata bor tidak tersangkut dan benda kerja tidak ikut berputar.',
  },
  Depth_Stop: {
    name: 'Depth Stop',
    alias: 'Pembatas kedalaman',
    desc: 'Batang berulir dengan mur pengunci dan skala untuk membatasi kedalaman pengeboran, misalnya untuk lubang tidak tembus (blind hole).',
  },
  Spindle: {
    name: 'Spindle',
    alias: 'Poros utama',
    desc: 'Poros yang berputar di dalam quill. Ujungnya memiliki lubang tirus (Morse taper) untuk memasang drill chuck atau mata bor bertangkai tirus.',
  },
  Drill_Chuck: {
    name: 'Drill Chuck',
    alias: 'Cekam bor',
    desc: 'Pencekam mata bor bertangkai lurus dengan tiga rahang yang bergerak bersamaan. Dikencangkan menggunakan chuck key.',
  },
  Chuck_Key: {
    name: 'Chuck Key',
    alias: 'Kunci cekam',
    desc: 'Kunci bergigi untuk mengencangkan dan mengendurkan drill chuck. Setelah dipakai, kunci disimpan di dudukannya.',
    tip: 'K3: jangan pernah meninggalkan chuck key di chuck. Kunci dapat terlempar saat mesin dinyalakan.',
  },
  Drill_Bit: {
    name: 'Twist Drill',
    alias: 'Mata bor spiral',
    desc: 'Alat potong HSS dengan dua sisi potong dan dua alur heliks untuk membuang geram. Sudut ujung standar 118° untuk baja umum. Pada model ini dipakai mata bor Ø10 mm.',
    tip: 'Untuk lubang besar, buat lubang awal (pilot hole) dengan mata bor kecil atau center drill terlebih dahulu.',
  },
  Table: {
    name: 'Table',
    alias: 'Meja mesin',
    desc: 'Meja tempat memasang ragum atau benda kerja. Meja dapat dinaikkan, diturunkan, dan diputar mengelilingi kolom. Slot pada meja dipakai untuk baut pengikat dan sebagai ruang keluarnya mata bor.',
  },
  Table_Crank: {
    name: 'Table Crank',
    alias: 'Engkol meja',
    desc: 'Engkol untuk menaikkan atau menurunkan meja melalui rack dan pinion pada kolom.',
  },
  Table_Lock: {
    name: 'Table Lock',
    alias: 'Pengunci meja',
    desc: 'Tuas untuk mengunci meja pada kolom setelah tingginya diatur.',
    tip: 'Selalu kunci meja sebelum mengebor.',
  },
  Drill_Vise: {
    name: 'Drill Vise',
    alias: 'Ragum bor',
    desc: 'Ragum untuk menjepit benda kerja di atas meja. Benda kerja ditopang parallel bar agar mata bor dapat tembus tanpa mengenai ragum.',
    tip: 'Benda kerja harus dijepit atau diklem, jangan dipegang tangan. Benda kerja yang ikut berputar sangat berbahaya.',
  },
  Workpiece: {
    name: 'Workpiece',
    alias: 'Benda kerja',
    desc: 'Pelat baja 80 × 100 × 25 mm yang dibor tembus Ø10 mm. Setelah dibor, dinding lubang terlihat mengkilap.',
  },
};

export const operations = {
  Spindle_Rotation: {
    label: 'Spindle Rotation',
    steps: [{ t: 0, text: 'Spindle berputar searah jarum jam dilihat dari atas, sehingga mata bor melakukan cutting motion.' }],
  },
  Drilling: {
    label: 'Drilling',
    focus: 'Drill_Vise',
    view: [0.8, 0.35, 1],
    dist: 0.55,
    steps: [
      { t: 0, text: 'Feed handle diputar sehingga quill turun dan mata bor mendekati benda kerja.' },
      { t: 1.5, text: 'Mata bor menyayat benda kerja (feed). Geram keluar melalui alur heliks. Gunakan cairan pendingin pada baja.' },
      { t: 3.4, text: 'Mata bor tembus. Tekanan dikurangi agar mata bor tidak tersangkut.' },
      { t: 4.4, text: 'Quill dinaikkan kembali. Lubang Ø10 mm selesai.' },
    ],
  },
  Table_Height: {
    label: 'Table Height',
    noSpindle: true,
    focus: 'Table',
    view: [0.9, 0.5, 1],
    dist: 1.1,
    steps: [
      { t: 0, text: 'Pengunci meja dibuka, lalu engkol diputar sehingga meja turun di sepanjang kolom (rack & pinion).' },
      { t: 2.0, text: 'Meja dinaikkan kembali. Setelah tinggi sesuai, kunci meja dengan table lock.' },
    ],
  },
};

export const sequence = {
  label: 'Simulasi Lengkap',
  start: 'Langkah 1/2 · Mesin dinyalakan. Mata bor mulai berputar.',
  focus: 'Drill_Vise',
  view: [0.8, 0.35, 1],
  dist: 0.55,
  ops: [{ op: 'Drilling', prefix: 'Langkah 2/2 · ' }],
  end: 'Selesai. Mesin dimatikan. Lubang tembus Ø10 mm telah dibuat.',
};

export const cuttingSpeeds = [
  { material: 'Baja karbon rendah (mild steel)', hss: [20, 30], carbide: [60, 100] },
  { material: 'Baja karbon menengah', hss: [15, 22], carbide: [50, 80] },
  { material: 'Baja tahan karat (stainless)', hss: [8, 15], carbide: [40, 60] },
  { material: 'Besi tuang (cast iron)', hss: [15, 25], carbide: [50, 80] },
  { material: 'Kuningan (brass)', hss: [30, 60], carbide: [100, 150] },
  { material: 'Aluminium', hss: [50, 100], carbide: [150, 300] },
];

export const quiz = [
  {
    q: 'Sudut ujung (point angle) standar mata bor HSS untuk baja umum adalah…',
    options: ['90°', '118°', '135°', '60°'],
    answer: 1,
    explain: '118° adalah sudut standar. Sudut lain dipakai untuk bahan tertentu, misalnya 135° untuk bahan keras.',
  },
  {
    q: 'Mata bor Ø10 mm (HSS) untuk baja lunak dengan Vc = 25 m/min. Putaran spindle yang sesuai mendekati…',
    options: ['80 rpm', '250 rpm', '800 rpm', '2500 rpm'],
    answer: 2,
    explain: 'n = (1000 × 25) / (3,14 × 10) ≈ 796 rpm. Pilih kecepatan yang tersedia dan terdekat di bawahnya.',
  },
  {
    q: 'Semakin besar diameter mata bor (Vc tetap), putaran spindle harus…',
    options: ['Semakin besar', 'Semakin kecil', 'Tetap', 'Tidak berpengaruh'],
    answer: 1,
    explain: 'n berbanding terbalik dengan D. Mata bor besar diputar lebih lambat.',
  },
  {
    q: 'Fungsi center punch atau center drill sebelum mengebor adalah…',
    options: ['Mendinginkan mata bor', 'Agar mata bor tidak meleset dari titik pusat', 'Memperhalus lubang', 'Mengukur kedalaman'],
    answer: 1,
    explain: 'Lekukan dari penitik atau center drill memandu ujung mata bor tepat di pusat lubang.',
  },
  {
    q: 'Komponen yang dipakai untuk membatasi kedalaman lubang tidak tembus adalah…',
    options: ['Table lock', 'Depth stop', 'Belt guard', 'Chuck key'],
    answer: 1,
    explain: 'Depth stop membatasi langkah turun quill sesuai kedalaman yang diinginkan.',
  },
  {
    q: 'Cara mengubah kecepatan spindle pada mesin drill dengan puli bertingkat adalah…',
    options: ['Memutar feed handle', 'Memindahkan posisi belt pada puli saat mesin mati', 'Menaikkan meja', 'Mengganti mata bor'],
    answer: 1,
    explain: 'Kombinasi diameter puli motor dan puli spindle menentukan putaran. Belt dipindahkan saat mesin mati.',
  },
  {
    q: 'Mengapa benda kerja harus ditopang parallel bar di ragum bor?',
    options: ['Agar mata bor tembus tanpa mengenai ragum atau meja', 'Agar lebih berat', 'Agar berputar', 'Agar lebih panas'],
    answer: 0,
    explain: 'Parallel bar memberi celah di bawah lubang sehingga mata bor tidak merusak ragum atau meja.',
  },
  {
    q: 'Manakah tindakan yang MELANGGAR K3 saat mengebor?',
    options: ['Menjepit benda kerja di ragum', 'Memegang benda kerja kecil dengan tangan saat mengebor', 'Melepas chuck key setelah dipakai', 'Memakai safety glasses'],
    answer: 1,
    explain: 'Benda kerja dapat ikut berputar dan melukai tangan. Selalu jepit atau klem benda kerja.',
  },
  {
    q: 'Saat mata bor hampir tembus, tekanan pada feed handle sebaiknya…',
    options: ['Ditambah', 'Dikurangi', 'Tetap', 'Dilepas mendadak'],
    answer: 1,
    explain: 'Mata bor cenderung "menarik" saat tembus. Mengurangi tekanan mencegah mata bor tersangkut atau patah.',
  },
  {
    q: 'Lubang Ø20 mm sebaiknya dibuat dengan cara…',
    options: ['Langsung dengan bor Ø20', 'Membuat pilot hole lebih kecil lalu diperbesar bertahap', 'Memakai gerinda', 'Mengebor dari dua sisi tanpa penandaan'],
    answer: 1,
    explain: 'Pilot hole mengurangi gaya potong pada ujung mata bor besar (chisel edge), sehingga lubang lebih presisi.',
  },
];
