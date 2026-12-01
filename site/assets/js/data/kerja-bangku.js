// Konten pembelajaran Kerja Bangku (bench work).
// Kunci pada `components` HARUS sama dengan nama objek di file Blender/GLB.

export const machine = {
  id: 'kerja-bangku',
  title: 'Kerja Bangku',
  subtitle: 'Bench Work',
  model: 'assets/models/kerja_bangku.glb',
};

export const groups = [
  { title: 'Meja & Penjepit', keys: ['Workbench', 'Bench_Vise', 'Vise_Movable_Jaw', 'Vise_Handle', 'Workpiece'] },
  { title: 'Alat Ukur & Tanda', keys: ['Steel_Rule', 'Vernier_Caliper', 'Try_Square', 'Surface_Plate', 'Height_Gauge', 'Scriber', 'Center_Punch'] },
  { title: 'Alat Potong & Pukul', keys: ['Hacksaw', 'Flat_File', 'Hammer'] },
];

export const components = {
  Workbench: {
    name: 'Workbench',
    alias: 'Meja kerja',
    desc: 'Meja kokoh tempat memasang ragum dan meletakkan perkakas. Tinggi meja dan ragum diatur agar rahang ragum kira-kira setinggi siku operator.',
    tip: 'Susun perkakas dengan rapi. Alat potong dan alat ukur jangan ditumpuk agar tidak rusak.',
  },
  Bench_Vise: {
    name: 'Bench Vise',
    alias: 'Ragum meja (rahang tetap)',
    desc: 'Alat penjepit benda kerja yang dibaut ke meja kerja. Terdiri atas badan dengan rahang tetap, rahang gerak, ulir (spindle), dan tangkai pemutar. Pelat rahang bergerigi menahan benda kerja agar tidak bergeser.',
    tip: 'Jepit benda kerja serendah mungkin dan dekat dengan bagian yang dikerjakan agar tidak bergetar. Pakai pelapis rahang (soft jaw) untuk permukaan yang sudah halus.',
  },
  Vise_Movable_Jaw: {
    name: 'Movable Jaw',
    alias: 'Rahang gerak',
    desc: 'Rahang yang bergerak maju-mundur oleh ulir ragum untuk membuka dan menjepit benda kerja.',
  },
  Vise_Handle: {
    name: 'Vise Handle',
    alias: 'Tangkai ragum',
    desc: 'Tangkai untuk memutar ulir ragum. Kencangkan cukup dengan tangan.',
    tip: 'Jangan memukul atau memperpanjang tangkai dengan pipa, karena ulir dan badan ragum bisa rusak.',
  },
  Workpiece: {
    name: 'Workpiece',
    alias: 'Benda kerja',
    desc: 'Pelat baja 240 × 15 × 60 mm. Pada animasi, permukaan kusam adalah bahan mentah, sedangkan permukaan mengkilap adalah hasil gergaji atau kikir. Garis gores dan titik penitik muncul setelah proses penandaan.',
  },
  Steel_Rule: {
    name: 'Steel Rule',
    alias: 'Mistar baja',
    desc: 'Alat ukur panjang sederhana dengan ketelitian 0,5 sampai 1 mm. Dipakai untuk mengukur kasar dan sebagai penuntun saat menggores garis lurus.',
  },
  Vernier_Caliper: {
    name: 'Vernier Caliper',
    alias: 'Jangka sorong',
    desc: 'Alat ukur dengan ketelitian 0,05 atau 0,02 mm untuk mengukur dimensi luar, dalam, dan kedalaman.',
    tip: 'Ukur benda kerja yang bersih dan tidak bergerak. Jangan menggunakan rahang jangka sorong untuk menggores.',
  },
  Try_Square: {
    name: 'Try Square',
    alias: 'Penyiku',
    desc: 'Untuk memeriksa kesikuan (90°) dua bidang dan sebagai penuntun saat menggores garis tegak lurus terhadap sisi acuan.',
  },
  Surface_Plate: {
    name: 'Surface Plate',
    alias: 'Meja rata',
    desc: 'Pelat granit atau besi tuang yang sangat rata, dipakai sebagai bidang acuan untuk penandaan dan pemeriksaan kerataan.',
    tip: 'Jangan meletakkan perkakas berat atau memukul benda di atas meja rata.',
  },
  Height_Gauge: {
    name: 'Height Gauge',
    alias: 'Pengukur tinggi',
    desc: 'Alat ukur dan penggores ketinggian. Diletakkan di atas surface plate untuk menggores garis sejajar dengan tinggi yang tepat.',
  },
  Scriber: {
    name: 'Scriber',
    alias: 'Penggores',
    desc: 'Batang baja keras berujung runcing untuk menggores garis pada permukaan logam. Agar garis mudah terlihat, permukaan biasanya dilapisi layout dye (tinta penanda) terlebih dahulu.',
    tip: 'Ujung penggores sangat tajam. Simpan dengan tutup pelindung dan jangan dimasukkan ke saku.',
  },
  Center_Punch: {
    name: 'Center Punch',
    alias: 'Penitik',
    desc: 'Batang baja berujung kerucut (umumnya 90°) yang dipukul palu untuk membuat titik pada pusat lubang yang akan dibor, agar mata bor tidak meleset.',
  },
  Hacksaw: {
    name: 'Hacksaw',
    alias: 'Gergaji tangan',
    desc: 'Rangka gergaji dengan daun gergaji (blade) yang dapat diganti. Gigi gergaji dipasang menghadap ke depan sehingga memotong pada langkah dorong. Ketegangan daun diatur dengan mur kupu-kupu.',
    tip: 'Pasang daun dengan gigi menghadap ke depan dan cukup tegang. Kurangi tekanan menjelang akhir potongan agar tidak terantuk.',
  },
  Flat_File: {
    name: 'Flat File',
    alias: 'Kikir pelat',
    desc: 'Batang baja keras berpenampang persegi panjang dengan alur gigi untuk meratakan permukaan. Kikir memotong pada langkah dorong.',
    tip: 'Selalu gunakan kikir yang bergagang. Tang (ujung runcing) kikir tanpa gagang dapat melukai telapak tangan.',
  },
  Hammer: {
    name: 'Ball Peen Hammer',
    alias: 'Palu konde',
    desc: 'Palu dengan muka datar untuk memukul penitik atau pahat, dan muka bulat (konde) untuk meratakan kepala paku keling.',
    tip: 'Periksa gagang dan kepala palu terpasang kuat sebelum digunakan.',
  },
};

export const operations = {
  Vise_Clamp: {
    label: 'Menjepit',
    noSpindle: true,
    fresh: true,
    focus: 'Bench_Vise',
    view: [0.6, 0.6, 1],
    dist: 0.8,
    steps: [
      { t: 0, text: 'Ragum dibuka dan benda kerja diletakkan di antara rahang. Bagian yang akan dipotong berada di luar rahang.' },
      { t: 0.5, text: 'Tangkai ragum diputar sehingga rahang gerak menjepit benda kerja dengan kuat.' },
    ],
  },
  Marking: {
    label: 'Menggores',
    noSpindle: true,
    focus: 'Workpiece',
    view: [0.5, 0.3, 1],
    dist: 0.45,
    steps: [
      { t: 0, text: 'Penggores (scriber) diambil dari meja.' },
      { t: 1.0, text: 'Garis potong digores dari atas ke bawah pada muka benda kerja. Penggores dimiringkan sedikit agar ujungnya rapat ke penuntun (penyiku atau mistar).' },
      { t: 3.3, text: 'Garis potong sudah terlihat. Penggores dikembalikan ke tempatnya.' },
    ],
  },
  Sawing: {
    label: 'Menggergaji',
    noSpindle: true,
    focus: 'Workpiece',
    view: [0.9, 0.45, 1],
    dist: 0.6,
    steps: [
      { t: 0, text: 'Gergaji diletakkan di sisi luar garis potong (bahan sisa), bukan tepat di atas garis.' },
      { t: 1.25, text: 'Menggergaji dengan langkah panjang dan teratur (±40–60 langkah per menit). Tekanan diberikan pada langkah dorong, langkah tarik tanpa tekanan.' },
      { t: 4.95, text: 'Benda kerja terpotong. Potongan sisa jatuh ke meja. Kurangi tekanan menjelang akhir potongan.' },
    ],
  },
  Filing: {
    label: 'Mengikir',
    noSpindle: true,
    focus: 'Workpiece',
    view: [0.35, 0.85, 1],
    dist: 0.5,
    steps: [
      { t: 0, text: 'Kikir diambil. Tangan kanan memegang gagang, tangan kiri menekan ujung kikir.' },
      { t: 1.2, text: 'Mengikir dengan langkah dorong yang panjang dan rata. Tekanan diberikan saat mendorong, dan kikir diangkat sedikit saat ditarik kembali. Permukaan atas menjadi rata dan mengkilap.' },
      { t: 4.9, text: 'Selesai. Periksa kerataan dengan penyiku atau mistar baja.' },
    ],
  },
  Punching: {
    label: 'Menitik',
    noSpindle: true,
    focus: 'Workpiece',
    view: [0.6, 0.4, 1],
    dist: 0.75,
    steps: [
      { t: 0, text: 'Penitik diletakkan tegak tepat di titik perpotongan garis gores (pusat lubang).' },
      { t: 1.5, text: 'Penitik dipukul dengan palu: pukulan ringan dulu untuk memeriksa posisi, lalu pukulan kedua yang lebih mantap.' },
      { t: 3.0, text: 'Titik penitik terbentuk sebagai panduan awal mata bor.' },
    ],
  },
};

export const sequence = {
  label: 'Simulasi Lengkap',
  spindleFirst: false,
  start: 'Persiapan: benda kerja, ragum, dan perkakas disiapkan di meja kerja.',
  focus: 'Bench_Vise',
  view: [0.6, 0.6, 1],
  dist: 0.8,
  ops: [
    { op: 'Vise_Clamp', prefix: 'Langkah 1/4 · ' },
    { op: 'Marking', prefix: 'Langkah 2/4 · ' },
    { op: 'Sawing', prefix: 'Langkah 3/4 · ' },
    { op: 'Filing', prefix: 'Langkah 4/4 · ' },
  ],
  end: 'Selesai. Benda kerja telah ditandai, dipotong, dan permukaan atasnya dikikir rata.',
};

export const quiz = [
  {
    q: 'Gigi daun gergaji tangan dipasang menghadap ke…',
    options: ['Belakang (ke arah pegangan)', 'Depan (menjauhi pegangan)', 'Bawah saja', 'Bebas, tidak berpengaruh'],
    answer: 1,
    explain: 'Gergaji tangan memotong pada langkah dorong, sehingga gigi harus menghadap ke depan.',
  },
  {
    q: 'Pada saat menggergaji dan mengikir, tekanan diberikan pada…',
    options: ['Langkah dorong', 'Langkah tarik', 'Kedua langkah sama besar', 'Tidak perlu tekanan'],
    answer: 0,
    explain: 'Gigi gergaji dan kikir memotong saat didorong. Langkah tarik tanpa tekanan agar gigi tidak cepat tumpul.',
  },
  {
    q: 'Untuk memotong pelat tipis atau pipa berdinding tipis, daun gergaji yang dipilih sebaiknya…',
    options: ['Bergigi kasar (14 TPI)', 'Bergigi halus (24–32 TPI)', 'Tanpa gigi', 'Sama saja'],
    answer: 1,
    explain: 'Minimal 3 gigi harus bersinggungan dengan bahan. Bahan tipis memerlukan gigi halus agar gigi tidak tersangkut.',
  },
  {
    q: 'Alat yang digunakan untuk membuat titik pusat sebelum mengebor adalah…',
    options: ['Scriber', 'Center punch', 'Try square', 'Steel rule'],
    answer: 1,
    explain: 'Penitik (center punch) dipukul dengan palu untuk membuat lekukan kecil sebagai panduan mata bor.',
  },
  {
    q: 'Fungsi try square (penyiku) adalah…',
    options: ['Mengukur diameter', 'Memeriksa kesikuan dan menuntun garis tegak lurus', 'Memotong pelat', 'Menjepit benda kerja'],
    answer: 1,
    explain: 'Penyiku memeriksa sudut 90° antara dua bidang dan menjadi penuntun saat menggores garis tegak lurus.',
  },
  {
    q: 'Mengapa permukaan logam dilapisi layout dye sebelum digores?',
    options: ['Agar tidak berkarat', 'Agar garis gores terlihat jelas', 'Agar mudah dipotong', 'Agar lebih keras'],
    answer: 1,
    explain: 'Lapisan tinta berwarna membuat garis gores yang mengkilap terlihat kontras.',
  },
  {
    q: 'Jangka sorong dengan ketelitian 0,02 mm dibaca 25 mm pada skala utama dan garis nonius ke-12 berimpit. Hasil pengukurannya adalah…',
    options: ['25,12 mm', '25,24 mm', '25,02 mm', '26,2 mm'],
    answer: 1,
    explain: 'Hasil = skala utama + (nomor garis nonius × ketelitian) = 25 + 12 × 0,02 = 25,24 mm.',
  },
  {
    q: 'Benda kerja yang akan digergaji sebaiknya dijepit…',
    options: ['Setinggi mungkin di atas rahang', 'Dengan garis potong dekat rahang ragum', 'Tanpa ragum, cukup dipegang', 'Miring 45° terhadap rahang'],
    answer: 1,
    explain: 'Garis potong yang dekat dengan rahang membuat benda kerja tidak bergetar dan tidak melentur saat digergaji.',
  },
  {
    q: 'Manakah tindakan yang MELANGGAR K3 pada kerja bangku?',
    options: ['Memakai kikir yang bergagang', 'Membersihkan serbuk logam dengan sikat', 'Meniup serbuk kikir dengan mulut', 'Memakai safety glasses'],
    answer: 2,
    explain: 'Serbuk logam yang ditiup dapat masuk ke mata. Gunakan sikat atau kuas.',
  },
  {
    q: 'Kikir dengan potongan gigi paling halus disebut…',
    options: ['Bastard cut', 'Second cut', 'Smooth cut', 'Rough cut'],
    answer: 2,
    explain: 'Urutan dari kasar ke halus: rough, bastard, second cut, smooth, dead smooth.',
  },
];
