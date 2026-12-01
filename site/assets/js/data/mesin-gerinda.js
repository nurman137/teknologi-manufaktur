// Konten pembelajaran Mesin Gerinda (gerinda datar & gerinda duduk).
// Kunci pada `components` HARUS sama dengan nama objek di file Blender/GLB.

const estop = {
  name: 'Emergency Stop',
  alias: 'Tombol darurat',
  desc: 'Tombol merah untuk menghentikan mesin seketika dalam keadaan darurat.',
  tip: 'Ketahui letak emergency stop sebelum mulai bekerja.',
};

// ---------------------------------------------------------------------------
// Gerinda datar (surface grinder)
// ---------------------------------------------------------------------------
const datar = {
  id: 'datar',
  label: 'Gerinda Datar',
  machine: {
    title: 'Mesin Gerinda Datar',
    subtitle: 'Surface Grinder',
    model: 'assets/models/gerinda_datar.glb',
  },
  groups: [
    { title: 'Rangka & Panel', keys: ['Base', 'Column', 'Splash_Guard', 'Control_Panel', 'Emergency_Stop'] },
    { title: 'Wheel Head', keys: ['Wheel_Head', 'Motor', 'Spindle', 'Grinding_Wheel', 'Wheel_Guard', 'Coolant_Nozzle', 'Downfeed_Handwheel'] },
    { title: 'Meja & Pencekaman', keys: ['Saddle', 'Cross_Feed_Handwheel', 'Table', 'Table_Handwheel', 'Table_Stops', 'Magnetic_Chuck', 'Chuck_Lever', 'Workpiece'] },
  ],
  components: {
    Base: { name: 'Base', alias: 'Badan mesin', desc: 'Badan besi tuang yang berat dan kaku, berisi sistem hidrolik penggerak meja dan tangki coolant. Kekakuan ini penting untuk ketelitian hasil gerinda hingga ±0,005 mm.' },
    Column: { name: 'Column', alias: 'Tiang', desc: 'Tiang di belakang mesin dengan jalur luncur tempat wheel head bergerak naik-turun.' },
    Splash_Guard: { name: 'Splash Guard', alias: 'Pelindung percikan', desc: 'Pelindung untuk menahan percikan coolant dan serbuk gerinda.' },
    Control_Panel: { name: 'Control Panel', alias: 'Panel kendali', desc: 'Tombol untuk motor spindle, pompa hidrolik meja, coolant, dan magnetic chuck.' },
    Emergency_Stop: estop,
    Wheel_Head: { name: 'Wheel Head', alias: 'Kepala roda', desc: 'Rumah spindle dan motor yang bergerak naik-turun (sumbu Z) untuk mengatur kedalaman pemakanan (down feed).' },
    Motor: { name: 'Spindle Motor', alias: 'Motor spindle', desc: 'Motor yang memutar roda gerinda dengan putaran tinggi (umumnya ±1.500–3.000 rpm).' },
    Spindle: { name: 'Wheel Spindle & Flange', alias: 'Poros roda & flens', desc: 'Poros presisi tempat roda gerinda dijepit di antara dua flens. Roda harus diseimbangkan (balancing) agar tidak bergetar.' },
    Grinding_Wheel: {
      name: 'Grinding Wheel',
      alias: 'Roda gerinda',
      desc: 'Roda abrasif dari butiran keras (aluminium oksida atau silikon karbida) yang diikat bahan perekat (bond). Setiap butir berfungsi sebagai mata potong kecil yang menyayat sangat tipis. Spesifikasinya ditandai kode, misalnya A 46 K 5 V.',
      tip: 'Periksa roda dengan "ring test" sebelum dipasang. Jangan melebihi putaran maksimum yang tertera pada roda.',
    },
    Wheel_Guard: { name: 'Wheel Guard', alias: 'Pelindung roda', desc: 'Penutup roda gerinda yang melindungi operator bila roda pecah. Hanya bagian bawah roda yang terbuka untuk menggerinda.', tip: 'Jangan pernah menjalankan mesin dengan pelindung roda dilepas.' },
    Coolant_Nozzle: { name: 'Coolant Nozzle', alias: 'Selang pendingin', desc: 'Mengalirkan coolant ke daerah gerinda untuk mencegah benda kerja terbakar (burn) dan melengkung karena panas.' },
    Downfeed_Handwheel: { name: 'Downfeed Handwheel', alias: 'Roda tangan down feed', desc: 'Menurunkan wheel head untuk mengatur kedalaman pemakanan. Skala dialnya sangat halus (mis. 0,002 mm per garis).' },
    Saddle: { name: 'Saddle', alias: 'Sadel', desc: 'Bergerak maju-mundur (sumbu Y, cross feed). Setelah setiap langkah meja, saddle bergeser sedikit agar seluruh lebar benda kerja tergerinda.' },
    Cross_Feed_Handwheel: { name: 'Cross Feed Handwheel', alias: 'Roda tangan cross feed', desc: 'Menggerakkan saddle pada sumbu Y secara manual. Pada mesin otomatis, cross feed bergeser sendiri di setiap ujung langkah meja.' },
    Table: { name: 'Table', alias: 'Meja', desc: 'Meja yang bergerak bolak-balik (reciprocating) pada sumbu X, biasanya digerakkan sistem hidrolik.' },
    Table_Handwheel: { name: 'Table Handwheel', alias: 'Roda tangan meja', desc: 'Menggerakkan meja pada sumbu X secara manual saat menyetel posisi.' },
    Table_Stops: { name: 'Table Reversing Dogs', alias: 'Pembatas langkah meja', desc: 'Dua penahan (dog) yang membalik arah gerak meja di ujung langkah. Posisinya diatur agar benda kerja selalu melewati roda sepenuhnya.' },
    Magnetic_Chuck: { name: 'Magnetic Chuck', alias: 'Cekam magnet', desc: 'Meja magnet untuk memegang benda kerja dari bahan feromagnetik (baja, besi tuang). Benda kerja non-magnetik (aluminium, kuningan) harus dijepit dengan ragum atau dipagari blok baja.', tip: 'Bersihkan permukaan chuck dan benda kerja sebelum dimagnetkan, karena serpihan kecil dapat membuat hasil tidak rata.' },
    Chuck_Lever: { name: 'Chuck Lever', alias: 'Tuas magnet', desc: 'Tuas untuk menyalakan (ON) dan mematikan (OFF) gaya magnet pada magnetic chuck.', tip: 'Pastikan magnet ON sebelum roda menyentuh benda kerja. Benda kerja yang terlempar sangat berbahaya.' },
    Workpiece: { name: 'Workpiece', alias: 'Benda kerja', desc: 'Blok baja 200 × 100 × 30 mm. Permukaan atasnya digerinda tipis (pada animasi diperbesar menjadi 1,5 mm agar terlihat) hingga rata dan halus.' },
  },
  operations: {
    Spindle_Rotation: {
      label: 'Spindle Rotation',
      steps: [{ t: 0, text: 'Roda gerinda berputar dengan kecepatan tinggi. Setiap butir abrasif menyayat geram yang sangat kecil.' }],
    },
    Chuck_On: {
      label: 'Magnet ON',
      noSpindle: true,
      fresh: true,
      focus: 'Magnetic_Chuck',
      view: [0.6, 0.7, 1],
      dist: 0.9,
      steps: [{ t: 0, text: 'Benda kerja diletakkan di atas magnetic chuck, lalu tuas diputar ke posisi ON sehingga benda kerja tertahan oleh gaya magnet.' }],
    },
    Surface_Grinding: {
      label: 'Surface Grinding',
      focus: 'Workpiece',
      view: [0.55, 0.6, 1],
      dist: 0.75,
      steps: [
        { t: 0, text: 'Wheel head diturunkan (down feed) sampai roda menyentuh permukaan, lalu ditambah sesuai kedalaman pemakanan.' },
        { t: 1.0, text: 'Meja bergerak bolak-balik (sumbu X). Di setiap ujung langkah, saddle bergeser sedikit (cross feed, sumbu Y) sehingga roda menggerinda pita demi pita.' },
        { t: 7.0, text: 'Seluruh permukaan atas sudah tergerinda rata. Wheel head dinaikkan dan meja kembali ke posisi awal.' },
      ],
    },
  },
  sequence: {
    label: 'Simulasi Lengkap',
    spindleFirst: false,
    start: 'Persiapan: permukaan magnetic chuck dan benda kerja dibersihkan.',
    focus: 'Magnetic_Chuck',
    view: [0.6, 0.7, 1],
    dist: 0.9,
    ops: [
      { op: 'Chuck_On', prefix: 'Langkah 1/2 · ' },
      { op: 'Surface_Grinding', prefix: 'Langkah 2/2 · ' },
    ],
    end: 'Selesai. Spindle dimatikan. Matikan magnet (OFF) sebelum mengangkat benda kerja.',
  },
};

// ---------------------------------------------------------------------------
// Gerinda duduk (pedestal / bench grinder)
// ---------------------------------------------------------------------------
const duduk = {
  id: 'duduk',
  label: 'Gerinda Duduk',
  machine: {
    title: 'Mesin Gerinda Duduk',
    subtitle: 'Pedestal Grinder',
    model: 'assets/models/gerinda_duduk.glb',
  },
  groups: [
    { title: 'Rangka & Motor', keys: ['Pedestal', 'Motor', 'Switch', 'Spindle'] },
    { title: 'Roda & Pengaman', keys: ['Coarse_Wheel', 'Fine_Wheel', 'Wheel_Guards', 'Tool_Rests', 'Spark_Guards', 'Eye_Shields'] },
    { title: 'Benda Kerja', keys: ['Tool_Bit'] },
  ],
  components: {
    Pedestal: { name: 'Pedestal', alias: 'Tiang dudukan', desc: 'Tiang besi yang dibaut ke lantai sebagai dudukan motor gerinda.' },
    Motor: { name: 'Motor', alias: 'Motor', desc: 'Motor listrik dengan poros keluar di kedua sisi. Masing-masing ujung poros memegang satu roda gerinda.' },
    Switch: { name: 'Switch', alias: 'Saklar', desc: 'Tombol on/off motor.' },
    Spindle: { name: 'Spindle & Flange', alias: 'Poros & flens', desc: 'Poros motor tempat roda dijepit di antara dua flens. Ulir di sisi kiri berarah kiri agar mur tidak kendur saat berputar.' },
    Coarse_Wheel: { name: 'Coarse Wheel', alias: 'Roda kasar', desc: 'Roda dengan butiran kasar (mis. grit 36) untuk membuang bahan dengan cepat, misalnya membentuk pahat atau menghilangkan bram besar.' },
    Fine_Wheel: { name: 'Fine Wheel', alias: 'Roda halus', desc: 'Roda dengan butiran halus (mis. grit 60–80) untuk penyelesaian dan penajaman akhir pahat atau mata bor.' },
    Wheel_Guards: { name: 'Wheel Guards', alias: 'Pelindung roda', desc: 'Penutup roda yang menahan pecahan bila roda pecah. Hanya bagian depan-atas roda yang terbuka. Pada model ini tutup sisi luar dibuat transparan agar roda terlihat.', tip: 'Jangan menggerinda di sisi samping roda lurus (straight wheel). Sisi roda tidak dirancang menahan beban samping.' },
    Tool_Rests: {
      name: 'Tool Rests',
      alias: 'Penyangga benda kerja',
      desc: 'Penyangga tempat menumpu benda kerja saat menggerinda.',
      tip: 'Celah tool rest dengan roda maksimum 3 mm. Celah yang besar dapat menjepit benda kerja di antara rest dan roda.',
    },
    Spark_Guards: { name: 'Spark Guards (Tongue Guard)', alias: 'Pelindung atas', desc: 'Pelat di atas bukaan roda. Celahnya dengan roda diatur maksimum ±6 mm dan disetel ulang ketika roda mengecil.' },
    Eye_Shields: { name: 'Eye Shields', alias: 'Pelindung mata', desc: 'Kaca pelindung transparan di depan roda untuk menahan percikan bunga api dan serpihan.', tip: 'Meskipun ada eye shield, tetap wajib memakai safety glasses atau face shield.' },
    Tool_Bit: { name: 'HSS Tool Bit', alias: 'Pahat bubut HSS', desc: 'Contoh benda kerja yang sering diasah di gerinda duduk: pahat bubut HSS. Pahat dicelup air sesekali agar tidak terlalu panas dan kekerasannya tidak turun.' },
  },
  operations: {
    Spindle_Rotation: {
      label: 'Spindle Rotation',
      steps: [{ t: 0, text: 'Kedua roda berputar. Permukaan depan roda bergerak ke bawah, ke arah tool rest, sehingga benda kerja tertekan ke penyangga.' }],
    },
    Tool_Sharpening: {
      label: 'Mengasah Pahat',
      focus: 'Fine_Wheel',
      view: [0.3, 0.35, 1],
      dist: 0.5,
      steps: [
        { t: 0, text: 'Pahat HSS ditumpu di atas tool rest roda halus.' },
        { t: 1.3, text: 'Pahat ditekan ringan ke permukaan roda dan digeser kiri-kanan agar roda aus merata. Sudut pahat dijaga tetap.' },
        { t: 4.2, text: 'Pahat diangkat. Muka hasil asah terlihat mengkilap. Dinginkan pahat dengan air secara berkala.' },
      ],
    },
  },
  sequence: {
    label: 'Simulasi Lengkap',
    start: 'Langkah 1/2 · Mesin dinyalakan. Tunggu sampai putaran roda stabil, dan jangan berdiri tepat di depan roda saat start.',
    focus: 'Fine_Wheel',
    view: [0.3, 0.35, 1],
    dist: 0.5,
    ops: [{ op: 'Tool_Sharpening', prefix: 'Langkah 2/2 · ' }],
    end: 'Selesai. Mesin dimatikan. Jangan menghentikan roda dengan menekan benda kerja.',
  },
};

export const variants = [datar, duduk];

export const quiz = [
  {
    q: 'Kelebihan utama proses gerinda dibanding frais atau bubut adalah…',
    options: ['Pemakanan sangat besar', 'Ketelitian dan kehalusan permukaan yang tinggi', 'Tidak memerlukan pendingin', 'Bisa membuat lubang'],
    answer: 1,
    explain: 'Gerinda menyayat sangat tipis dengan banyak butir abrasif, sehingga hasilnya sangat presisi dan halus, termasuk pada bahan yang sudah dikeraskan.',
  },
  {
    q: 'Benda kerja di gerinda datar umumnya dipegang dengan…',
    options: ['Three-jaw chuck', 'Magnetic chuck', 'Collet', 'Tangan'],
    answer: 1,
    explain: 'Magnetic chuck memegang benda kerja feromagnetik secara merata tanpa ragum.',
  },
  {
    q: 'Benda kerja dari aluminium akan digerinda datar. Yang benar adalah…',
    options: ['Langsung diletakkan di magnetic chuck', 'Dijepit ragum atau dipagari blok baja karena aluminium tidak dapat ditarik magnet', 'Dipegang tangan', 'Tidak bisa digerinda sama sekali'],
    answer: 1,
    explain: 'Aluminium tidak bersifat magnetik, sehingga perlu penjepit mekanis.',
  },
  {
    q: 'Pada gerinda datar, gerak meja bolak-balik terjadi pada sumbu…',
    options: ['X', 'Y', 'Z', 'Tidak bergerak'],
    answer: 0,
    explain: 'X = meja bolak-balik, Y = cross feed (saddle), Z = down feed (wheel head).',
  },
  {
    q: 'Roda gerinda Ø200 mm berputar 2.800 rpm. Kecepatan kelilingnya mendekati…',
    options: ['2,9 m/s', '29 m/s', '290 m/s', '0,29 m/s'],
    answer: 1,
    explain: 'v = π × D × n / 60.000 = 3,14 × 200 × 2.800 / 60.000 ≈ 29,3 m/s.',
  },
  {
    q: 'Celah maksimum antara tool rest dan roda pada gerinda duduk adalah…',
    options: ['3 mm', '10 mm', '25 mm', 'Bebas'],
    answer: 0,
    explain: 'Celah lebih dari 3 mm dapat menjepit benda kerja di antara rest dan roda, sehingga benda kerja tertarik atau roda pecah.',
  },
  {
    q: '"Ring test" pada roda gerinda dilakukan untuk…',
    options: ['Mengukur diameter', 'Memeriksa adanya retak sebelum roda dipasang', 'Menyeimbangkan roda', 'Menajamkan roda'],
    answer: 1,
    explain: 'Roda yang baik berbunyi nyaring saat diketuk ringan. Bunyi sumbang menandakan retak, dan roda tersebut tidak boleh dipakai.',
  },
  {
    q: 'Saat menghidupkan gerinda, operator sebaiknya…',
    options: ['Berdiri tepat di depan roda', 'Berdiri di samping roda sampai putaran stabil', 'Menyentuhkan benda kerja segera', 'Melepas pelindung'],
    answer: 1,
    explain: 'Roda yang retak paling mungkin pecah saat start. Berdiri di samping menghindari lintasan pecahan.',
  },
  {
    q: 'Fungsi dressing pada roda gerinda adalah…',
    options: ['Mewarnai roda', 'Membuka butir tajam baru dan meratakan permukaan roda', 'Mendinginkan roda', 'Mengencangkan flens'],
    answer: 1,
    explain: 'Dressing (dengan diamond dresser) membuang butir tumpul dan kotoran yang menyumbat, serta membuat roda kembali rata (truing).',
  },
  {
    q: 'Manakah tindakan yang MELANGGAR K3 saat menggerinda?',
    options: ['Memakai safety glasses', 'Menggerinda di sisi samping roda lurus', 'Mengatur celah tool rest ≤ 3 mm', 'Mendinginkan pahat di air'],
    answer: 1,
    explain: 'Sisi roda lurus tidak dirancang menahan beban samping, sehingga roda dapat pecah.',
  },
];
