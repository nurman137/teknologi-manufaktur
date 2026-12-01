// Konten pembelajaran Mesin Gergaji Pita (Horizontal Band Saw).
// Kunci pada `components` HARUS sama dengan nama objek di file Blender/GLB.

export const machine = {
  id: 'band-saw',
  title: 'Mesin Gergaji Pita',
  subtitle: 'Horizontal Band Saw',
  model: 'assets/models/band_saw.glb',
};

export const groups = [
  { title: 'Rangka & Panel', keys: ['Stand', 'Bed', 'Chip_Tray', 'Control_Panel', 'Emergency_Stop'] },
  { title: 'Saw Frame', keys: ['Saw_Frame', 'Hinge', 'Hydraulic_Cylinder', 'Frame_Handle', 'Motor', 'Gearbox'] },
  { title: 'Pita & Roda', keys: ['Saw_Blade', 'Drive_Wheel', 'Idler_Wheel', 'Wheel_Guards', 'Blade_Guides', 'Blade_Tension_Handle', 'Coolant_Nozzle'] },
  { title: 'Pencekaman', keys: ['Vise', 'Movable_Jaw', 'Vise_Handwheel', 'Stock_Stop', 'Workpiece'] },
];

export const components = {
  Stand: {
    name: 'Stand / Cabinet',
    alias: 'Kaki mesin',
    desc: 'Penopang mesin. Bagian dalamnya biasanya berisi tangki coolant dan pompa, serta panel kelistrikan.',
  },
  Bed: {
    name: 'Bed / Work Table',
    alias: 'Meja kerja',
    desc: 'Meja tempat benda kerja diletakkan dan ragum dipasang. Meja memiliki celah di sepanjang jalur pita agar gigi dapat menembus hingga bawah benda kerja. Geram jatuh melalui celah ini ke saluran di bawahnya.',
  },
  Chip_Tray: {
    name: 'Chip Channel',
    alias: 'Saluran geram',
    desc: 'Saluran di bawah celah meja yang menampung geram dan coolant, lalu mengalirkan coolant kembali ke tangki.',
    tip: 'Bersihkan geram dengan kuas atau sikat, jangan dengan tangan.',
  },
  Control_Panel: {
    name: 'Control Panel',
    alias: 'Panel kendali',
    desc: 'Berisi tombol start (hijau), stop (merah), dan saklar pompa coolant.',
  },
  Emergency_Stop: {
    name: 'Emergency Stop',
    alias: 'Tombol darurat',
    desc: 'Tombol merah untuk menghentikan mesin seketika dalam keadaan darurat.',
    tip: 'Ketahui letak emergency stop sebelum mulai bekerja.',
  },
  Saw_Frame: {
    name: 'Saw Frame (Bow)',
    alias: 'Lengan gergaji',
    desc: 'Rangka berbentuk busur yang membawa roda, pita gergaji, pemandu, motor, dan gearbox. Saw frame berputar pada engsel (hinge) dan turun perlahan selama pemotongan karena beratnya sendiri, yang diredam oleh silinder hidrolik.',
    tip: 'Jangan meletakkan tangan di bawah saw frame. Frame dapat turun sewaktu-waktu.',
  },
  Hinge: {
    name: 'Hinge (Pivot)',
    alias: 'Engsel',
    desc: 'Poros tempat saw frame berputar naik-turun. Karena berputar pada engsel, lintasan pita berbentuk busur.',
  },
  Hydraulic_Cylinder: {
    name: 'Hydraulic Cylinder & Feed Valve',
    alias: 'Silinder hidrolik dan katup pengatur turun',
    desc: 'Meredam dan mengatur kecepatan turun saw frame (down feed). Kecepatan diatur dengan feed valve (knob kuning). Bahan keras atau tebal memerlukan turun yang lebih lambat. Katup juga dapat ditutup untuk menahan frame di posisi atas.',
  },
  Frame_Handle: {
    name: 'Frame Handle',
    alias: 'Pegangan saw frame',
    desc: 'Pegangan untuk mengangkat atau menurunkan saw frame secara manual, misalnya saat menyetel posisi awal pita di atas benda kerja.',
  },
  Motor: {
    name: 'Motor',
    alias: 'Motor penggerak',
    desc: 'Motor listrik yang memutar drive wheel melalui gearbox.',
  },
  Gearbox: {
    name: 'Gearbox / Speed Selector',
    alias: 'Kotak roda gigi',
    desc: 'Menurunkan putaran motor dan memberi pilihan blade speed (m/min) yang sesuai dengan bahan. Pada sebagian mesin pengaturan dilakukan dengan memindah belt pada puli bertingkat.',
    tip: 'Ubah kecepatan hanya ketika mesin berhenti.',
  },
  Saw_Blade: {
    name: 'Saw Blade (Band)',
    alias: 'Pita gergaji',
    desc: 'Pita baja tipis yang disambung melingkar dan bergigi di satu sisi. Pita berjalan terus-menerus searah, sehingga pemotongan lebih cepat dan efisien dibanding gergaji bolak-balik (power hacksaw). Ukuran gigi dinyatakan dalam TPI (teeth per inch). Jenis yang umum adalah carbon steel dan bi-metal.',
    tip: 'Pita yang tumpul atau giginya patah harus diganti. Jangan menyentuh pita yang berjalan.',
  },
  Drive_Wheel: {
    name: 'Drive Wheel',
    alias: 'Roda penggerak',
    desc: 'Roda yang diputar motor melalui gearbox dan menggerakkan pita gergaji.',
  },
  Idler_Wheel: {
    name: 'Idler Wheel',
    alias: 'Roda pengikut',
    desc: 'Roda yang ikut berputar karena pita. Posisinya dapat digeser untuk mengatur ketegangan pita (blade tension).',
  },
  Wheel_Guards: {
    name: 'Wheel Guards',
    alias: 'Pelindung roda',
    desc: 'Penutup roda dan pita di luar daerah potong. Pada model ini sisi depannya dibiarkan terbuka agar roda dan pita terlihat. Pada mesin asli, tutup harus selalu terpasang.',
    tip: 'Jangan menjalankan mesin dengan pelindung roda terbuka.',
  },
  Blade_Guides: {
    name: 'Blade Guides',
    alias: 'Pemandu pita',
    desc: 'Sepasang pemandu dengan bearing atau carbide pad yang menjaga pita tetap tegak dan lurus di daerah potong. Pemandu digeser sedekat mungkin dengan benda kerja agar hasil potong lurus.',
  },
  Blade_Tension_Handle: {
    name: 'Blade Tension Handle',
    alias: 'Pengatur ketegangan pita',
    desc: 'Diputar untuk menggeser idler wheel sehingga pita menjadi tegang. Pita yang kendur menghasilkan potongan miring dan pita mudah lepas.',
    tip: 'Kendurkan ketegangan pita bila mesin tidak dipakai dalam waktu lama.',
  },
  Coolant_Nozzle: {
    name: 'Coolant Nozzle',
    alias: 'Selang pendingin',
    desc: 'Mengalirkan coolant ke pita di daerah potong untuk mendinginkan, melumasi, dan membawa geram.',
  },
  Vise: {
    name: 'Vise (Fixed Jaw)',
    alias: 'Ragum, rahang tetap',
    desc: 'Ragum untuk menjepit benda kerja di dekat jalur pita. Rahang tetap menjadi acuan kelurusan potongan. Pada banyak mesin ragum dapat diputar untuk memotong sudut (mis. 45°).',
  },
  Movable_Jaw: {
    name: 'Movable Jaw',
    alias: 'Rahang gerak',
    desc: 'Rahang yang digerakkan oleh ulir ragum untuk menjepit benda kerja ke rahang tetap.',
  },
  Vise_Handwheel: {
    name: 'Vise Handwheel',
    alias: 'Roda tangan ragum',
    desc: 'Diputar untuk menggerakkan rahang gerak membuka atau menjepit benda kerja.',
    tip: 'Benda kerja harus terjepit kuat. Benda yang berputar atau bergeser dapat mematahkan pita.',
  },
  Stock_Stop: {
    name: 'Stock Stop',
    alias: 'Penahan panjang potong',
    desc: 'Penahan yang dapat distel untuk menentukan panjang potongan. Benda kerja didorong hingga menyentuh stop, sehingga banyak potongan dapat dibuat dengan panjang yang sama tanpa mengukur ulang.',
  },
  Workpiece: {
    name: 'Workpiece',
    alias: 'Benda kerja (bahan baku)',
    desc: 'Batang bahan baku (raw material) yang dipotong menjadi bakalan untuk proses berikutnya, misalnya bubut atau frais. Pada model ini batang Ø50 mm dipotong sepanjang 100 mm. Alur potong (kerf) sengaja diperlebar agar terlihat.',
  },
};

export const operations = {
  Spindle_Rotation: {
    label: 'Blade Run',
    steps: [{ t: 0, text: 'Motor menyala. Drive wheel memutar pita gergaji, dan idler wheel ikut berputar. Perhatikan tanda kuning pada roda dan gigi pita yang bergerak.' }],
  },
  Stock_Setup: {
    label: 'Stock Setup',
    noSpindle: true,
    fresh: true,
    focus: 'Vise',
    view: [0.6, 0.8, 1],
    dist: 0.85,
    steps: [
      { t: 0, text: 'Bahan baku didorong ke depan hingga menyentuh stock stop, untuk menentukan panjang potong (100 mm).' },
      { t: 2.2, text: 'Vise handwheel diputar sehingga rahang gerak menjepit benda kerja ke rahang tetap.' },
    ],
  },
  Cutting: {
    label: 'Cutting',
    focus: 'Vise',
    view: [-0.55, 0.55, 1],
    dist: 0.6,
    steps: [
      { t: 0, text: 'Pita gergaji berjalan. Saw frame berada di atas benda kerja.' },
      { t: 0.5, text: 'Saw frame turun perlahan. Kecepatan turun (down feed) diatur oleh feed valve pada silinder hidrolik. Gigi pita menyayat dan membentuk alur potong (kerf).' },
      { t: 7.0, text: 'Benda kerja terpotong. Saw frame diangkat kembali. Pada mesin otomatis, limit switch mematikan motor di akhir potongan.' },
    ],
  },
};

export const sequence = {
  label: 'Simulasi Lengkap',
  spindleFirst: false,
  start: 'Persiapan: mesin dalam keadaan mati dan saw frame di posisi atas.',
  focus: 'Vise',
  view: [0.6, 0.8, 1],
  dist: 0.85,
  ops: [
    { op: 'Stock_Setup', prefix: 'Langkah 1/2 · ' },
    { op: 'Cutting', prefix: 'Langkah 2/2 · ' },
  ],
  end: 'Selesai. Motor dimatikan. Bakalan sepanjang 100 mm siap diambil setelah ragum dikendurkan.',
};

// Kecepatan pita acuan (m/min) untuk pita bi-metal.
export const bladeSpeeds = [
  { material: 'Baja karbon rendah (mild steel)', speed: [60, 90] },
  { material: 'Baja karbon menengah / baja paduan', speed: [40, 60] },
  { material: 'Baja tahan karat (stainless steel)', speed: [25, 40] },
  { material: 'Besi tuang (cast iron)', speed: [30, 50] },
  { material: 'Kuningan (brass)', speed: [90, 150] },
  { material: 'Aluminium', speed: [150, 300] },
];

// Rekomendasi TPI berdasarkan diameter/tebal bahan pejal (mm).
export const tpiTable = [
  { max: 10, tpi: '14 atau 10/14' },
  { max: 30, tpi: '8/12 atau 6/10' },
  { max: 50, tpi: '5/8' },
  { max: 80, tpi: '4/6' },
  { max: 120, tpi: '3/4' },
  { max: Infinity, tpi: '2/3' },
];

export const quiz = [
  {
    q: 'Kegunaan utama mesin gergaji pita di bengkel pemesinan adalah…',
    options: ['Menghaluskan permukaan', 'Memotong bahan baku menjadi bakalan', 'Membuat ulir', 'Membuat lubang'],
    answer: 1,
    explain: 'Band saw memotong batang atau pelat bahan baku menjadi potongan (bakalan) dengan panjang tertentu sebelum diproses di mesin bubut atau frais.',
  },
  {
    q: 'Keunggulan gergaji pita dibanding power hacksaw (gergaji bolak-balik) adalah…',
    options: ['Pita bergerak terus-menerus searah sehingga pemotongan lebih cepat', 'Tidak memerlukan pita', 'Dapat membuat ulir', 'Tidak menghasilkan geram'],
    answer: 0,
    explain: 'Power hacksaw hanya memotong pada langkah maju. Pada band saw semua gerakan pita adalah gerak potong.',
  },
  {
    q: 'TPI pada pita gergaji berarti…',
    options: ['Tebal pita dalam inci', 'Jumlah gigi per inci', 'Kecepatan pita', 'Panjang pita'],
    answer: 1,
    explain: 'TPI = teeth per inch. Bahan tipis memerlukan TPI besar (gigi halus), bahan tebal memerlukan TPI kecil (gigi kasar).',
  },
  {
    q: 'Aturan umum pemilihan gigi: minimal berapa gigi yang bersinggungan dengan benda kerja?',
    options: ['1 gigi', '3 gigi', '50 gigi', 'Tidak ada aturan'],
    answer: 1,
    explain: 'Minimal 3 gigi harus bersinggungan agar gigi tidak tersangkut dan patah, terutama pada pipa atau pelat tipis.',
  },
  {
    q: 'Komponen yang berfungsi mengatur kecepatan turun saw frame adalah…',
    options: ['Stock stop', 'Silinder hidrolik dan feed valve', 'Idler wheel', 'Vise handwheel'],
    answer: 1,
    explain: 'Silinder hidrolik meredam berat saw frame, dan feed valve mengatur laju alirannya, sehingga kecepatan turun dapat disesuaikan.',
  },
  {
    q: 'Fungsi stock stop adalah…',
    options: ['Menghentikan motor', 'Menentukan panjang potongan secara berulang', 'Menegangkan pita', 'Mendinginkan pita'],
    answer: 1,
    explain: 'Benda kerja didorong sampai menyentuh stock stop, sehingga semua potongan memiliki panjang yang sama.',
  },
  {
    q: 'Pita gergaji yang kendur akan menyebabkan…',
    options: ['Potongan lebih lurus', 'Potongan miring dan pita mudah lepas', 'Mesin lebih hemat listrik', 'Gigi lebih tajam'],
    answer: 1,
    explain: 'Ketegangan pita diatur dengan blade tension handle agar pita tetap lurus saat memotong.',
  },
  {
    q: 'Blade guides sebaiknya diatur…',
    options: ['Sejauh mungkin dari benda kerja', 'Sedekat mungkin dengan benda kerja', 'Dilepas saat memotong', 'Tidak perlu diatur'],
    answer: 1,
    explain: 'Semakin dekat pemandu ke benda kerja, semakin sedikit pita yang bebas melentur, sehingga potongan lebih lurus.',
  },
  {
    q: 'Untuk memotong aluminium dibanding baja lunak, kecepatan pita sebaiknya…',
    options: ['Lebih tinggi', 'Lebih rendah', 'Sama', 'Pita dihentikan'],
    answer: 0,
    explain: 'Bahan lunak seperti aluminium dan kuningan dipotong dengan kecepatan pita yang lebih tinggi. Bahan keras dipotong lebih lambat.',
  },
  {
    q: 'Manakah tindakan yang MELANGGAR K3 saat memakai band saw?',
    options: ['Menjepit benda kerja dengan kuat', 'Menahan benda kerja dengan tangan dekat pita yang berjalan', 'Memakai safety glasses', 'Menyangga batang panjang dengan roller stand'],
    answer: 1,
    explain: 'Tangan harus jauh dari pita yang berjalan. Benda kerja dijepit ragum, bukan dipegang.',
  },
];
