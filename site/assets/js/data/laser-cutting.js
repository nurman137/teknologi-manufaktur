// Konten pembelajaran Mesin Laser Cutting Metal (fiber laser).
// Kunci pada `components` HARUS sama dengan nama objek di file Blender/GLB.

export const machine = {
  id: 'laser-cutting',
  title: 'Mesin Laser Cutting Metal',
  subtitle: 'Fiber Laser Cutting Machine',
  model: 'assets/models/laser_cutting.glb',
};

export const groups = [
  { title: 'Rangka & Meja', keys: ['Machine_Bed', 'Slat_Table', 'Fume_Extraction'] },
  { title: 'Gerak & Kepala Potong', keys: ['Gantry', 'Cutting_Head', 'Laser_Beam'] },
  { title: 'Sistem Pendukung', keys: ['Laser_Source', 'Chiller', 'Assist_Gas'] },
  { title: 'Kabin & Kendali', keys: ['Enclosure', 'Front_Door', 'Control_Panel', 'Emergency_Stop'] },
  { title: 'Benda Kerja', keys: ['Sheet_Metal', 'Cut_Part'] },
];

export const components = {
  Machine_Bed: { name: 'Machine Bed', alias: 'Badan mesin', desc: 'Rangka baja las yang kaku dengan rel linear sumbu X di kedua sisi.' },
  Slat_Table: { name: 'Slat Table', alias: 'Meja bilah', desc: 'Meja dari bilah-bilah baja bergerigi. Pelat hanya bertumpu pada ujung gerigi sehingga pantulan sinar dan terak (dross) jatuh ke bawah. Bilah adalah bagian habis pakai yang diganti berkala.' },
  Fume_Extraction: { name: 'Fume Extraction', alias: 'Penghisap asap', desc: 'Menghisap asap dan partikel logam hasil pemotongan ke sistem filter.', tip: 'Jangan memotong tanpa penghisap asap menyala. Asap logam, terutama dari galvanis, berbahaya bagi paru-paru.' },
  Gantry: { name: 'Gantry (sumbu X)', alias: 'Lengan gantry', desc: 'Lengan yang bergerak sepanjang meja (sumbu X) digerakkan servo motor dan rack & pinion. Kecepatan geraknya bisa mencapai puluhan meter per menit.' },
  Cutting_Head: {
    name: 'Cutting Head (sumbu Y & Z)',
    alias: 'Kepala potong',
    desc: 'Berisi lensa kolimator dan lensa fokus yang memfokuskan sinar laser menjadi titik sangat kecil (±0,1 mm), serta nozzle untuk gas bantu. Sensor kapasitif menjaga jarak nozzle ke pelat tetap konstan (±0,5–1 mm) walaupun pelat sedikit bergelombang.',
    tip: 'Periksa dan bersihkan protective window (kaca pelindung lensa) secara berkala. Kaca yang kotor dapat pecah karena panas.',
  },
  Laser_Beam: { name: 'Laser Beam', alias: 'Sinar laser', desc: 'Sinar fiber laser (panjang gelombang ±1.070 nm) tidak terlihat mata. Warna merah pada animasi hanya ilustrasi. Energinya melelehkan logam, lalu gas bantu meniup lelehan keluar dari alur potong (kerf).', tip: 'K3: sinar laser kelas 4 dapat merusak mata dan kulit, termasuk pantulannya. Jangan melihat ke area potong tanpa kaca pengaman yang sesuai.' },
  Laser_Source: { name: 'Fiber Laser Source', alias: 'Sumber laser', desc: 'Pembangkit sinar laser (mis. 1–6 kW). Sinar dialirkan melalui kabel serat optik (kuning) ke kepala potong.' },
  Chiller: { name: 'Chiller', alias: 'Pendingin air', desc: 'Mendinginkan sumber laser dan kepala potong dengan air bersirkulasi pada suhu yang dijaga tetap.' },
  Assist_Gas: { name: 'Assist Gas', alias: 'Gas bantu', desc: 'Oksigen (O₂) untuk baja karbon: bereaksi dengan besi dan menambah panas sehingga pelat tebal lebih cepat terpotong, tetapi tepi potong teroksidasi gelap. Nitrogen (N₂) untuk stainless dan aluminium: tepi bersih dan mengkilap, tetapi tekanannya tinggi dan konsumsinya banyak.', tip: 'Tabung gas harus diikat berdiri dan katupnya diperiksa dari kebocoran.' },
  Enclosure: { name: 'Enclosure', alias: 'Kabin pengaman', desc: 'Kabin tertutup dengan jendela khusus penyaring panjang gelombang laser, untuk melindungi operator dari sinar langsung maupun pantulan.' },
  Front_Door: { name: 'Front Door', alias: 'Pintu depan', desc: 'Pintu dengan interlock: laser tidak dapat menyala bila pintu terbuka.', tip: 'Jangan pernah mengakali interlock pintu.' },
  Control_Panel: { name: 'Control Panel', alias: 'Panel kendali', desc: 'Komputer pengendali untuk mengimpor gambar (DXF), menyusun nesting, memilih parameter potong (daya, kecepatan, gas, fokus), dan menjalankan program.' },
  Emergency_Stop: { name: 'Emergency Stop', alias: 'Tombol darurat', desc: 'Mematikan laser dan semua gerakan seketika.' },
  Sheet_Metal: { name: 'Sheet Metal', alias: 'Pelat logam', desc: 'Pelat baja 3 mm yang diletakkan di atas slat table. Pada mesin produksi, pelat dimuat dengan meja pertukaran (shuttle table).' },
  Cut_Part: { name: 'Cut Part', alias: 'Hasil potong', desc: 'Potongan persegi 240 × 160 mm. Lebar alur potong aslinya hanya ±0,1–0,3 mm (pada animasi diperbesar). Tepi potongan dengan gas O₂ tampak gelap karena oksidasi.' },
};

export const operations = {
  Load_Sheet: {
    label: 'Muat Pelat',
    noSpindle: true,
    fresh: true,
    focus: 'Slat_Table',
    view: [0.4, 0.8, 1],
    dist: 1.6,
    steps: [{ t: 0, text: 'Pelat baru diletakkan di atas slat table, lalu posisinya disejajarkan (edge finding) oleh kepala potong.' }],
  },
  Cutting: {
    label: 'Jalankan Program',
    noSpindle: true,
    focus: 'Sheet_Metal',
    view: [0.25, 1.1, 0.8],
    dist: 0.75,
    program: [
      { t: 0, code: 'O3001', note: '(kontur 240 x 160, baja 3 mm, O2)' },
      { t: 0.1, code: 'N10 G21 G90 G54', note: 'mm, absolut, titik nol pelat' },
      { t: 0.3, code: 'N20 G00 X-120 Y-80', note: 'menuju titik awal (sudut)' },
      { t: 1.0, code: 'N30 Z0.8', note: 'turun ke jarak potong' },
      { t: 1.33, code: 'N40 M03', note: 'laser + gas ON, piercing (melubangi)' },
      { t: 1.83, code: 'N50 G01 X120 F3000', note: 'potong sisi bawah (3 m/min)' },
      { t: 3.83, code: 'N60 Y80', note: 'potong sisi kanan' },
      { t: 5.17, code: 'N70 X-120', note: 'potong sisi atas' },
      { t: 7.17, code: 'N80 Y-80', note: 'potong sisi kiri' },
      { t: 8.5, code: 'N90 M05', note: 'laser OFF' },
      { t: 8.6, code: 'N100 G00 Z30', note: 'kepala naik' },
      { t: 8.83, code: 'N110 X0 Y0', note: 'kembali' },
      { t: 9.75, code: 'N120 M30', note: 'program selesai' },
    ],
    steps: [
      { t: 0, text: 'Kepala potong bergerak cepat ke titik awal kontur.' },
      { t: 1.0, text: 'Kepala turun hingga jarak nozzle ke pelat tepat (dijaga sensor kapasitif).' },
      { t: 1.33, text: 'Piercing: laser menyala di satu titik sampai pelat tembus.' },
      { t: 1.83, text: 'Kepala bergerak mengikuti kontur. Laser melelehkan logam dan gas bantu meniupnya keluar, sehingga terbentuk alur potong (kerf).' },
      { t: 8.5, text: 'Kontur tertutup selesai. Laser mati, kepala naik, lalu kembali ke posisi awal.' },
    ],
  },
  Part_Removal: {
    label: 'Ambil Potongan',
    noSpindle: true,
    focus: 'Cut_Part',
    view: [0.4, 0.8, 1],
    dist: 1.0,
    steps: [{ t: 0, text: 'Setelah pintu dibuka dan potongan cukup dingin, potongan diangkat dari sisa pelat (skeleton). Pakai sarung tangan karena tepinya tajam dan masih panas.' }],
  },
};

export const sequence = {
  label: 'Simulasi Lengkap',
  spindleFirst: false,
  start: 'Persiapan: chiller, sumber laser, gas bantu, dan penghisap asap dinyalakan. File gambar sudah diatur di panel.',
  focus: 'Slat_Table',
  view: [0.4, 0.8, 1],
  dist: 1.6,
  ops: [
    { op: 'Load_Sheet', prefix: 'Langkah 1/3 · ' },
    { op: 'Cutting', prefix: 'Langkah 2/3 · ' },
    { op: 'Part_Removal', prefix: 'Langkah 3/3 · ' },
  ],
  end: 'Selesai. Potongan diambil. Sisa pelat (skeleton) dikumpulkan untuk didaur ulang.',
};

export const quiz = [
  {
    q: 'Pada mesin laser cutting, fungsi gas bantu (assist gas) adalah…',
    options: ['Mendinginkan sumber laser', 'Meniup lelehan logam keluar dari alur potong dan melindungi lensa', 'Menggerakkan gantry', 'Menghisap asap'],
    answer: 1,
    explain: 'Gas bertekanan meniup logam cair dari kerf. O₂ juga menambah panas reaksi pada baja karbon.',
  },
  {
    q: 'Untuk memotong stainless steel dengan tepi bersih tanpa oksidasi, gas yang digunakan adalah…',
    options: ['Oksigen', 'Nitrogen', 'Asetilena', 'Karbon dioksida'],
    answer: 1,
    explain: 'Nitrogen bersifat inert sehingga tepi potong tidak teroksidasi.',
  },
  {
    q: 'Kerf pada proses laser cutting adalah…',
    options: ['Titik fokus', 'Lebar alur bahan yang terbuang', 'Jarak nozzle ke pelat', 'Daya laser'],
    answer: 1,
    explain: 'Kerf laser sangat sempit (±0,1–0,3 mm), sehingga program biasanya memberi kompensasi kerf.',
  },
  {
    q: 'Piercing adalah…',
    options: ['Proses melubangi pelat di titik awal sebelum mulai memotong kontur', 'Membersihkan lensa', 'Mengganti nozzle', 'Mendinginkan pelat'],
    answer: 0,
    explain: 'Laser menyala diam di satu titik sampai menembus pelat, lalu bergerak mengikuti kontur.',
  },
  {
    q: 'Mengapa jarak nozzle ke pelat harus dijaga konstan?',
    options: ['Agar titik fokus dan aliran gas tetap optimal', 'Agar mesin lebih cepat', 'Agar pelat tidak bergerak', 'Tidak berpengaruh'],
    answer: 0,
    explain: 'Perubahan jarak menggeser titik fokus dan mengganggu aliran gas, sehingga kualitas potong turun atau pelat tidak tembus.',
  },
  {
    q: 'Sinar fiber laser untuk memotong logam termasuk laser kelas…',
    options: ['1 (aman)', '2', '3R', '4 (paling berbahaya)'],
    answer: 3,
    explain: 'Laser kelas 4 berbahaya bagi mata dan kulit, termasuk pantulannya, sehingga mesin harus tertutup dan memakai interlock.',
  },
  {
    q: 'Penyusunan banyak bentuk potongan pada satu pelat agar sisa bahan seminimal mungkin disebut…',
    options: ['Piercing', 'Nesting', 'Homing', 'Dross'],
    answer: 1,
    explain: 'Nesting mengatur tata letak potongan untuk menghemat bahan.',
  },
  {
    q: 'Terak logam yang menempel di sisi bawah potongan disebut…',
    options: ['Kerf', 'Dross', 'Burr', 'Chip'],
    answer: 1,
    explain: 'Dross muncul bila kecepatan, daya, fokus, atau tekanan gas kurang tepat.',
  },
  {
    q: 'Fungsi chiller pada mesin fiber laser adalah…',
    options: ['Memanaskan pelat', 'Mendinginkan sumber laser dan kepala potong', 'Menghasilkan nitrogen', 'Menggerakkan meja'],
    answer: 1,
    explain: 'Sumber laser dan optik menghasilkan panas yang harus dibuang dengan air pendingin bersuhu stabil.',
  },
  {
    q: 'Manakah tindakan yang MELANGGAR K3 pada mesin laser cutting?',
    options: ['Menyalakan penghisap asap', 'Mengakali interlock agar bisa melihat langsung proses potong', 'Memakai sarung tangan saat mengambil potongan', 'Mengikat tabung gas'],
    answer: 1,
    explain: 'Interlock melindungi dari radiasi laser kelas 4. Proses dipantau melalui jendela pengaman atau kamera.',
  },
];
