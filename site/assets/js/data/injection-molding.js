// Konten pembelajaran Mesin Injection Molding.
// Kunci pada `components` HARUS sama dengan nama objek di file Blender/GLB.

export const machine = {
  id: 'injection-molding',
  title: 'Mesin Injection Molding',
  subtitle: 'Plastic Injection Molding Machine',
  model: 'assets/models/injection_molding.glb',
};

export const groups = [
  { title: 'Unit Penjepit (Clamping)', keys: ['Clamp_Cylinder', 'Rear_Platen', 'Tie_Bars', 'Moving_Platen', 'Fixed_Platen'] },
  { title: 'Cetakan (Mold)', keys: ['Fixed_Mold', 'Moving_Mold', 'Ejector_Pins', 'Molded_Part'] },
  { title: 'Unit Injeksi', keys: ['Hopper', 'Barrel', 'Heater_Bands', 'Screw', 'Melt', 'Nozzle', 'Injection_Unit'] },
  { title: 'Rangka & Pengaman', keys: ['Machine_Base', 'Hydraulic_Unit', 'Safety_Gate', 'Control_Panel', 'Emergency_Stop'] },
];

export const components = {
  Clamp_Cylinder: { name: 'Clamp Cylinder', alias: 'Silinder penjepit', desc: 'Silinder hidrolik yang membuka-menutup cetakan dan memberi gaya jepit (clamping force) agar cetakan tidak terbuka saat plastik diinjeksi bertekanan tinggi. Mesin lain memakai mekanisme toggle atau motor listrik.' },
  Rear_Platen: { name: 'Rear Platen', alias: 'Pelat belakang', desc: 'Pelat tumpuan silinder penjepit di ujung tie bar.' },
  Tie_Bars: { name: 'Tie Bars', alias: 'Batang pengikat', desc: 'Empat batang baja yang menahan gaya jepit dan menjadi pemandu gerak moving platen. Jarak antar tie bar membatasi ukuran cetakan yang dapat dipasang.' },
  Moving_Platen: { name: 'Moving Platen', alias: 'Pelat gerak', desc: 'Pelat yang membawa setengah cetakan bergerak (sisi core) maju-mundur untuk menutup dan membuka cetakan.' },
  Fixed_Platen: { name: 'Fixed Platen', alias: 'Pelat tetap', desc: 'Pelat tempat setengah cetakan tetap (sisi cavity). Memiliki lubang di tengah untuk nozzle unit injeksi.' },
  Fixed_Mold: { name: 'Fixed Mold Half (Cavity)', alias: 'Cetakan sisi tetap', desc: 'Setengah cetakan dengan rongga (cavity) yang membentuk sisi luar produk, serta sprue tempat plastik masuk. Pada model ini dibuat transparan agar proses pengisian terlihat.' },
  Moving_Mold: { name: 'Moving Mold Half (Core)', alias: 'Cetakan sisi gerak', desc: 'Setengah cetakan dengan core yang membentuk sisi dalam produk. Produk biasanya ikut menempel di sisi ini saat cetakan terbuka.' },
  Ejector_Pins: { name: 'Ejector Pins', alias: 'Pin pendorong', desc: 'Pin yang mendorong produk keluar dari core setelah cetakan terbuka. Bekas pin sering terlihat sebagai lingkaran kecil di produk.' },
  Molded_Part: { name: 'Molded Part', alias: 'Produk plastik', desc: 'Produk berbentuk wadah dangkal. Setelah keluar dari cetakan, sisa runner/gate dipotong. Cacat umum: short shot (tidak penuh), flash (sirip lebihan), sink mark (cekungan), warpage (melengkung).' },
  Hopper: { name: 'Hopper', alias: 'Corong bahan', desc: 'Corong berisi pelet (biji) plastik seperti PP, PE, ABS, atau PS. Pelet jatuh ke dalam barrel karena gravitasi. Bahan higroskopis (mis. nylon, PC) harus dikeringkan dulu dengan dryer.' },
  Barrel: { name: 'Barrel', alias: 'Tabung pemanas', desc: 'Tabung baja tempat pelet dilelehkan dan didorong screw. Pada model ini barrel dibuat transparan agar screw terlihat.' },
  Heater_Bands: { name: 'Heater Bands', alias: 'Pita pemanas', desc: 'Pemanas listrik yang dibagi beberapa zona suhu (mis. 180–240 °C untuk PP), dikendalikan dengan termokopel.', tip: 'Barrel dan nozzle sangat panas. Gunakan sarung tangan tahan panas dan pelindung wajah saat purging.' },
  Screw: { name: 'Reciprocating Screw', alias: 'Screw bolak-balik', desc: 'Screw berputar untuk mengangkut, memampatkan, dan melelehkan pelet (plastisasi), sambil mundur menampung lelehan di depan ujungnya. Saat injeksi, screw maju tanpa berputar seperti piston, mendorong lelehan ke cetakan. Check ring di ujungnya mencegah lelehan mengalir balik.' },
  Melt: { name: 'Melt (Shot)', alias: 'Plastik leleh', desc: 'Lelehan plastik yang terkumpul di depan screw. Jumlahnya (shot size) diatur sesuai volume produk dan runner.' },
  Nozzle: { name: 'Nozzle', alias: 'Nosel', desc: 'Ujung barrel yang menempel pada sprue bushing cetakan. Lelehan plastik mengalir melalui nozzle ke cetakan.' },
  Injection_Unit: { name: 'Injection Unit Drive', alias: 'Penggerak unit injeksi', desc: 'Berisi silinder injeksi (mendorong screw maju) dan motor hidrolik/listrik pemutar screw saat plastisasi.' },
  Machine_Base: { name: 'Machine Base', alias: 'Rangka mesin', desc: 'Rangka utama yang berisi tangki oli hidrolik. Di bawah area cetakan terdapat saluran tempat produk jatuh setelah dikeluarkan.' },
  Hydraulic_Unit: { name: 'Hydraulic Power Unit', alias: 'Unit hidrolik', desc: 'Motor dan pompa hidrolik yang menyediakan tekanan oli untuk silinder penjepit, injeksi, dan ejektor.' },
  Safety_Gate: { name: 'Safety Gate', alias: 'Pintu pengaman', desc: 'Pintu transparan di depan area cetakan, dilengkapi interlock listrik, hidrolik, dan mekanis. Cetakan tidak dapat menutup bila pintu terbuka.', tip: 'Jangan memasukkan tangan ke area cetakan saat mesin dalam mode otomatis. Gunakan mode manual dan pastikan pintu interlock berfungsi.' },
  Control_Panel: { name: 'Control Panel', alias: 'Panel kendali', desc: 'Mengatur parameter proses: suhu tiap zona, kecepatan dan tekanan injeksi, tekanan dan waktu holding, waktu pendinginan, kecepatan screw, serta langkah buka-tutup cetakan dan ejektor.' },
  Emergency_Stop: { name: 'Emergency Stop', alias: 'Tombol darurat', desc: 'Menghentikan pompa hidrolik dan semua gerakan seketika.' },
};

export const operations = {
  Injection_Cycle: {
    label: 'Satu Siklus',
    noSpindle: true,
    fresh: true,
    focus: 'Fixed_Mold',
    view: [0.25, 0.45, 1],
    dist: 1.6,
    program: [
      { t: 0, code: '1. MOLD CLOSE', note: 'cetakan menutup' },
      { t: 1.0, code: '2. CLAMP', note: 'gaya jepit dibangun' },
      { t: 1.33, code: '3. INJECTION', note: 'screw maju, cetakan terisi' },
      { t: 2.33, code: '4. HOLDING', note: 'tekanan ditahan, kompensasi susut' },
      { t: 3.33, code: '5. COOLING + RECOVERY', note: 'produk mendingin, screw berputar menyiapkan shot berikut' },
      { t: 6.25, code: '6. MOLD OPEN', note: 'cetakan membuka' },
      { t: 7.25, code: '7. EJECTION', note: 'pin ejektor mendorong produk' },
      { t: 7.75, code: '8. PART DROP', note: 'produk jatuh ke saluran' },
    ],
    steps: [
      { t: 0, text: 'Mold close: silinder penjepit mendorong moving platen sehingga cetakan menutup rapat.' },
      { t: 1.33, text: 'Injection: screw maju seperti piston dan mendorong plastik leleh melalui nozzle dan sprue hingga rongga cetakan terisi.' },
      { t: 2.33, text: 'Holding: tekanan dipertahankan untuk menambah plastik saat produk menyusut, agar tidak terjadi sink mark.' },
      { t: 3.33, text: 'Cooling + Recovery: produk mendingin di dalam cetakan. Bersamaan dengan itu screw berputar dan mundur, melelehkan pelet baru untuk shot berikutnya.' },
      { t: 6.25, text: 'Mold open: cetakan membuka dan produk ikut di sisi moving mold.' },
      { t: 7.25, text: 'Ejection: pin ejektor mendorong produk keluar, lalu produk jatuh ke saluran. Siklus berulang.' },
    ],
  },
  Safety_Gate: {
    label: 'Pintu Pengaman',
    noSpindle: true,
    focus: 'Safety_Gate',
    view: [0.3, 0.4, 1],
    dist: 1.8,
    steps: [
      { t: 0, text: 'Pintu pengaman dibuka, misalnya untuk mengambil produk secara manual atau membersihkan cetakan. Interlock mencegah cetakan menutup.' },
      { t: 2.0, text: 'Pintu ditutup kembali sebelum siklus dijalankan.' },
    ],
  },
};

export const sequence = {
  label: 'Simulasi Lengkap',
  spindleFirst: false,
  start: 'Persiapan: pelet kering diisi ke hopper, barrel dipanaskan, parameter proses diatur.',
  focus: 'Fixed_Mold',
  view: [0.25, 0.45, 1],
  dist: 1.6,
  ops: [{ op: 'Injection_Cycle', prefix: '' }],
  end: 'Satu siklus selesai (±9 detik). Pada produksi, siklus ini berulang otomatis ribuan kali.',
};

export const quiz = [
  {
    q: 'Urutan siklus injection molding yang benar adalah…',
    options: [
      'Injeksi → tutup cetakan → ejeksi → pendinginan',
      'Tutup cetakan → injeksi → holding → pendinginan → buka → ejeksi',
      'Buka cetakan → injeksi → tutup → pendinginan',
      'Pendinginan → injeksi → ejeksi → tutup',
    ],
    answer: 1,
    explain: 'Cetakan harus tertutup dan terjepit sebelum diinjeksi, lalu produk didinginkan sebelum cetakan dibuka dan produk dikeluarkan.',
  },
  {
    q: 'Bagian yang berputar untuk melelehkan dan menyiapkan plastik (plastisasi) adalah…',
    options: ['Tie bar', 'Reciprocating screw', 'Ejector pin', 'Platen'],
    answer: 1,
    explain: 'Screw berputar dan mundur saat plastisasi, lalu maju sebagai piston saat injeksi.',
  },
  {
    q: 'Fungsi holding pressure adalah…',
    options: ['Membuka cetakan', 'Mengkompensasi penyusutan plastik agar produk tidak cekung', 'Mendinginkan barrel', 'Mengeringkan pelet'],
    answer: 1,
    explain: 'Plastik menyusut saat mendingin. Tekanan tambahan mengisi kekurangan volume tersebut.',
  },
  {
    q: 'Tahap yang biasanya paling lama dalam satu siklus injection molding adalah…',
    options: ['Penutupan cetakan', 'Injeksi', 'Pendinginan', 'Ejeksi'],
    answer: 2,
    explain: 'Waktu pendinginan bisa lebih dari separuh waktu siklus, dan bergantung pada tebal dinding produk.',
  },
  {
    q: 'Cacat produk yang tidak terisi penuh disebut…',
    options: ['Flash', 'Short shot', 'Sink mark', 'Warpage'],
    answer: 1,
    explain: 'Short shot terjadi bila volume, tekanan, atau suhu tidak cukup, sehingga plastik membeku sebelum rongga penuh.',
  },
  {
    q: 'Sirip tipis plastik berlebih di garis pisah cetakan (parting line) disebut…',
    options: ['Flash', 'Short shot', 'Weld line', 'Jetting'],
    answer: 0,
    explain: 'Flash terjadi bila gaya jepit kurang, tekanan injeksi terlalu tinggi, atau permukaan cetakan aus.',
  },
  {
    q: 'Luas proyeksi produk 100 cm² dan tekanan rongga 400 bar. Gaya jepit minimum yang dibutuhkan sekitar…',
    options: ['40 kN', '400 kN', '4.000 kN', '4 kN'],
    answer: 1,
    explain: 'F = A × p = 100 cm² × 400 bar × 10 N/(cm²·bar) = 400.000 N = 400 kN (±41 ton).',
  },
  {
    q: 'Fungsi ejector pin adalah…',
    options: ['Memanaskan cetakan', 'Mendorong produk keluar dari cetakan', 'Mengunci cetakan', 'Mengalirkan plastik'],
    answer: 1,
    explain: 'Setelah cetakan terbuka, pin ejektor mendorong produk lepas dari core.',
  },
  {
    q: 'Bahan baku injection molding plastik biasanya berbentuk…',
    options: ['Pelat', 'Pelet atau biji plastik', 'Filamen', 'Batang'],
    answer: 1,
    explain: 'Pelet termoplastik dimasukkan melalui hopper. Filamen dipakai pada 3D printing FDM.',
  },
  {
    q: 'Manakah tindakan yang MELANGGAR K3 pada mesin injection molding?',
    options: ['Memakai pelindung wajah saat purging', 'Memasukkan tangan ke area cetakan saat mesin mode otomatis', 'Memastikan interlock pintu berfungsi', 'Memakai sarung tangan tahan panas'],
    answer: 1,
    explain: 'Gaya jepit cetakan mencapai puluhan hingga ratusan ton. Area cetakan hanya boleh dijangkau dalam mode manual dengan pengaman aktif.',
  },
];
