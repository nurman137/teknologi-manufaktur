// Konten pembelajaran Wire Cut & EDM Sinker.
// Kunci pada `components` HARUS sama dengan nama objek di file Blender/GLB.

const common = {
  Base: { name: 'Base', alias: 'Badan mesin', desc: 'Badan mesin yang kaku dan stabil terhadap suhu, karena ketelitian EDM mencapai beberapa mikrometer.' },
  Column: { name: 'Column', alias: 'Tiang', desc: 'Tiang yang menopang kepala mesin.' },
  Generator_Cabinet: { name: 'Generator (Power Supply EDM)', alias: 'Lemari generator', desc: 'Menghasilkan pulsa listrik (tegangan, arus, on-time, off-time) yang menimbulkan percikan antara elektroda dan benda kerja. Pengaturan pulsa menentukan kecepatan pengikisan dan kehalusan permukaan.', tip: 'Tegangan dan arus generator berbahaya. Jangan membuka lemari generator saat mesin menyala.' },
  Control_Panel: { name: 'CNC Control Panel', alias: 'Panel kendali', desc: 'Untuk memasukkan program, memilih kondisi pemotongan (E-pack/technology table), melakukan touch-off, dan memantau proses.' },
  Emergency_Stop: { name: 'Emergency Stop', alias: 'Tombol darurat', desc: 'Menghentikan generator, pompa, dan semua gerakan seketika.' },
};

// ---------------------------------------------------------------------------
// Wire Cut (Wire EDM)
// ---------------------------------------------------------------------------
const wire = {
  id: 'wire',
  label: 'Wire Cut',
  machine: { title: 'Mesin Wire Cut', subtitle: 'Wire EDM', model: 'assets/models/wire_cut.glb' },
  groups: [
    { title: 'Rangka & Kawat', keys: ['Base', 'Column', 'Upper_Arm', 'Lower_Arm', 'Wire', 'Wire_Marks', 'Wire_Spool', 'Waste_Bin'] },
    { title: 'Tangki & Meja', keys: ['Work_Tank', 'Dielectric', 'XY_Table', 'Workpiece', 'Cut_Part'] },
    { title: 'Sistem Pendukung', keys: ['Dielectric_Unit', 'Generator_Cabinet', 'Control_Panel', 'Emergency_Stop'] },
  ],
  components: {
    ...common,
    Upper_Arm: { name: 'Upper Head (U/V)', alias: 'Kepala atas', desc: 'Lengan atas dengan wire guide atas dan nosel flushing. Sumbu U/V menggeser guide atas terhadap guide bawah sehingga kawat dapat dimiringkan untuk memotong tirus (taper).' },
    Lower_Arm: { name: 'Lower Arm', alias: 'Lengan bawah', desc: 'Lengan bawah dengan wire guide bawah dan nosel flushing. Kawat bekas dibawa keluar melalui lengan ini.' },
    Wire: { name: 'Wire Electrode', alias: 'Kawat elektroda', desc: 'Kawat kuningan berdiameter 0,1–0,3 mm (umumnya 0,25 mm) yang menjadi elektroda. Kawat terus berjalan dari spool dan hanya dipakai sekali. Pada animasi, kawat diperbesar agar terlihat.', tip: 'Kawat bertegangan listrik saat proses. Jangan menyentuh kawat atau benda kerja ketika generator aktif.' },
    Wire_Marks: { name: 'Moving Wire', alias: 'Kawat berjalan', desc: 'Tanda pada kawat menunjukkan kawat terus bergerak turun dari guide atas ke guide bawah selama proses.' },
    Wire_Spool: { name: 'Wire Spool', alias: 'Gulungan kawat', desc: 'Gulungan kawat baru. Tegangan dan kecepatan kawat diatur agar kawat lurus dan tidak putus.' },
    Waste_Bin: { name: 'Wire Waste Bin', alias: 'Bak kawat bekas', desc: 'Menampung kawat bekas yang sudah dipakai. Kawat bekas dapat didaur ulang.' },
    Work_Tank: { name: 'Work Tank', alias: 'Tangki kerja', desc: 'Tangki tempat benda kerja direndam dalam air deionisasi selama pemotongan.' },
    Dielectric: { name: 'Deionized Water', alias: 'Air deionisasi (dielektrik)', desc: 'Air dengan konduktivitas rendah sebagai dielektrik: menjadi isolator sampai percikan terjadi, mendinginkan, dan membawa serpihan logam keluar dari celah potong.' },
    XY_Table: { name: 'XY Table', alias: 'Meja XY', desc: 'Meja berbentuk rangka yang menggerakkan benda kerja pada sumbu X dan Y mengikuti program, sementara kawat tetap di tempat.' },
    Workpiece: { name: 'Workpiece', alias: 'Benda kerja', desc: 'Pelat baja perkakas yang sudah dikeraskan (tebal 30 mm). Lubang start dibor terlebih dahulu sebagai tempat kawat dimasukkan.' },
    Cut_Part: { name: 'Cut Part (Punch)', alias: 'Hasil potong', desc: 'Potongan persegi 120 × 80 mm yang terlepas setelah kontur tertutup. Hasil wire cut sangat presisi (±0,005 mm) dengan sudut tajam dan tanpa gaya potong.' },
    Dielectric_Unit: { name: 'Dielectric Unit', alias: 'Unit dielektrik', desc: 'Menyaring serpihan logam (filter) dan menjaga konduktivitas air tetap rendah dengan resin ion-exchange (tabung biru), serta mengatur suhu air.' },
  },
  operations: {
    Spindle_Rotation: {
      label: 'Wire Run',
      steps: [{ t: 0, text: 'Kawat berjalan terus dari spool melalui guide atas, celah potong, dan guide bawah, lalu ke bak kawat bekas.' }],
    },
    Tank_Fill: {
      label: 'Isi Tangki',
      noSpindle: true,
      focus: 'Work_Tank',
      view: [0.4, 0.6, 1],
      dist: 1.6,
      steps: [{ t: 0, text: 'Tangki diisi air deionisasi sampai benda kerja terendam sepenuhnya.' }],
    },
    Wire_Cutting: {
      label: 'Jalankan Program',
      fresh: true,
      focus: 'Workpiece',
      view: [0.3, 0.9, 1],
      dist: 0.6,
      program: [
        { t: 0, code: 'O4001', note: '(punch 120 x 80, tebal 30 mm)' },
        { t: 0.1, code: 'N10 G90 G92 X0 Y0', note: 'titik awal = lubang start' },
        { t: 0.25, code: 'N20 E101', note: 'kondisi pemotongan (generator)' },
        { t: 0.4, code: 'N30 G41 D1', note: 'kompensasi offset kawat + spark gap' },
        { t: 0.5, code: 'N40 G01 X20. Y0', note: 'masuk ke kontur' },
        { t: 0.83, code: 'N50 X140.', note: 'sisi bawah' },
        { t: 2.88, code: 'N60 Y80.', note: 'sisi kanan' },
        { t: 4.21, code: 'N70 X20.', note: 'sisi atas' },
        { t: 6.25, code: 'N80 Y0', note: 'sisi kiri, kontur tertutup' },
        { t: 7.6, code: 'N90 G40 X0 Y0', note: 'kembali ke lubang start' },
        { t: 8.75, code: 'N100 M02', note: 'program selesai' },
      ],
      steps: [
        { t: 0, text: 'Kawat sudah dimasukkan (threading) melalui lubang start. Generator dan flushing menyala.' },
        { t: 0.5, text: 'Meja bergerak sehingga kawat masuk ke garis kontur. Percikan listrik mengikis logam di depan kawat tanpa menyentuhnya.' },
        { t: 0.83, text: 'Kawat mengikuti kontur persegi. Lebar alur = diameter kawat + 2 × spark gap (±0,3 mm). Pada animasi diperbesar.' },
        { t: 7.6, text: 'Kontur tertutup, potongan terlepas. Kawat kembali ke lubang start dan program selesai.' },
      ],
    },
  },
  sequence: {
    label: 'Simulasi Lengkap',
    spindleFirst: false,
    start: 'Persiapan: benda kerja dijepit dan disejajarkan, lubang start sudah dibor, kawat dimasukkan (threading).',
    focus: 'Work_Tank',
    view: [0.4, 0.6, 1],
    dist: 1.6,
    ops: [
      { op: 'Tank_Fill', prefix: 'Langkah 1/2 · ' },
      { op: 'Wire_Cutting', prefix: 'Langkah 2/2 · ' },
    ],
    end: 'Selesai. Generator dimatikan, air dikuras atau diturunkan, lalu potongan diambil.',
  },
};

// ---------------------------------------------------------------------------
// EDM Sinker
// ---------------------------------------------------------------------------
const sinker = {
  id: 'sinker',
  label: 'EDM Sinker',
  machine: { title: 'Mesin EDM Sinker', subtitle: 'Die-Sinking EDM', model: 'assets/models/edm_sinker.glb' },
  groups: [
    { title: 'Rangka & Kepala', keys: ['Base', 'Column', 'Head', 'Ram', 'Electrode', 'Spark'] },
    { title: 'Tangki & Benda Kerja', keys: ['Work_Tank', 'Tank_Door', 'Dielectric_Oil', 'Table', 'Clamps', 'Workpiece'] },
    { title: 'Sistem Pendukung', keys: ['Dielectric_Unit', 'Generator_Cabinet', 'Control_Panel', 'Emergency_Stop', 'Fire_Extinguisher'] },
  ],
  components: {
    ...common,
    Head: { name: 'Head', alias: 'Kepala mesin', desc: 'Berisi servo sumbu Z yang mengatur celah (gap) antara elektroda dan benda kerja secara otomatis.' },
    Ram: { name: 'Ram / Quill (sumbu Z)', alias: 'Ram', desc: 'Bergerak naik-turun membawa elektroda. Servo menjaga celah percikan tetap sekitar 0,01–0,1 mm. Gerakan "jump" (naik-turun cepat) membantu membuang serpihan dari celah.' },
    Electrode: { name: 'Electrode', alias: 'Elektroda tembaga', desc: 'Elektroda berbentuk kebalikan dari rongga yang diinginkan, dibuat dari tembaga atau grafit. Elektroda juga ikut aus sedikit, sehingga untuk rongga presisi dipakai elektroda roughing dan finishing.' },
    Spark: { name: 'Spark Discharge', alias: 'Percikan listrik', desc: 'Ribuan percikan per detik melelehkan dan menguapkan logam dalam jumlah sangat kecil. Pada animasi digambarkan sebagai kilatan di bawah elektroda.' },
    Work_Tank: { name: 'Work Tank', alias: 'Tangki kerja', desc: 'Tangki berisi oli dielektrik. Benda kerja harus terendam dengan level oli cukup tinggi di atas area percikan.' },
    Tank_Door: { name: 'Tank Door', alias: 'Pintu tangki', desc: 'Pintu tangki yang dibuka untuk memasang benda kerja dan ditutup rapat sebelum oli diisi.' },
    Dielectric_Oil: { name: 'Dielectric Oil', alias: 'Oli dielektrik', desc: 'Oli hidrokarbon khusus EDM sebagai isolator, pendingin, dan pembawa serpihan. Oli dapat terbakar, karena itu level oli dan sistem pemadam harus diperhatikan.', tip: 'Level oli minimal ±50 mm di atas area percikan. Jangan merokok atau menyalakan api di dekat mesin.' },
    Table: { name: 'Table', alias: 'Meja', desc: 'Meja dengan T-slot untuk mengikat benda kerja. Posisi X/Y diatur agar elektroda tepat di atas lokasi rongga.' },
    Clamps: { name: 'Clamps', alias: 'Klem', desc: 'Pengikat benda kerja ke meja. Benda kerja juga menjadi kutub listrik, sehingga sambungannya harus baik.' },
    Workpiece: { name: 'Workpiece', alias: 'Benda kerja', desc: 'Blok baja cetakan (sudah dikeraskan). Rongga berbentuk silang sedalam 15 mm dibuat tanpa gaya potong, cocok untuk rongga cetakan dengan sudut dalam tajam yang sulit dibuat dengan milling.' },
    Fire_Extinguisher: { name: 'Fire Suppression', alias: 'Pemadam otomatis', desc: 'Sistem pemadam kebakaran otomatis yang mengarah ke tangki oli, aktif bila terdeteksi api.', tip: 'Pastikan sensor api, sensor level oli, dan pemadam berfungsi sebelum menjalankan mesin.' },
    Dielectric_Unit: { name: 'Dielectric Unit', alias: 'Unit dielektrik', desc: 'Pompa, filter, dan tangki penampung oli. Oli disirkulasikan dan disaring dari serpihan hasil erosi.' },
  },
  operations: {
    Tank_Fill: {
      label: 'Isi Oli',
      noSpindle: true,
      focus: 'Work_Tank',
      view: [0.4, 0.6, 1],
      dist: 1.4,
      steps: [{ t: 0, text: 'Pintu tangki ditutup, lalu oli dielektrik dipompa sampai benda kerja terendam cukup dalam.' }],
    },
    EDM_Sinking: {
      label: 'Jalankan Proses',
      noSpindle: true,
      fresh: true,
      focus: 'Workpiece',
      view: [0.35, 0.55, 1],
      dist: 0.35,
      program: [
        { t: 0, code: '1. APPROACH', note: 'elektroda turun cepat mendekati benda kerja' },
        { t: 1.0, code: '2. TOUCH / Z0', note: 'servo mencari celah percikan' },
        { t: 1.5, code: '3. ROUGHING', note: 'arus besar, pengikisan cepat, jump berkala' },
        { t: 6.5, code: '4. FINISHING', note: 'arus kecil, permukaan lebih halus' },
        { t: 8.2, code: '5. RETRACT', note: 'elektroda naik, generator OFF' },
      ],
      steps: [
        { t: 0, text: 'Elektroda turun cepat mendekati benda kerja.' },
        { t: 1.0, text: 'Servo menurunkan elektroda perlahan sampai celah percikan tercapai. Elektroda tidak pernah menyentuh benda kerja.' },
        { t: 1.5, text: 'Roughing: percikan dengan arus besar mengikis logam sehingga rongga berbentuk silang mulai terbentuk. Elektroda sesekali naik (jump) untuk membuang serpihan.' },
        { t: 6.5, text: 'Finishing: arus diperkecil agar permukaan rongga lebih halus dan ukurannya tepat.' },
        { t: 8.2, text: 'Kedalaman tercapai (15 mm). Elektroda naik dan generator dimatikan.' },
      ],
    },
  },
  sequence: {
    label: 'Simulasi Lengkap',
    spindleFirst: false,
    start: 'Persiapan: benda kerja dan elektroda dipasang serta disejajarkan, lalu titik nol X/Y ditentukan.',
    focus: 'Work_Tank',
    view: [0.4, 0.6, 1],
    dist: 1.4,
    ops: [
      { op: 'Tank_Fill', prefix: 'Langkah 1/2 · ' },
      { op: 'EDM_Sinking', prefix: 'Langkah 2/2 · ' },
    ],
    end: 'Selesai. Oli dikuras ke tangki penampung, lalu benda kerja diambil dan dibersihkan.',
  },
};

export const variants = [wire, sinker];

export const quiz = [
  {
    q: 'Prinsip kerja EDM (Electrical Discharge Machining) adalah…',
    options: ['Memotong dengan pahat yang berputar', 'Mengikis logam dengan percikan listrik berulang', 'Menekan logam dengan cetakan', 'Melelehkan logam dengan api gas'],
    answer: 1,
    explain: 'Percikan listrik antara elektroda dan benda kerja di dalam cairan dielektrik melelehkan dan menguapkan sedikit demi sedikit logam.',
  },
  {
    q: 'Syarat bahan yang dapat dikerjakan dengan EDM adalah…',
    options: ['Harus lunak', 'Harus konduktor listrik', 'Harus plastik', 'Harus transparan'],
    answer: 1,
    explain: 'Benda kerja menjadi salah satu kutub listrik, sehingga harus konduktif. Kekerasan bahan tidak berpengaruh.',
  },
  {
    q: 'Keunggulan utama EDM dibanding pemesinan konvensional adalah…',
    options: ['Sangat cepat untuk membuang bahan', 'Dapat mengerjakan bahan sangat keras dan bentuk rumit tanpa gaya potong', 'Tidak memerlukan listrik', 'Bisa untuk semua bahan'],
    answer: 1,
    explain: 'Karena tidak ada kontak dan gaya potong, baja yang sudah dikeraskan, carbide, dan bagian tipis dapat dikerjakan dengan presisi.',
  },
  {
    q: 'Fungsi cairan dielektrik pada EDM adalah…',
    options: ['Melumasi bearing', 'Menjadi isolator, mendinginkan, dan membuang serpihan', 'Menambah kekerasan', 'Mewarnai benda kerja'],
    answer: 1,
    explain: 'Dielektrik baru menghantarkan listrik saat percikan terjadi, lalu mendinginkan dan membawa serpihan keluar dari celah.',
  },
  {
    q: 'Dielektrik yang umum pada wire cut dan EDM sinker berturut-turut adalah…',
    options: ['Oli dan air', 'Air deionisasi dan oli', 'Udara dan air', 'Bensin dan oli'],
    answer: 1,
    explain: 'Wire cut memakai air deionisasi, EDM sinker umumnya memakai oli dielektrik.',
  },
  {
    q: 'Pada wire cut, lubang start dibuat untuk…',
    options: ['Mendinginkan benda kerja', 'Memasukkan kawat bila kontur berada di dalam benda kerja', 'Mengikat benda kerja', 'Mengukur ketebalan'],
    answer: 1,
    explain: 'Kawat harus dimasukkan (threading) melalui lubang sebelum dapat memotong kontur tertutup.',
  },
  {
    q: 'Elektroda pada EDM sinker umumnya dibuat dari…',
    options: ['Plastik', 'Tembaga atau grafit', 'Kaca', 'Karet'],
    answer: 1,
    explain: 'Tembaga dan grafit menghantarkan listrik dengan baik dan relatif tahan aus terhadap percikan.',
  },
  {
    q: 'Mengapa elektroda EDM sinker melakukan gerakan "jump" (naik-turun berkala)?',
    options: ['Agar lebih cepat panas', 'Untuk membuang serpihan dan menyegarkan dielektrik di celah', 'Untuk mengukur kedalaman', 'Agar elektroda tidak aus'],
    answer: 1,
    explain: 'Serpihan yang menumpuk di celah menyebabkan percikan tidak stabil (arcing). Jump membantu flushing.',
  },
  {
    q: 'Sumbu U/V pada mesin wire cut digunakan untuk…',
    options: ['Memotong tirus (taper)', 'Memutar spool', 'Mengisi tangki', 'Mengatur suhu air'],
    answer: 0,
    explain: 'Guide atas digeser terhadap guide bawah sehingga kawat miring dan menghasilkan sisi tirus, misalnya untuk clearance cetakan.',
  },
  {
    q: 'Manakah tindakan yang MELANGGAR K3 pada EDM sinker?',
    options: ['Menjaga level oli di atas area percikan', 'Menjalankan proses dengan level oli terlalu rendah', 'Memastikan pemadam otomatis berfungsi', 'Tidak menyentuh elektroda saat generator aktif'],
    answer: 1,
    explain: 'Percikan di dekat permukaan oli dapat menyulut uap oli dan menyebabkan kebakaran.',
  },
];
