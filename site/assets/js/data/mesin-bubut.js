// Konten pembelajaran Mesin Bubut Konvensional.
// Kunci pada `components` HARUS sama dengan nama objek di file Blender/GLB.

export const machine = {
  id: 'mesin-bubut',
  title: 'Mesin Bubut Konvensional',
  subtitle: 'Engine Lathe',
  model: 'assets/models/mesin_bubut.glb',
};

export const groups = [
  { title: 'Rangka & Pelindung', keys: ['Bed', 'Stand', 'Rack', 'Chip_Tray', 'Splash_Guard'] },
  { title: 'Headstock & Pencekaman', keys: ['Headstock', 'Speed_Levers', 'Emergency_Stop', 'Spindle', 'Chuck', 'Chuck_Jaws', 'Workpiece'] },
  { title: 'Carriage', keys: ['Saddle', 'Apron', 'Carriage_Handwheel', 'Half_Nut_Lever', 'Cross_Slide', 'Cross_Slide_Handwheel', 'Compound_Rest', 'Tool_Post', 'Cutting_Tool'] },
  { title: 'Sistem Feeding', keys: ['Gearbox', 'Lead_Screw', 'Feed_Rod'] },
  { title: 'Tailstock', keys: ['Tailstock', 'Tailstock_Quill', 'Tailstock_Handwheel'] },
];

export const components = {
  Bed: {
    name: 'Bed',
    alias: 'Meja / alas mesin',
    desc: 'Rangka utama dari besi tuang (cast iron) yang kaku dan meredam getaran. Di atasnya terdapat guideways (prismatic V-way dan flat way) yang menjadi lintasan carriage dan tailstock, sehingga keduanya bergerak lurus dan sejajar sumbu spindle.',
    tip: 'Jangan meletakkan kunci, alat ukur, atau benda lain di atas guideways. Jaga agar tetap bersih dan terlumasi.',
  },
  Stand: {
    name: 'Stand / Cabinet',
    alias: 'Kaki mesin',
    desc: 'Penopang bed. Kaki sisi headstock biasanya berisi main motor dan panel kelistrikan, sedangkan kaki lainnya dapat dipakai sebagai lemari alat. Mesin harus terpasang rata (leveling) agar hasil bubutan presisi.',
  },
  Rack: {
    name: 'Rack',
    alias: 'Batang gigi',
    desc: 'Batang bergigi yang terpasang di sepanjang sisi depan bed. Pinion dari carriage handwheel berkait dengan rack ini sehingga carriage dapat digerakkan secara manual.',
  },
  Chip_Tray: {
    name: 'Chip Tray',
    alias: 'Bak geram',
    desc: 'Menampung chips (geram) hasil pemotongan dan coolant yang menetes.',
    tip: 'K3: bersihkan geram dengan sikat atau chip hook, jangan dengan tangan, karena geram logam tajam dan panas.',
  },
  Splash_Guard: {
    name: 'Splash Guard',
    alias: 'Pelindung percikan',
    desc: 'Pelindung di belakang area kerja untuk menahan lemparan geram dan percikan coolant.',
  },
  Headstock: {
    name: 'Headstock',
    alias: 'Kepala tetap',
    desc: 'Bagian di sisi kiri mesin yang berisi spindle, bearing, dan gear train (susunan roda gigi) yang meneruskan putaran dari motor. Spindle speed (rpm) dipilih melalui speed levers sesuai tabel pada pelat di headstock.',
    tip: 'Ubah posisi tuas kecepatan hanya ketika spindle benar-benar berhenti, agar roda gigi tidak rusak.',
  },
  Speed_Levers: {
    name: 'Speed Levers',
    alias: 'Tuas pengatur putaran',
    desc: 'Tuas untuk memilih kombinasi roda gigi di headstock sehingga diperoleh spindle speed tertentu. Nilai rpm dihitung dari cutting speed dan diameter benda kerja (lihat kalkulator di bawah). Pada mesin konvensional, pilih rpm terdekat yang lebih rendah dari hasil perhitungan.',
  },
  Emergency_Stop: {
    name: 'Emergency Stop',
    alias: 'Tombol darurat',
    desc: 'Tombol merah berbentuk jamur untuk menghentikan seluruh gerakan mesin seketika dalam keadaan darurat.',
    tip: 'K3: ketahui letak emergency stop sebelum mulai bekerja dan pastikan tidak terhalang.',
  },
  Spindle: {
    name: 'Spindle',
    alias: 'Poros utama',
    desc: 'Poros utama berongga (hollow spindle) yang ditumpu bearing di dalam headstock. Spindle memutar chuck dan benda kerja. Rongganya memungkinkan batang panjang dimasukkan menembus headstock. Bagian ujungnya disebut spindle nose, tempat memasang chuck atau faceplate.',
  },
  Chuck: {
    name: 'Three-Jaw Chuck',
    alias: 'Cekam rahang tiga',
    desc: 'Alat pencekam benda kerja yang dipasang pada spindle nose. Pada self-centering three-jaw chuck, ketiga jaws bergerak bersamaan ketika chuck key diputar, sehingga benda kerja bulat otomatis berada di tengah (center). Untuk benda tidak bulat atau yang perlu disetel eksentrik digunakan four-jaw independent chuck.',
    tip: 'K3: jangan pernah meninggalkan chuck key menempel di chuck. Kunci dapat terlempar saat mesin dinyalakan.',
  },
  Chuck_Jaws: {
    name: 'Chuck Jaws',
    alias: 'Rahang cekam',
    desc: 'Tiga rahang bertingkat yang mencekam benda kerja dari luar (external) maupun dari dalam (internal). Benda kerja harus tercekam cukup dalam dan overhang tidak terlalu panjang. Sebagai patokan umum, sekitar 3 kali diameter tanpa topangan tailstock.',
  },
  Workpiece: {
    name: 'Workpiece',
    alias: 'Benda kerja',
    desc: 'Bahan yang akan dibentuk. Benda kerja berputar bersama chuck (cutting motion), sedangkan pahat bergerak menyayat (feed motion). Pada model ini, warna kusam menandakan permukaan bahan mentah (raw stock) dan warna mengkilap menandakan permukaan hasil pembubutan.',
  },
  Saddle: {
    name: 'Saddle',
    alias: 'Sadel carriage',
    desc: 'Bagian carriage berbentuk H yang meluncur di atas guideways bed. Saddle membawa cross slide, compound rest, dan tool post bergerak memanjang (longitudinal), sejajar sumbu spindle.',
  },
  Apron: {
    name: 'Apron',
    alias: 'Bagian depan carriage',
    desc: 'Bagian carriage yang menggantung di depan bed. Di dalamnya terdapat mekanisme roda gigi untuk automatic feed (dari feed rod) dan half nut untuk threading (dari lead screw).',
  },
  Carriage_Handwheel: {
    name: 'Carriage Handwheel',
    alias: 'Roda tangan eretan memanjang',
    desc: 'Diputar untuk menggerakkan carriage secara manual sepanjang bed. Putarannya diteruskan ke pinion yang berkait dengan rack.',
  },
  Half_Nut_Lever: {
    name: 'Half Nut Lever',
    alias: 'Tuas mur belah',
    desc: 'Tuas untuk mengaitkan half nut (mur belah) ke lead screw saat membuat ulir (threading), sehingga gerak carriage sinkron dengan putaran spindle.',
    tip: 'Jangan mengaktifkan half nut dan automatic feed secara bersamaan.',
  },
  Cross_Slide: {
    name: 'Cross Slide',
    alias: 'Eretan lintang',
    desc: 'Bergerak melintang, tegak lurus sumbu spindle. Dipakai untuk mengatur depth of cut (kedalaman pemakanan) dan untuk operasi facing.',
  },
  Cross_Slide_Handwheel: {
    name: 'Cross Slide Handwheel',
    alias: 'Roda tangan eretan lintang',
    desc: 'Memutar screw cross slide. Dilengkapi graduated dial (skala) untuk mengatur depth of cut dengan teliti.',
    tip: 'Pada sebagian mesin, angka dial menunjukkan pengurangan diameter, bukan radius. Periksa ketentuan pada mesin di bengkel.',
  },
  Compound_Rest: {
    name: 'Compound Rest',
    alias: 'Eretan atas (top slide)',
    desc: 'Dipasang di atas cross slide dan dapat diputar membentuk sudut tertentu. Digunakan untuk membubut tirus pendek (taper), chamfer, dan pemakanan ulir.',
  },
  Tool_Post: {
    name: 'Tool Post',
    alias: 'Rumah pahat',
    desc: 'Tempat memasang dan mengunci cutting tool. Four-way tool post dapat menampung hingga empat pahat sekaligus dan diputar untuk berganti pahat.',
    tip: 'Ujung pahat harus setinggi sumbu spindle (center height) dan overhang pahat sependek mungkin agar tidak terjadi getaran (chatter).',
  },
  Cutting_Tool: {
    name: 'Cutting Tool',
    alias: 'Pahat bubut',
    desc: 'Alat potong yang menyayat benda kerja menjadi chips. Bahan yang umum adalah HSS (High Speed Steel) dan carbide (berupa insert). Geometri penting pahat meliputi rake angle, clearance angle, dan nose radius.',
  },
  Gearbox: {
    name: 'Quick-Change Gearbox',
    alias: 'Kotak roda gigi feeding',
    desc: 'Kotak roda gigi untuk memilih besar feed (mm/rev) dan pitch ulir dengan cepat melalui tuas-tuas, sesuai tabel pada mesin. Putaran diteruskan ke feed rod atau lead screw.',
  },
  Lead_Screw: {
    name: 'Lead Screw',
    alias: 'Poros ulir transportir',
    desc: 'Poros berulir presisi yang menggerakkan carriage melalui half nut. Digunakan khusus untuk threading agar pitch ulir yang dihasilkan tepat.',
  },
  Feed_Rod: {
    name: 'Feed Rod',
    alias: 'Poros pembawa',
    desc: 'Poros yang meneruskan putaran dari gearbox ke apron untuk automatic feed, baik memanjang (longitudinal) maupun melintang (cross). Feed rod tidak dipakai untuk threading.',
  },
  Tailstock: {
    name: 'Tailstock',
    alias: 'Kepala lepas',
    desc: 'Dapat digeser sepanjang bed dan dikunci di posisi yang diperlukan. Fungsinya adalah menopang ujung benda kerja panjang dengan center, serta memegang drill chuck untuk center drilling, drilling, dan reaming. Badan tailstock juga dapat digeser melintang (offset) untuk taper turning.',
  },
  Tailstock_Quill: {
    name: 'Tailstock Quill',
    alias: 'Barrel / sleeve',
    desc: 'Silinder yang dapat maju-mundur di dalam tailstock. Ujungnya memiliki lubang Morse taper untuk memasang dead center, live center, atau drill chuck. Kunci quill dengan lock lever sebelum pemesinan.',
  },
  Tailstock_Handwheel: {
    name: 'Tailstock Handwheel',
    alias: 'Roda tangan kepala lepas',
    desc: 'Diputar untuk memajukan atau memundurkan quill. Skala pada quill membantu mengontrol kedalaman drilling.',
  },
};

// Klip animasi dari GLB, beserta keterangan per langkah (detik).
export const operations = {
  Spindle_Rotation: {
    label: 'Spindle Rotation',
    steps: [
      { t: 0, text: 'Spindle berputar dan memutar chuck beserta benda kerja (cutting motion). Dilihat dari arah tailstock, putarannya berlawanan arah jarum jam.' },
    ],
  },
  Facing: {
    label: 'Facing',
    focus: 'Workpiece',
    view: [0.75, 0.75, 0.6],
    dist: 0.75,
    steps: [
      { t: 0, text: 'Carriage digerakkan ke ujung benda kerja (gerak longitudinal).' },
      { t: 1.0, text: 'Pahat didekatkan ke permukaan benda kerja menggunakan cross slide.' },
      { t: 1.5, text: 'Cross slide bergerak melintang dari luar menuju pusat. Permukaan ujung (face) disayat menjadi rata.' },
      { t: 4.5, text: 'Carriage sedikit dimundurkan, lalu pahat ditarik keluar. Permukaan ujung kini rata dan mengkilap.' },
    ],
  },
  Turning: {
    label: 'Turning',
    focus: 'Workpiece',
    view: [0.1, 1.0, 0.75],
    dist: 0.8,
    steps: [
      { t: 0, text: 'Pahat diposisikan di depan ujung benda kerja.' },
      { t: 0.5, text: 'Depth of cut diatur dengan cross slide (Ø60 menjadi Ø50 mm). Dalam praktik, pengurangan sebesar ini dilakukan dalam beberapa kali pemakanan.' },
      { t: 1.25, text: 'Carriage bergerak memanjang menuju chuck (feed), sehingga diameter benda kerja berkurang sepanjang lintasan pahat.' },
      { t: 6.25, text: 'Pahat ditarik keluar, lalu carriage kembali ke posisi awal. Terbentuk shoulder (bahu) di dekat chuck.' },
    ],
  },
  Tailstock_Quill: {
    label: 'Tailstock Quill',
    noSpindle: true,
    focus: 'Tailstock',
    view: [0.3, 0.45, 1],
    dist: 1.0,
    steps: [
      { t: 0, text: 'Tailstock handwheel diputar sehingga quill bergerak maju.' },
      { t: 1.5, text: 'Pada posisi ini quill dikunci, misalnya untuk menopang benda kerja dengan center atau untuk drilling.' },
      { t: 2.5, text: 'Handwheel diputar balik dan quill mundur kembali.' },
    ],
  },
};

// Urutan "Simulasi Lengkap".
export const sequence = {
  label: 'Simulasi Lengkap',
  start: 'Langkah 1/3 · Spindle dinyalakan. Benda kerja mulai berputar.',
  focus: 'Workpiece',
  view: [0.75, 0.75, 0.6],
  dist: 0.75,
  ops: [
    { op: 'Facing', prefix: 'Langkah 2/3 · Facing: ' },
    { op: 'Turning', prefix: 'Langkah 3/3 · Turning: ' },
  ],
  end: 'Selesai. Spindle dimatikan. Ujung benda kerja sudah rata (facing) dan diameternya berkurang dari Ø60 menjadi Ø50 mm (turning).',
};

// Tabel cutting speed acuan (m/min).
export const cuttingSpeeds = [
  { material: 'Baja karbon rendah (mild steel)', hss: [20, 30], carbide: [80, 150] },
  { material: 'Baja karbon menengah', hss: [15, 25], carbide: [60, 120] },
  { material: 'Besi tuang (cast iron)', hss: [15, 25], carbide: [60, 100] },
  { material: 'Kuningan (brass)', hss: [45, 75], carbide: [150, 250] },
  { material: 'Aluminium', hss: [60, 100], carbide: [200, 400] },
];

export const quiz = [
  {
    q: 'Pada mesin bubut, cutting motion (gerak potong utama) dilakukan oleh…',
    options: ['Pahat yang berputar', 'Benda kerja yang berputar', 'Carriage yang bergerak memanjang', 'Tailstock yang bergerak maju'],
    answer: 1,
    explain: 'Benda kerja dicekam chuck dan diputar oleh spindle. Pahat hanya melakukan feed motion.',
  },
  {
    q: 'Komponen yang bergerak tegak lurus sumbu spindle dan digunakan untuk mengatur depth of cut adalah…',
    options: ['Cross slide', 'Saddle', 'Tailstock quill', 'Feed rod'],
    answer: 0,
    explain: 'Cross slide bergerak melintang, sehingga dapat mengatur kedalaman pemakanan dan melakukan facing.',
  },
  {
    q: 'Operasi untuk meratakan permukaan ujung benda kerja disebut…',
    options: ['Turning', 'Knurling', 'Facing', 'Parting off'],
    answer: 2,
    explain: 'Facing dilakukan dengan menggerakkan pahat melintang (cross slide) dari luar ke pusat atau sebaliknya.',
  },
  {
    q: 'Lead screw pada mesin bubut terutama digunakan untuk…',
    options: ['Automatic feed saat turning', 'Membuat ulir (threading)', 'Memutar chuck', 'Menggerakkan tailstock'],
    answer: 1,
    explain: 'Lead screw dihubungkan ke carriage melalui half nut saat threading. Automatic feed biasa memakai feed rod.',
  },
  {
    q: 'Benda kerja Ø40 mm dibubut dengan cutting speed 25 m/min. Spindle speed yang sesuai mendekati…',
    options: ['20 rpm', '199 rpm', '625 rpm', '1990 rpm'],
    answer: 1,
    explain: 'n = (1000 × Vc) / (π × D) = (1000 × 25) / (3,14 × 40) ≈ 199 rpm.',
  },
  {
    q: 'Manakah tindakan yang MELANGGAR K3 saat bekerja di mesin bubut?',
    options: ['Memakai safety glasses', 'Mengikat rambut panjang', 'Meninggalkan chuck key di chuck', 'Mematikan mesin sebelum mengukur'],
    answer: 2,
    explain: 'Chuck key yang tertinggal dapat terlempar dengan keras ketika spindle mulai berputar.',
  },
  {
    q: 'Fungsi utama tailstock adalah…',
    options: ['Mengatur spindle speed', 'Menopang benda kerja panjang dan memegang drill chuck', 'Menggerakkan carriage', 'Menampung geram'],
    answer: 1,
    explain: 'Tailstock menopang ujung benda kerja dengan center dan dipakai untuk center drilling, drilling, dan reaming.',
  },
  {
    q: 'Compound rest dapat diputar membentuk sudut. Kemampuan ini dimanfaatkan untuk…',
    options: ['Membubut tirus pendek dan chamfer', 'Mencekam benda kerja', 'Memilih pitch ulir', 'Menghentikan mesin'],
    answer: 0,
    explain: 'Dengan memutar compound rest, pahat dapat diumpankan miring terhadap sumbu benda kerja.',
  },
  {
    q: 'Ujung cutting tool harus dipasang…',
    options: ['Lebih tinggi dari sumbu spindle', 'Setinggi sumbu spindle (center height)', 'Lebih rendah dari sumbu spindle', 'Di posisi mana saja'],
    answer: 1,
    explain: 'Pahat yang tidak center akan mengubah sudut potong efektif dan meninggalkan "pip" (tonjolan) di pusat saat facing.',
  },
  {
    q: 'Jika cutting speed tetap tetapi diameter benda kerja diperbesar, spindle speed harus…',
    options: ['Diperbesar', 'Diperkecil', 'Tetap sama', 'Dibuat nol'],
    answer: 1,
    explain: 'n berbanding terbalik dengan D. Diameter yang lebih besar memerlukan rpm yang lebih rendah.',
  },
  {
    q: 'Three-jaw chuck disebut "self-centering" karena…',
    options: ['Setiap jaw disetel sendiri-sendiri', 'Ketiga jaws bergerak bersamaan', 'Chuck berputar sendiri', 'Tidak memerlukan chuck key'],
    answer: 1,
    explain: 'Ketiga jaws digerakkan oleh scroll plate yang sama, sehingga benda kerja bulat otomatis berada di tengah.',
  },
  {
    q: 'Mengapa sarung tangan tidak boleh dipakai di dekat bagian mesin bubut yang berputar?',
    options: ['Membuat tangan berkeringat', 'Dapat tersangkut dan menarik tangan ke bagian berputar', 'Mengurangi kualitas permukaan', 'Mengganggu pembacaan dial'],
    answer: 1,
    explain: 'Kain sarung tangan dapat terlilit benda kerja atau chuck yang berputar dan menarik tangan operator.',
  },
];
