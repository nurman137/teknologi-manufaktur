// Konten pembelajaran Mesin CNC (milling & turning).
// Kunci pada `components` HARUS sama dengan nama objek di file Blender/GLB.

const common = {
  Enclosure: { name: 'Enclosure', alias: 'Kabin pelindung', desc: 'Kabin tertutup yang menahan geram, coolant, dan pecahan alat potong. Jendelanya dari polikarbonat tahan benturan.', tip: 'Jangan membuka atau mengakali pengaman pintu (door interlock) saat mesin berjalan.' },
  Control_Panel: {
    name: 'CNC Control Panel',
    alias: 'Panel kendali CNC',
    desc: 'Pusat pengendalian mesin: layar, tombol input program (MDI), pemilih mode (EDIT, MEM/AUTO, MDI, JOG, HANDLE), tombol Cycle Start (hijau), Feed Hold (kuning), feed/spindle override, dan MPG handwheel untuk menggerakkan sumbu secara manual.',
    tip: 'Sebelum Cycle Start, periksa program dengan simulasi grafis, dry run, atau single block, lalu turunkan feed override.',
  },
  Emergency_Stop: { name: 'Emergency Stop', alias: 'Tombol darurat', desc: 'Menghentikan seluruh gerakan sumbu, spindle, dan coolant seketika.', tip: 'Letakkan tangan dekat E-stop saat menjalankan program baru untuk pertama kali.' },
  Signal_Tower: { name: 'Signal Tower', alias: 'Lampu status', desc: 'Lampu bertingkat yang menunjukkan status mesin: hijau = program berjalan, kuning = berhenti/menunggu operator, merah = alarm.' },
  Chip_Conveyor: { name: 'Chip Conveyor', alias: 'Pengangkut geram', desc: 'Ban berjalan yang membawa geram keluar dari mesin ke bak penampung.' },
  Workpiece: { name: 'Workpiece', alias: 'Benda kerja', desc: 'Bahan yang dikerjakan. Permukaan kusam adalah bahan mentah, permukaan mengkilap adalah hasil pemesinan.' },
};

// ---------------------------------------------------------------------------
// CNC Milling
// ---------------------------------------------------------------------------
const milling = {
  id: 'milling',
  label: 'CNC Milling',
  machine: { title: 'Mesin CNC Milling', subtitle: 'Vertical Machining Center', model: 'assets/models/cnc_milling.glb' },
  groups: [
    { title: 'Rangka & Sumbu', keys: ['Base', 'Column', 'Saddle', 'Table', 'Spindle_Head'] },
    { title: 'Spindle & Alat Potong', keys: ['Spindle_Motor', 'Spindle', 'Tool_Holder', 'End_Mill', 'Tool_Magazine', 'Magazine_Bracket', 'Coolant_Nozzles'] },
    { title: 'Pencekaman', keys: ['Vise', 'Workpiece'] },
    { title: 'Kabin & Kendali', keys: ['Enclosure', 'Door_Left', 'Door_Right', 'Control_Panel', 'Emergency_Stop', 'Signal_Tower', 'Chip_Conveyor'] },
  ],
  components: {
    ...common,
    Base: { name: 'Base', alias: 'Badan mesin', desc: 'Badan besi tuang yang kaku dan berat untuk meredam getaran pada kecepatan tinggi.' },
    Column: { name: 'Column', alias: 'Tiang', desc: 'Tiang tempat spindle head bergerak naik-turun (sumbu Z) pada linear guide.' },
    Saddle: { name: 'Saddle (sumbu Y)', alias: 'Sadel', desc: 'Bergerak maju-mundur (sumbu Y) digerakkan servo motor dan ballscrew.' },
    Table: { name: 'Table (sumbu X)', alias: 'Meja', desc: 'Meja ber-T-slot yang bergerak kiri-kanan (sumbu X). Pada CNC, setiap sumbu digerakkan servo motor melalui ballscrew presisi, bukan engkol tangan.' },
    Spindle_Head: { name: 'Spindle Head (sumbu Z)', alias: 'Kepala spindle', desc: 'Kepala yang membawa spindle bergerak naik-turun (sumbu Z). Arah Z positif menjauhi benda kerja.' },
    Spindle_Motor: { name: 'Spindle Motor', alias: 'Motor spindle', desc: 'Motor yang memutar spindle dengan putaran yang diprogram (kode S), misalnya S2500 = 2.500 rpm.' },
    Spindle: { name: 'Spindle', alias: 'Poros utama', desc: 'Poros utama dengan lubang tirus (mis. BT40) dan drawbar yang menarik tool holder secara otomatis saat penggantian alat.' },
    Tool_Holder: { name: 'Tool Holder', alias: 'Pemegang alat potong', desc: 'Pemegang standar (mis. BT40) yang dapat diganti otomatis oleh ATC. Di sini berupa collet chuck untuk end mill.' },
    End_Mill: { name: 'End Mill', alias: 'Pisau jari', desc: 'Alat potong Ø10 mm untuk membuat alur. Panjang dan diameternya disimpan di tabel tool offset (H dan D) agar posisi ujungnya diketahui mesin.' },
    Tool_Magazine: { name: 'Tool Magazine (ATC)', alias: 'Rak alat otomatis', desc: 'Magazin berisi 16 alat potong. Perintah T__ M06 memilih alat dan menggantinya secara otomatis (Automatic Tool Changer).', tip: 'Jangan berada di dekat magazin saat penggantian alat otomatis.' },
    Magazine_Bracket: { name: 'Magazine Bracket', alias: 'Dudukan magazin', desc: 'Lengan penopang tool magazine pada kolom mesin.' },
    Coolant_Nozzles: { name: 'Coolant Nozzles', alias: 'Nosel pendingin', desc: 'Menyemprotkan coolant ke alat potong. Dinyalakan dengan M08 dan dimatikan dengan M09.' },
    Vise: { name: 'Machine Vise', alias: 'Ragum', desc: 'Ragum presisi untuk menjepit benda kerja di meja. Posisi rahang tetap menjadi acuan saat menentukan titik nol benda kerja (G54).' },
    Workpiece: { ...common.Workpiece, desc: 'Blok aluminium 120 × 80 × 30 mm. Titik nol program (G54) berada di tengah permukaan atas. Program membuat alur berbentuk L selebar 10 mm dan sedalam 5 mm.' },
    Door_Left: { name: 'Sliding Door (kiri)', alias: 'Pintu geser', desc: 'Pintu geser dengan jendela. Pintu dilengkapi interlock: program tidak dapat berjalan (atau berhenti) bila pintu terbuka.' },
    Door_Right: { name: 'Sliding Door (kanan)', alias: 'Pintu geser', desc: 'Pintu geser kanan. Buka kedua pintu untuk memasang atau mengambil benda kerja.' },
  },
  operations: {
    Spindle_Rotation: {
      label: 'Spindle (M03)',
      steps: [{ t: 0, text: 'M03: spindle berputar searah jarum jam dilihat dari atas. M04 = berlawanan arah, M05 = berhenti.' }],
    },
    Door: {
      label: 'Buka/Tutup Pintu',
      noSpindle: true,
      fresh: true,
      focus: 'Vise',
      view: [0.3, 0.5, 1],
      dist: 1.6,
      steps: [
        { t: 0, text: 'Pintu dibuka. Benda kerja baru dipasang dan dijepit di ragum.' },
        { t: 2.0, text: 'Pintu ditutup. Interlock aktif dan mesin siap menjalankan program.' },
      ],
    },
    Tool_Change: {
      label: 'Tool Magazine',
      noSpindle: true,
      focus: 'Tool_Magazine',
      view: [-0.6, 0.5, 1],
      dist: 1.1,
      steps: [{ t: 0, text: 'Perintah T02: magazin berputar membawa alat nomor 2 ke posisi tukar. M06 lalu menukar alat di spindle dengan alat tersebut.' }],
    },
    Slot_Program: {
      label: 'Jalankan Program',
      focus: 'Workpiece',
      view: [0.5, 0.75, 1],
      dist: 0.55,
      program: [
        { t: 0, code: 'O1001', note: '(nama program: alur L)' },
        { t: 0.1, code: 'N10 G21 G90 G17 G54', note: 'mm, absolut, bidang XY, titik nol benda kerja' },
        { t: 0.25, code: 'N20 T01 M06', note: 'pakai alat no. 1 (end mill Ø10)' },
        { t: 0.4, code: 'N30 S2500 M03', note: 'spindle 2.500 rpm searah jarum jam' },
        { t: 0.55, code: 'N40 G00 X-40. Y-20.', note: 'gerak cepat ke titik awal' },
        { t: 1.0, code: 'N50 G43 H01 Z5.', note: 'kompensasi panjang alat, turun ke Z5' },
        { t: 1.45, code: 'N60 M08', note: 'coolant ON' },
        { t: 1.5, code: 'N70 G01 Z-5. F100', note: 'masuk ke bahan 5 mm (100 mm/min)' },
        { t: 2.5, code: 'N80 X40. F200', note: 'memotong lurus sumbu X' },
        { t: 6.5, code: 'N90 Y20.', note: 'memotong lurus sumbu Y' },
        { t: 8.5, code: 'N100 G00 Z100. M09', note: 'naik cepat, coolant OFF' },
        { t: 9.0, code: 'N110 X0 Y0', note: 'kembali ke tengah' },
        { t: 9.95, code: 'N120 M05', note: 'spindle berhenti' },
        { t: 10.0, code: 'N130 M30', note: 'program selesai & kembali ke awal' },
      ],
      steps: [
        { t: 0, text: 'Program dimulai: satuan mm, koordinat absolut, titik nol G54. Alat no. 1 dipasang dan spindle berputar.' },
        { t: 0.55, text: 'G00: meja dan saddle bergerak cepat sehingga end mill berada di atas titik X-40 Y-20.' },
        { t: 1.0, text: 'G43 H01: panjang alat diperhitungkan. Spindle head turun cepat ke Z5, lalu coolant dinyalakan.' },
        { t: 1.5, text: 'G01 Z-5 F100: end mill masuk ke bahan sedalam 5 mm dengan feed rendah.' },
        { t: 2.5, text: 'G01 X40: meja bergerak sehingga end mill memotong alur sepanjang sumbu X.' },
        { t: 6.5, text: 'G01 Y20: saddle bergerak sehingga alur berbelok sepanjang sumbu Y.' },
        { t: 8.5, text: 'G00 Z100: alat naik cepat menjauhi benda kerja, lalu kembali ke X0 Y0. Program selesai (M30).' },
      ],
    },
  },
  sequence: {
    label: 'Simulasi Lengkap',
    spindleFirst: false,
    start: 'Persiapan: mesin sudah di-homing (referensi), tool offset dan work offset G54 sudah diukur.',
    focus: 'Vise',
    view: [0.3, 0.5, 1],
    dist: 1.6,
    ops: [
      { op: 'Door', prefix: 'Langkah 1/2 · ' },
      { op: 'Slot_Program', prefix: 'Langkah 2/2 · ' },
    ],
    end: 'Selesai. Alur L 10 × 5 mm sudah terbentuk. Buka pintu setelah spindle benar-benar berhenti.',
  },
};

// ---------------------------------------------------------------------------
// CNC Turning
// ---------------------------------------------------------------------------
const jaw = { name: 'Chuck Jaw', alias: 'Rahang chuck', desc: 'Salah satu dari tiga rahang chuck hidrolik. Rahang lunak (soft jaw) dapat dibubut sesuai diameter benda kerja agar pencekaman presisi.' };
const turning = {
  id: 'turning',
  label: 'CNC Turning',
  machine: { title: 'Mesin CNC Turning', subtitle: 'Slant Bed CNC Lathe', model: 'assets/models/cnc_turning.glb' },
  groups: [
    { title: 'Rangka & Spindle', keys: ['Base', 'Slant_Bed', 'Headstock', 'Chuck', 'Chuck_Jaw_1', 'Chuck_Jaw_2', 'Chuck_Jaw_3', 'Workpiece', 'Tailstock'] },
    { title: 'Sumbu & Turret', keys: ['Carriage', 'Cross_Slide', 'Turret', 'Turret_Disc', 'Coolant_Nozzle'] },
    { title: 'Kabin & Kendali', keys: ['Enclosure', 'Door', 'Control_Panel', 'Emergency_Stop', 'Foot_Switch', 'Signal_Tower', 'Chip_Conveyor'] },
  ],
  components: {
    ...common,
    Base: { name: 'Base', alias: 'Badan mesin', desc: 'Badan mesin yang menopang bed dan berisi tangki coolant.' },
    Slant_Bed: { name: 'Slant Bed', alias: 'Bed miring 45°', desc: 'Bed yang dimiringkan (mis. 45°) agar geram langsung jatuh ke bawah, struktur lebih kaku, dan operator mudah menjangkau chuck.' },
    Headstock: { name: 'Headstock', alias: 'Kepala tetap', desc: 'Berisi spindle dan motor spindle. Putaran diprogram dengan S, atau dengan kecepatan potong konstan G96.' },
    Chuck: { name: 'Hydraulic Chuck', alias: 'Cekam hidrolik', desc: 'Chuck yang dibuka-tutup secara hidrolik, biasanya dengan pedal kaki. Tekanan jepit dapat diatur sesuai benda kerja.', tip: 'Pastikan benda kerja terjepit sebelum spindle berputar. Jangan menekan pedal chuck saat spindle berputar.' },
    Chuck_Jaw_1: jaw,
    Chuck_Jaw_2: jaw,
    Chuck_Jaw_3: jaw,
    Workpiece: { ...common.Workpiece, desc: 'Batang Ø50 mm. Titik nol program berada di muka ujung benda kerja pada sumbu spindle. Program melakukan facing 2 mm lalu turning menjadi Ø46 sepanjang 40 mm.' },
    Tailstock: { name: 'Tailstock', alias: 'Kepala lepas', desc: 'Menopang ujung benda kerja panjang. Pada CNC, tailstock dapat digerakkan secara terprogram.' },
    Carriage: { name: 'Carriage (sumbu Z)', alias: 'Eretan memanjang', desc: 'Bergerak sejajar sumbu spindle (sumbu Z mesin). Z negatif menuju chuck.' },
    Cross_Slide: { name: 'Cross Slide (sumbu X)', alias: 'Eretan lintang', desc: 'Bergerak tegak lurus sumbu spindle mengikuti kemiringan bed (sumbu X mesin). Nilai X pada program bubut menyatakan diameter.' },
    Turret: { name: 'Turret Housing', alias: 'Rumah turret', desc: 'Rumah mekanisme pemutar dan pengunci turret.' },
    Turret_Disc: { name: 'Turret', alias: 'Menara pahat', desc: 'Piringan dengan 8 stasiun pahat (pahat luar, bor, boring bar, ulir, dll). Perintah T0101 memutar turret ke pahat no. 1 dan memakai offset no. 1.', tip: 'Periksa ruang bebas (clearance) sebelum turret berputar agar pahat tidak menabrak chuck atau tailstock.' },
    Coolant_Nozzle: { name: 'Coolant Nozzle', alias: 'Nosel pendingin', desc: 'Menyemprotkan coolant ke ujung pahat (M08 ON, M09 OFF).' },
    Door: { name: 'Sliding Door', alias: 'Pintu geser', desc: 'Pintu geser dengan jendela dan interlock pengaman.' },
    Foot_Switch: { name: 'Chuck Foot Switch', alias: 'Pedal chuck', desc: 'Pedal kaki untuk membuka dan menutup chuck hidrolik, sehingga kedua tangan bebas memegang benda kerja.' },
  },
  operations: {
    Spindle_Rotation: {
      label: 'Spindle (M03)',
      steps: [{ t: 0, text: 'M03: spindle berputar dan memutar benda kerja.' }],
    },
    Door: {
      label: 'Buka/Tutup Pintu',
      noSpindle: true,
      focus: 'Chuck',
      view: [0.2, 0.45, 1],
      dist: 1.5,
      steps: [
        { t: 0, text: 'Pintu dibuka untuk memasang benda kerja.' },
        { t: 2.0, text: 'Pintu ditutup. Interlock aktif dan program dapat dijalankan.' },
      ],
    },
    Chuck_Clamp: {
      label: 'Chuck Clamp',
      noSpindle: true,
      fresh: true,
      focus: 'Chuck',
      view: [0.6, 0.35, 1],
      dist: 0.6,
      steps: [{ t: 0, text: 'Pedal kaki ditekan: rahang chuck terbuka, benda kerja dimasukkan, lalu pedal ditekan lagi sehingga rahang menjepit.' }],
    },
    Turret_Index: {
      label: 'Turret Index',
      noSpindle: true,
      focus: 'Turret_Disc',
      view: [0.7, 0.5, 1],
      dist: 0.8,
      steps: [{ t: 0, text: 'Perintah T0202: turret berputar ke stasiun pahat berikutnya, lalu kembali ke T0101.' }],
    },
    Turning_Program: {
      label: 'Jalankan Program',
      focus: 'Workpiece',
      view: [0.35, 0.6, 1],
      dist: 0.5,
      program: [
        { t: 0, code: 'O2001', note: '(facing + turning)' },
        { t: 0.1, code: 'N10 G21 G40 G99', note: 'mm, tanpa kompensasi radius, feed mm/putaran' },
        { t: 0.2, code: 'N20 T0101', note: 'pahat no. 1, offset no. 1' },
        { t: 0.3, code: 'N30 G50 S3000', note: 'batas putaran maksimum 3.000 rpm' },
        { t: 0.4, code: 'N40 G96 S180 M03', note: 'kecepatan potong konstan 180 m/min' },
        { t: 0.5, code: 'N50 G00 X52. Z3. M08', note: 'gerak cepat ke dekat benda kerja, coolant ON' },
        { t: 1.0, code: 'N60 G01 Z0 F0.2', note: 'ke muka ujung' },
        { t: 1.25, code: 'N70 X-1. F0.15', note: 'facing sampai melewati sumbu' },
        { t: 3.75, code: 'N80 G00 X46. Z2.', note: 'posisi awal turning' },
        { t: 4.25, code: 'N90 G01 Z-40. F0.2', note: 'turning Ø46 sepanjang 40 mm' },
        { t: 8.25, code: 'N100 X52.', note: 'pahat keluar' },
        { t: 8.75, code: 'N110 G00 X200. Z100. M09', note: 'kembali ke posisi aman' },
        { t: 9.7, code: 'N120 M05', note: 'spindle berhenti' },
        { t: 9.75, code: 'N130 M30', note: 'program selesai' },
      ],
      steps: [
        { t: 0, text: 'Program dimulai. Pahat no. 1 dipilih, dan spindle berputar dengan kecepatan potong konstan (G96).' },
        { t: 0.5, text: 'G00: turret bergerak cepat ke X52 Z3, di dekat ujung benda kerja.' },
        { t: 1.25, text: 'G01 X-1: facing, pahat bergerak radial ke sumbu. Dengan G96, rpm naik saat diameter mengecil (dibatasi G50).' },
        { t: 3.75, text: 'G00 X46 Z2: pahat diposisikan untuk turning.' },
        { t: 4.25, text: 'G01 Z-40: turning, carriage bergerak ke arah chuck sehingga diameter menjadi Ø46.' },
        { t: 8.25, text: 'Pahat keluar (X52), lalu kembali cepat ke posisi aman X200 Z100. Program selesai.' },
      ],
    },
  },
  sequence: {
    label: 'Simulasi Lengkap',
    spindleFirst: false,
    start: 'Persiapan: mesin sudah di-homing, tool offset dan titik nol benda kerja sudah diukur.',
    focus: 'Chuck',
    view: [0.6, 0.35, 1],
    dist: 0.6,
    ops: [
      { op: 'Chuck_Clamp', prefix: 'Langkah 1/2 · ' },
      { op: 'Turning_Program', prefix: 'Langkah 2/2 · ' },
    ],
    end: 'Selesai. Ujung benda kerja telah di-facing dan diameternya dibubut menjadi Ø46 sepanjang 40 mm.',
  },
};

export const variants = [milling, turning];

export const quiz = [
  {
    q: 'Kepanjangan CNC adalah…',
    options: ['Computer Numerical Control', 'Central Network Computer', 'Computer Normal Cutting', 'Control Number Center'],
    answer: 0,
    explain: 'Gerakan mesin dikendalikan komputer berdasarkan program berisi angka dan kode.',
  },
  {
    q: 'Kode G untuk gerak cepat tanpa memotong (rapid) adalah…',
    options: ['G00', 'G01', 'G02', 'G03'],
    answer: 0,
    explain: 'G00 = rapid, G01 = interpolasi lurus dengan feed, G02/G03 = interpolasi melingkar searah/berlawanan jarum jam.',
  },
  {
    q: 'Kode M untuk menyalakan spindle searah jarum jam adalah…',
    options: ['M03', 'M05', 'M08', 'M30'],
    answer: 0,
    explain: 'M03 = spindle CW, M04 = CCW, M05 = stop, M08 = coolant ON, M30 = akhir program.',
  },
  {
    q: 'Perbedaan G90 dan G91 adalah…',
    options: ['G90 absolut, G91 inkremental', 'G90 inci, G91 mm', 'G90 rapid, G91 feed', 'Tidak ada'],
    answer: 0,
    explain: 'G90: koordinat diukur dari titik nol. G91: koordinat diukur dari posisi terakhir.',
  },
  {
    q: 'Pada program CNC turning, nilai X umumnya menyatakan…',
    options: ['Radius', 'Diameter', 'Panjang', 'Kecepatan'],
    answer: 1,
    explain: 'Pada mesin bubut CNC (mode diameter), X50 berarti diameter 50 mm.',
  },
  {
    q: 'Fungsi G54 adalah…',
    options: ['Memilih titik nol benda kerja (work offset)', 'Menyalakan coolant', 'Memilih alat', 'Mengakhiri program'],
    answer: 0,
    explain: 'G54 (hingga G59) memanggil koordinat titik nol benda kerja yang tersimpan di mesin.',
  },
  {
    q: 'Arti G96 S180 pada mesin bubut CNC adalah…',
    options: ['Putaran tetap 180 rpm', 'Kecepatan potong konstan 180 m/min', 'Feed 180 mm/min', 'Alat nomor 180'],
    answer: 1,
    explain: 'Dengan G96, rpm otomatis menyesuaikan diameter agar Vc tetap. G97 = rpm tetap. G50 membatasi rpm maksimum.',
  },
  {
    q: 'Perintah T0101 pada CNC turning berarti…',
    options: ['Pahat no. 1 dengan offset no. 1', 'Program nomor 101', 'Kecepatan 101', 'Tunggu 1,01 detik'],
    answer: 0,
    explain: 'Dua digit pertama = nomor stasiun turret, dua digit terakhir = nomor offset (geometri & keausan).',
  },
  {
    q: 'Pada CNC milling, kode G43 H01 berfungsi untuk…',
    options: ['Kompensasi panjang alat no. 1', 'Kompensasi radius alat', 'Membatasi rpm', 'Memilih bidang XY'],
    answer: 0,
    explain: 'G43 menambahkan panjang alat (dari tabel offset H01) agar posisi Z ujung alat tepat.',
  },
  {
    q: 'Sebelum menjalankan program baru untuk pertama kali, tindakan yang tepat adalah…',
    options: ['Langsung Cycle Start dengan feed 100%', 'Simulasi grafis, dry run, atau single block dengan feed override rendah', 'Membuka pintu agar terlihat jelas', 'Mematikan coolant dan E-stop'],
    answer: 1,
    explain: 'Pemeriksaan bertahap mencegah tabrakan (crash) akibat kesalahan program atau offset.',
  },
  {
    q: 'Kelebihan utama mesin CNC dibanding mesin konvensional adalah…',
    options: ['Tidak perlu operator sama sekali', 'Presisi dan hasil yang seragam untuk produksi berulang, serta bentuk kompleks', 'Tidak membutuhkan listrik', 'Tidak perlu alat potong'],
    answer: 1,
    explain: 'Program yang sama menghasilkan produk identik berulang kali, termasuk kontur yang sulit dibuat secara manual.',
  },
];
