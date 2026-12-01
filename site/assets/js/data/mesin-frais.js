// Konten pembelajaran Mesin Frais Konvensional (vertikal & horizontal).
// Kunci pada `components` HARUS sama dengan nama objek di file Blender/GLB.

// ---------------------------------------------------------------------------
// Komponen yang sama pada kedua tipe (knee-type)
// ---------------------------------------------------------------------------
const shared = {
  Base: {
    name: 'Base',
    alias: 'Alas mesin',
    desc: 'Dasar mesin dari besi tuang (cast iron) yang menopang seluruh bagian mesin dan meredam getaran. Biasanya juga berfungsi sebagai bak penampung coolant.',
  },
  Column: {
    name: 'Column',
    alias: 'Tiang / badan mesin',
    desc: 'Rangka tegak utama yang berisi motor penggerak, gear train untuk putaran spindle, dan mekanisme feeding. Bagian depannya memiliki guideways (dovetail) tempat knee bergerak naik-turun.',
  },
  Elevating_Screw: {
    name: 'Elevating Screw',
    alias: 'Ulir pengangkat knee',
    desc: 'Poros berulir vertikal yang menopang knee dan mengubah putaran knee crank menjadi gerak naik-turun (sumbu Z).',
  },
  Knee: {
    name: 'Knee',
    alias: 'Lutut / meja tegak',
    desc: 'Bagian berbentuk siku yang dapat bergerak naik-turun sepanjang column (sumbu Z). Knee membawa saddle, table, dan benda kerja. Gerak knee dipakai untuk mengatur depth of cut.',
    tip: 'Kunci knee (knee lock) setelah kedalaman diatur agar tidak turun atau bergetar saat pemotongan.',
  },
  Knee_Crank: {
    name: 'Knee Crank',
    alias: 'Engkol pengangkat knee',
    desc: 'Engkol untuk menaikkan atau menurunkan knee secara manual. Dilengkapi graduated dial untuk mengatur kedalaman pemakanan dengan teliti.',
    tip: 'Lepaskan engkol dari porosnya setelah dipakai (pada mesin yang memakai engkol lepas) agar tidak berputar dan melukai.',
  },
  Saddle: {
    name: 'Saddle',
    alias: 'Sadel / eretan lintang',
    desc: 'Bergerak maju-mundur di atas knee, mendekati atau menjauhi column (sumbu Y, gerak melintang / cross feed). Saddle membawa table.',
  },
  Saddle_Handwheel: {
    name: 'Cross Feed Handwheel',
    alias: 'Roda tangan gerak melintang',
    desc: 'Roda tangan di depan knee untuk menggerakkan saddle pada sumbu Y. Graduated dial menunjukkan besar pergeseran.',
  },
  Table: {
    name: 'Table',
    alias: 'Meja mesin',
    desc: 'Meja tempat memasang vise atau benda kerja, dengan T-slot untuk baut pengikat. Table bergerak memanjang ke kiri-kanan (sumbu X, longitudinal feed).',
    tip: 'Jangan meletakkan alat atau kunci di atas table, dan jaga T-slot bersih dari geram.',
  },
  Table_Handwheel: {
    name: 'Table Handwheel',
    alias: 'Roda tangan gerak memanjang',
    desc: 'Roda tangan di ujung table untuk menggerakkan table pada sumbu X secara manual, misalnya saat menyetel posisi atau pemakanan halus.',
  },
  Power_Feed: {
    name: 'Power Feed',
    alias: 'Penggerak otomatis table',
    desc: 'Unit motor yang menggerakkan table secara otomatis dengan kecepatan feed yang dapat diatur. Hasil permukaan lebih rata dibanding pemakanan manual. Tuasnya menentukan arah gerak kiri, kanan, atau berhenti.',
    tip: 'Pasang dan periksa stopper (limit dog) agar table berhenti sebelum cutter menabrak vise atau ujung langkah.',
  },
  Vise: {
    name: 'Machine Vise',
    alias: 'Ragum mesin',
    desc: 'Alat pencekam benda kerja yang dibaut pada table. Terdiri atas fixed jaw, movable jaw, dan screw. Benda kerja ditopang parallel bar agar posisinya rata dan tidak terpotong cutter.',
    tip: 'Kencangkan ragum dengan tangan (tidak dipukul), lepas tuas ragum sebelum mesin dijalankan, dan pastikan rahang ragum tidak berada di lintasan cutter.',
  },
  Workpiece: {
    name: 'Workpiece',
    alias: 'Benda kerja',
    desc: 'Bahan yang dibentuk. Pada mesin frais, benda kerja bergerak (feed motion) bersama table, sedangkan cutter berputar (cutting motion). Warna kusam menandakan bahan mentah, warna mengkilap menandakan permukaan hasil pemesinan.',
  },
  Emergency_Stop: {
    name: 'Emergency Stop',
    alias: 'Tombol darurat',
    desc: 'Tombol merah untuk menghentikan seluruh gerakan mesin seketika dalam keadaan darurat.',
    tip: 'Ketahui letak emergency stop sebelum mulai bekerja.',
  },
  Motor: {
    name: 'Main Motor',
    alias: 'Motor utama',
    desc: 'Motor listrik yang memutar spindle melalui belt dan/atau roda gigi.',
  },
  Speed_Levers: {
    name: 'Speed Levers',
    alias: 'Tuas pengatur putaran',
    desc: 'Tuas untuk memilih spindle speed (rpm) sesuai tabel pada mesin. Nilai rpm dihitung dari cutting speed dan diameter cutter.',
    tip: 'Ubah posisi tuas hanya ketika spindle benar-benar berhenti.',
  },
  Coolant_Nozzle: {
    name: 'Coolant Nozzle',
    alias: 'Selang pendingin',
    desc: 'Selang fleksibel untuk mengalirkan coolant ke daerah pemotongan. Coolant mendinginkan cutter, melumasi, dan membantu membuang geram.',
  },
};

const pick = (...keys) => Object.fromEntries(keys.map((k) => [k, shared[k]]));

// ---------------------------------------------------------------------------
// Frais vertikal
// ---------------------------------------------------------------------------
const vertikal = {
  id: 'vertikal',
  label: 'Frais Vertikal',
  machine: {
    title: 'Mesin Frais Vertikal',
    subtitle: 'Vertical Milling Machine',
    model: 'assets/models/frais_vertikal.glb',
  },
  groups: [
    { title: 'Rangka', keys: ['Base', 'Column', 'Ram', 'Elevating_Screw', 'Emergency_Stop'] },
    { title: 'Head & Spindle', keys: ['Head', 'Motor', 'Speed_Levers', 'Quill', 'Quill_Feed_Handle', 'Spindle', 'End_Mill', 'Coolant_Nozzle'] },
    { title: 'Knee, Saddle & Table', keys: ['Knee', 'Knee_Crank', 'Saddle', 'Saddle_Handwheel', 'Table', 'Table_Handwheel', 'Power_Feed'] },
    { title: 'Pencekaman', keys: ['Vise', 'Workpiece'] },
  ],
  components: {
    ...pick('Base', 'Column', 'Elevating_Screw', 'Emergency_Stop', 'Motor', 'Speed_Levers', 'Coolant_Nozzle',
      'Knee', 'Knee_Crank', 'Saddle', 'Saddle_Handwheel', 'Table', 'Table_Handwheel', 'Power_Feed', 'Vise', 'Workpiece'),
    Ram: {
      name: 'Ram',
      alias: 'Lengan atas',
      desc: 'Lengan di atas column yang menopang head. Pada tipe turret, ram dapat digeser maju-mundur dan diputar sehingga posisi head dapat disesuaikan dengan benda kerja.',
    },
    Head: {
      name: 'Vertical Head',
      alias: 'Kepala frais',
      desc: 'Rumah spindle yang posisinya tegak lurus table. Berisi sistem transmisi putaran dari motor ke spindle. Pada banyak mesin, head dapat dimiringkan untuk membuat bidang miring.',
    },
    Quill: {
      name: 'Quill',
      alias: 'Selongsong spindle',
      desc: 'Selongsong yang membawa spindle dan dapat digerakkan naik-turun. Gerak quill dipakai untuk drilling, boring, dan menyetel kedalaman secara halus.',
      tip: 'Kunci quill (quill lock) saat melakukan milling agar cutter tidak bergetar.',
    },
    Quill_Feed_Handle: {
      name: 'Quill Feed Handle',
      alias: 'Tuas penurun quill',
      desc: 'Tuas berlengan tiga untuk menurunkan dan menaikkan quill secara manual, seperti pada mesin bor.',
    },
    Spindle: {
      name: 'Spindle & Tool Holder',
      alias: 'Poros utama & pemegang alat potong',
      desc: 'Spindle berputar dan memutar cutter. Cutter dipasang melalui tool holder, misalnya collet chuck untuk end mill atau arbor pendek untuk face mill.',
    },
    End_Mill: {
      name: 'End Mill',
      alias: 'Pisau jari',
      desc: 'Cutter berbentuk silinder dengan gigi potong di sisi dan ujungnya (flute). Dipakai untuk membuat alur (slot), kantong (pocket), bahu (step), dan kontur. Di sini end mill Ø16 mm dengan 4 flute.',
      tip: 'Jangan pernah menyentuh cutter yang berputar atau membersihkan geram di dekatnya dengan tangan.',
    },
  },
  operations: {
    Spindle_Rotation: {
      label: 'Spindle Rotation',
      steps: [{ t: 0, text: 'Spindle berputar searah jarum jam dilihat dari atas (putaran kanan). End mill melakukan cutting motion.' }],
    },
    Axis_XYZ: {
      label: 'Gerak Sumbu X-Y-Z',
      noSpindle: true,
      focus: 'Knee',
      view: [0.9, 0.55, 1],
      dist: 2.3,
      steps: [
        { t: 0, text: 'Sumbu X: table bergerak memanjang ke kanan-kiri (table handwheel / power feed).' },
        { t: 2.5, text: 'Sumbu Y: saddle bergerak melintang mendekati atau menjauhi column (cross feed handwheel).' },
        { t: 5.0, text: 'Sumbu Z: knee bergerak naik-turun (knee crank), dipakai untuk mengatur depth of cut.' },
      ],
    },
    Quill_Feed: {
      label: 'Quill Feed',
      focus: 'Quill',
      view: [0.8, 0.35, 1],
      dist: 1.0,
      steps: [
        { t: 0, text: 'Table digeser agar benda kerja tidak berada di bawah cutter.' },
        { t: 1.0, text: 'Quill feed handle diputar sehingga quill dan spindle turun. Gerak ini dipakai untuk drilling atau menyetel kedalaman.' },
        { t: 3.0, text: 'Quill dinaikkan kembali, lalu table kembali ke posisi semula.' },
      ],
    },
    Slot_Milling: {
      label: 'Slot Milling',
      focus: 'Vise',
      view: [0.45, 0.8, 1],
      dist: 0.5,
      steps: [
        { t: 0, text: 'Table digeser sehingga end mill berada di luar ujung benda kerja.' },
        { t: 1.0, text: 'Knee dinaikkan untuk mengatur depth of cut (kedalaman alur 8 mm).' },
        { t: 2.0, text: 'Table bergerak memanjang (feed sumbu X). End mill yang berputar menyayat benda kerja dan membentuk alur selebar diameternya (16 mm).' },
        { t: 8.0, text: 'Knee diturunkan, lalu table kembali ke posisi awal. Alur selesai dibuat.' },
      ],
    },
  },
  sequence: {
    label: 'Simulasi Lengkap',
    start: 'Langkah 1/2 · Spindle dinyalakan. End mill mulai berputar.',
    focus: 'Vise',
    view: [0.45, 0.8, 1],
    dist: 0.5,
    ops: [{ op: 'Slot_Milling', prefix: 'Langkah 2/2 · Slot milling: ' }],
    end: 'Selesai. Spindle dimatikan. Benda kerja kini memiliki alur 16 × 8 mm sepanjang 100 mm.',
  },
};

// ---------------------------------------------------------------------------
// Frais horizontal
// ---------------------------------------------------------------------------
const horizontal = {
  id: 'horizontal',
  label: 'Frais Horizontal',
  machine: {
    title: 'Mesin Frais Horizontal',
    subtitle: 'Horizontal Milling Machine',
    model: 'assets/models/frais_horizontal.glb',
  },
  groups: [
    { title: 'Rangka', keys: ['Base', 'Column', 'Overarm', 'Arbor_Support', 'Elevating_Screw', 'Emergency_Stop'] },
    { title: 'Spindle & Cutter', keys: ['Motor', 'Speed_Levers', 'Spindle', 'Arbor', 'Milling_Cutter', 'Coolant_Nozzle'] },
    { title: 'Knee, Saddle & Table', keys: ['Knee', 'Knee_Crank', 'Saddle', 'Saddle_Handwheel', 'Table', 'Table_Handwheel', 'Power_Feed'] },
    { title: 'Pencekaman', keys: ['Vise', 'Workpiece'] },
  ],
  components: {
    ...pick('Base', 'Column', 'Elevating_Screw', 'Emergency_Stop', 'Motor', 'Speed_Levers', 'Coolant_Nozzle',
      'Knee', 'Knee_Crank', 'Saddle', 'Saddle_Handwheel', 'Table', 'Table_Handwheel', 'Power_Feed', 'Vise', 'Workpiece'),
    Overarm: {
      name: 'Overarm',
      alias: 'Lengan atas',
      desc: 'Lengan di atas column yang dapat digeser maju-mundur dan dikunci. Overarm menopang arbor support.',
    },
    Arbor_Support: {
      name: 'Arbor Support',
      alias: 'Penyangga arbor',
      desc: 'Penyangga berbantalan (bearing) yang menopang ujung luar arbor, sehingga arbor tidak melentur dan bergetar saat memotong.',
      tip: 'Pasang arbor support sedekat mungkin dengan cutter, dan kencangkan sebelum mesin dijalankan.',
    },
    Spindle: {
      name: 'Spindle',
      alias: 'Poros utama',
      desc: 'Poros utama horizontal yang keluar dari column. Ujungnya memiliki lubang tirus dan drive key untuk memasang dan memutar arbor.',
    },
    Arbor: {
      name: 'Arbor',
      alias: 'Poros pemegang cutter',
      desc: 'Poros panjang tempat memasang cutter. Posisi cutter diatur dengan spacing collar (cincin pengatur jarak), lalu dikunci dengan arbor nut.',
    },
    Milling_Cutter: {
      name: 'Plain Milling Cutter',
      alias: 'Pisau frais datar (slab cutter)',
      desc: 'Cutter berbentuk silinder dengan gigi di sekeliling permukaannya, dipasang pada arbor. Dipakai untuk meratakan permukaan yang lebar (slab milling). Cutter lain untuk frais horizontal: side and face cutter, slitting saw, dan form cutter.',
      tip: 'Jangan pernah menyentuh cutter yang berputar atau membersihkan geram di dekatnya dengan tangan.',
    },
  },
  operations: {
    Spindle_Rotation: {
      label: 'Spindle Rotation',
      steps: [{ t: 0, text: 'Spindle, arbor, dan cutter berputar (cutting motion). Sumbu putar sejajar permukaan table.' }],
    },
    Axis_XYZ: {
      label: 'Gerak Sumbu X-Y-Z',
      noSpindle: true,
      focus: 'Knee',
      view: [0.9, 0.55, 1],
      dist: 2.3,
      steps: [
        { t: 0, text: 'Sumbu X: table bergerak memanjang ke kanan-kiri (table handwheel / power feed).' },
        { t: 2.5, text: 'Sumbu Y: saddle bergerak melintang mendekati atau menjauhi column (cross feed handwheel).' },
        { t: 5.0, text: 'Sumbu Z: knee bergerak naik-turun (knee crank), dipakai untuk mengatur depth of cut.' },
      ],
    },
    Slab_Milling: {
      label: 'Slab Milling',
      focus: 'Vise',
      view: [1, 0.6, 0.35],
      dist: 0.7,
      steps: [
        { t: 0, text: 'Table digeser sehingga cutter berada di luar ujung benda kerja.' },
        { t: 1.0, text: 'Knee dinaikkan untuk mengatur depth of cut (3 mm).' },
        { t: 2.0, text: 'Table bergerak memanjang (feed sumbu X). Cutter berputar berlawanan arah gerak benda kerja (up milling / conventional milling) dan meratakan seluruh permukaan atas.' },
        { t: 8.0, text: 'Knee diturunkan, lalu table kembali ke posisi awal. Permukaan atas kini rata dan mengkilap.' },
      ],
    },
  },
  sequence: {
    label: 'Simulasi Lengkap',
    start: 'Langkah 1/2 · Spindle dinyalakan. Cutter mulai berputar.',
    focus: 'Vise',
    view: [1, 0.6, 0.35],
    dist: 0.7,
    ops: [{ op: 'Slab_Milling', prefix: 'Langkah 2/2 · Slab milling: ' }],
    end: 'Selesai. Spindle dimatikan. Permukaan atas benda kerja telah diratakan sedalam 3 mm.',
  },
};

export const variants = [vertikal, horizontal];

// Cutting speed acuan untuk milling (m/min).
export const cuttingSpeeds = [
  { material: 'Baja karbon rendah (mild steel)', hss: [20, 30], carbide: [80, 150] },
  { material: 'Baja karbon menengah', hss: [15, 25], carbide: [60, 120] },
  { material: 'Besi tuang (cast iron)', hss: [15, 25], carbide: [60, 100] },
  { material: 'Kuningan (brass)', hss: [40, 70], carbide: [120, 200] },
  { material: 'Aluminium', hss: [60, 150], carbide: [200, 500] },
];

export const quiz = [
  {
    q: 'Pada mesin frais, cutting motion (gerak potong utama) dilakukan oleh…',
    options: ['Benda kerja yang berputar', 'Cutter yang berputar', 'Table yang bergerak', 'Knee yang naik-turun'],
    answer: 1,
    explain: 'Berbeda dengan mesin bubut, pada mesin frais cutter yang berputar, sedangkan benda kerja bergerak (feed motion) bersama table.',
  },
  {
    q: 'Perbedaan utama mesin frais vertikal dan horizontal terletak pada…',
    options: ['Warna mesin', 'Arah sumbu spindle terhadap table', 'Jumlah table', 'Bahan benda kerja'],
    answer: 1,
    explain: 'Pada frais vertikal sumbu spindle tegak lurus table, sedangkan pada frais horizontal sumbu spindle sejajar table.',
  },
  {
    q: 'Komponen yang bergerak naik-turun sepanjang column dan digunakan untuk mengatur depth of cut adalah…',
    options: ['Saddle', 'Table', 'Knee', 'Overarm'],
    answer: 2,
    explain: 'Knee bergerak pada sumbu Z dan membawa saddle, table, serta benda kerja.',
  },
  {
    q: 'Gerak table ke kanan-kiri (memanjang) pada mesin frais disebut gerak pada sumbu…',
    options: ['X', 'Y', 'Z', 'A'],
    answer: 0,
    explain: 'Sumbu X = memanjang (table), Y = melintang (saddle), Z = vertikal (knee atau quill).',
  },
  {
    q: 'Cutter yang cocok untuk membuat alur (slot) pada mesin frais vertikal adalah…',
    options: ['Plain milling cutter', 'End mill', 'Slitting saw', 'Fly cutter'],
    answer: 1,
    explain: 'End mill memiliki gigi di sisi dan ujung, sehingga dapat membuat alur, kantong, dan bahu.',
  },
  {
    q: 'Fungsi arbor support pada mesin frais horizontal adalah…',
    options: ['Memutar cutter', 'Menopang ujung luar arbor agar tidak melentur', 'Mengatur kecepatan', 'Mencekam benda kerja'],
    answer: 1,
    explain: 'Arbor yang panjang akan melentur dan bergetar jika ujungnya tidak ditopang.',
  },
  {
    q: 'End mill Ø16 mm (HSS) digunakan untuk memotong baja lunak dengan Vc = 25 m/min. Spindle speed yang sesuai mendekati…',
    options: ['50 rpm', '157 rpm', '497 rpm', '1570 rpm'],
    answer: 2,
    explain: 'n = (1000 × 25) / (3,14 × 16) ≈ 497 rpm. Pada mesin frais, D adalah diameter cutter.',
  },
  {
    q: 'Cutter 4 gigi berputar 500 rpm dengan feed per tooth 0,05 mm. Feed rate table adalah…',
    options: ['25 mm/min', '100 mm/min', '200 mm/min', '2000 mm/min'],
    answer: 1,
    explain: 'vf = fz × z × n = 0,05 × 4 × 500 = 100 mm/min.',
  },
  {
    q: 'Pada up milling (conventional milling), arah putar cutter di daerah potong…',
    options: ['Searah gerak benda kerja', 'Berlawanan dengan arah gerak benda kerja', 'Tegak lurus gerak benda kerja', 'Tidak berpengaruh'],
    answer: 1,
    explain: 'Up milling: putaran cutter melawan arah feed, sehingga tebal geram dimulai dari nol. Down (climb) milling: searah feed, sehingga memerlukan mesin tanpa backlash.',
  },
  {
    q: 'Mengapa benda kerja di ragum ditopang dengan parallel bar?',
    options: ['Agar lebih berat', 'Agar posisinya rata dan cukup tinggi di atas rahang ragum', 'Agar mudah berputar', 'Untuk mendinginkan benda kerja'],
    answer: 1,
    explain: 'Parallel bar membuat benda kerja sejajar dan terangkat, sehingga cutter tidak mengenai rahang ragum.',
  },
  {
    q: 'Manakah tindakan yang MELANGGAR K3 saat bekerja di mesin frais?',
    options: ['Memakai safety glasses', 'Membersihkan geram dengan kuas saat spindle berhenti', 'Mengukur benda kerja saat cutter masih berputar', 'Mengencangkan ragum sebelum mesin dijalankan'],
    answer: 2,
    explain: 'Mengukur saat cutter berputar sangat berbahaya. Matikan spindle terlebih dahulu.',
  },
  {
    q: 'Quill pada mesin frais vertikal terutama digunakan untuk…',
    options: ['Gerak naik-turun spindle, misalnya untuk drilling', 'Menggerakkan table', 'Mendinginkan cutter', 'Memutar ragum'],
    answer: 0,
    explain: 'Quill membawa spindle naik-turun seperti pada mesin bor.',
  },
];
