// Konten pembelajaran 3D Printing (FDM).
// Kunci pada `components` HARUS sama dengan nama objek di file Blender/GLB.

export const machine = {
  id: 'printer-3d',
  title: '3D Printer FDM',
  subtitle: 'Fused Deposition Modeling',
  model: 'assets/models/printer_3d.glb',
};

export const groups = [
  { title: 'Rangka & Sumbu', keys: ['Frame', 'Heated_Bed', 'Build_Plate', 'X_Gantry', 'Z_Axis'] },
  { title: 'Print Head', keys: ['Print_Head', 'Filament_Spool'] },
  { title: 'Elektronik', keys: ['Control_Panel', 'Power_Supply', 'Emergency_Stop'] },
  { title: 'Hasil Cetak', keys: ['Printed_Part'] },
];

export const components = {
  Frame: { name: 'Frame', alias: 'Rangka', desc: 'Rangka profil aluminium atau baja yang menopang semua sumbu. Rangka yang kaku mengurangi getaran dan cacat pada hasil cetak.' },
  Heated_Bed: { name: 'Heated Bed (sumbu Y)', alias: 'Meja pemanas', desc: 'Meja yang dipanaskan (mis. 60 °C untuk PLA, 80–100 °C untuk PETG/ABS) agar lapisan pertama menempel dan benda tidak melengkung (warping). Pada printer ini meja bergerak maju-mundur sebagai sumbu Y.', tip: 'Permukaan meja panas. Jangan disentuh saat atau sesaat setelah mencetak.' },
  Build_Plate: { name: 'Build Plate (PEI)', alias: 'Pelat cetak', desc: 'Lembaran baja pegas berlapis PEI yang dapat dilepas. Hasil cetak dilepas dengan sedikit melenturkan pelat setelah dingin.' },
  X_Gantry: { name: 'X Gantry (sumbu Z)', alias: 'Lengan sumbu X', desc: 'Lengan horizontal tempat print head bergerak kiri-kanan (sumbu X). Gantry naik setinggi satu lapisan (mis. 0,2 mm) setiap lapisan selesai (sumbu Z).' },
  Z_Axis: { name: 'Z Axis (motor & lead screw)', alias: 'Sumbu Z', desc: 'Dua motor stepper dengan lead screw yang mengangkat gantry dengan sangat presisi.' },
  Print_Head: {
    name: 'Print Head (Extruder & Hotend)',
    alias: 'Kepala cetak',
    desc: 'Terdiri atas extruder (roda penggerak yang mendorong filamen), heatsink, heater block yang melelehkan filamen (mis. 200–220 °C untuk PLA), nozzle kuningan Ø0,4 mm, dan kipas pendingin hasil cetak.',
    tip: 'Nozzle dan heater block sangat panas (>200 °C). Jangan disentuh, dan biarkan dingin sebelum perawatan.',
  },
  Filament_Spool: { name: 'Filament Spool', alias: 'Gulungan filamen', desc: 'Gulungan bahan termoplastik berdiameter 1,75 mm (PLA, PETG, ABS, TPU). Simpan dalam keadaan kering karena filamen menyerap kelembapan.' },
  Control_Panel: { name: 'Control Panel', alias: 'Layar & kenop', desc: 'Layar dan kenop untuk memilih file dari kartu SD, mengatur suhu, memanaskan awal (preheat), dan mengganti filamen.' },
  Power_Supply: { name: 'Power Supply', alias: 'Catu daya', desc: 'Mengubah listrik AC menjadi DC (mis. 24 V) untuk motor, pemanas, dan papan kendali.' },
  Emergency_Stop: { name: 'Emergency Stop', alias: 'Tombol darurat', desc: 'Menghentikan seluruh gerakan dan pemanas seketika.' },
  Printed_Part: { name: 'Printed Part', alias: 'Benda cetak', desc: 'Kotak berdinding 40 × 40 mm yang dicetak lapis demi lapis. Pada animasi, tinggi lapisan dan tebal dinding diperbesar agar terlihat (aslinya ±0,2 mm dan 0,4–0,8 mm).' },
};

// Program G-code printer (dihasilkan otomatis untuk 10 lapisan)
function printerProgram() {
  const lines = [
    { t: 0, code: '; kotak 40x40 mm, 10 lapisan, PLA', note: '' },
    { t: 0.05, code: 'M140 S60', note: 'set suhu bed 60 °C' },
    { t: 0.1, code: 'M104 S210', note: 'set suhu nozzle 210 °C' },
    { t: 0.15, code: 'M190 S60', note: 'tunggu bed panas' },
    { t: 0.2, code: 'M109 S210', note: 'tunggu nozzle panas' },
    { t: 0.25, code: 'G28', note: 'homing semua sumbu' },
    { t: 0.3, code: 'G92 E0', note: 'nolkan posisi ekstruder' },
    { t: 0.35, code: 'G0 X90 Y90 Z0.2 F6000', note: 'menuju sudut awal' },
  ];
  const SEG_T = 5 / 24, L_T = 4 * SEG_T, T0 = 1.0;
  const corners = [[130, 90], [130, 130], [90, 130], [90, 90]];
  let e = 0;
  for (let L = 0; L < 10; L++) {
    const t = T0 + L * L_T;
    const z = (0.2 * (L + 1)).toFixed(1);
    lines.push({ t: t - 0.001, code: `;LAYER:${L + 1}`, note: L ? `G0 Z${z} (naik 1 lapisan)` : 'lapisan pertama' });
    corners.forEach(([x, y], s) => {
      e += 1.5;
      lines.push({ t: t + s * SEG_T, code: `G1 X${x} Y${y} E${e.toFixed(2)} F1800`, note: s === 0 ? 'cetak dinding' : '' });
    });
  }
  const tEnd = T0 + 10 * L_T;
  lines.push({ t: tEnd, code: 'G0 Z30 Y200 F6000', note: 'angkat & majukan bed' });
  lines.push({ t: tEnd + 0.4, code: 'M104 S0', note: 'pemanas nozzle OFF' });
  lines.push({ t: tEnd + 0.45, code: 'M140 S0', note: 'pemanas bed OFF' });
  lines.push({ t: tEnd + 0.5, code: 'M84', note: 'motor dilepas' });
  return lines;
}

export const operations = {
  Homing: {
    label: 'Homing (G28)',
    noSpindle: true,
    focus: 'Print_Head',
    view: [0.6, 0.5, 1],
    dist: 0.75,
    steps: [
      { t: 0, text: 'G28: print head bergerak ke ujung sumbu X sampai menyentuh endstop.' },
      { t: 1.0, text: 'Bed bergerak ke ujung sumbu Y.' },
      { t: 2.0, text: 'Gantry turun hingga nozzle menyentuh bed (sensor Z). Titik ini menjadi Z0.' },
      { t: 3.5, text: 'Homing selesai. Semua sumbu kembali ke posisi awal.' },
    ],
  },
  Printing: {
    label: 'Mulai Cetak',
    noSpindle: true,
    fresh: true,
    focus: 'Build_Plate',
    view: [0.55, 0.65, 1],
    dist: 0.42,
    program: printerProgram(),
    steps: [
      { t: 0, text: 'Bed dan nozzle dipanaskan, lalu nozzle menuju sudut awal lapisan pertama.' },
      { t: 1.0, text: 'Lapisan pertama: nozzle mengeluarkan plastik leleh sambil bergerak (X oleh print head, Y oleh bed). Lapisan pertama paling menentukan daya rekat.' },
      { t: 1.85, text: 'Setiap lapisan selesai, gantry naik satu tinggi lapisan (Z) dan lapisan berikutnya dicetak di atasnya.' },
      { t: 9.4, text: 'Lapisan terakhir. Setelah selesai, nozzle diangkat, bed dimajukan, dan pemanas dimatikan.' },
    ],
  },
};

export const sequence = {
  label: 'Simulasi Lengkap',
  spindleFirst: false,
  start: 'Persiapan: file G-code hasil slicing dipilih, filamen terpasang.',
  focus: 'Print_Head',
  view: [0.6, 0.5, 1],
  dist: 0.75,
  ops: [
    { op: 'Homing', prefix: 'Langkah 1/2 · ' },
    { op: 'Printing', prefix: 'Langkah 2/2 · ' },
  ],
  end: 'Selesai. Tunggu bed dingin, lalu lepaskan benda dari build plate.',
};

export const filaments = [
  { name: 'PLA', density: 1.24, nozzle: '190–220', bed: '50–60', note: 'Mudah dicetak, kaku, ramah lingkungan, tidak tahan panas (>55 °C).' },
  { name: 'PETG', density: 1.27, nozzle: '230–250', bed: '70–85', note: 'Lebih kuat dan ulet, tahan kimia, sedikit lentur.' },
  { name: 'ABS', density: 1.04, nozzle: '230–250', bed: '95–110', note: 'Tahan panas dan benturan, mudah melengkung, perlu ruang tertutup dan ventilasi.' },
  { name: 'TPU', density: 1.21, nozzle: '210–230', bed: '40–60', note: 'Fleksibel seperti karet, dicetak lambat.' },
];

export const quiz = [
  {
    q: 'Prinsip dasar 3D printing (additive manufacturing) adalah…',
    options: ['Membuang bahan dari balok utuh', 'Menambahkan bahan lapis demi lapis', 'Menekan bahan ke dalam cetakan', 'Memotong pelat dengan laser'],
    answer: 1,
    explain: 'Additive manufacturing membangun benda lapis demi lapis, berkebalikan dengan pemesinan (subtractive).',
  },
  {
    q: 'Perangkat lunak yang mengubah model 3D (STL) menjadi G-code lapis demi lapis disebut…',
    options: ['CAD', 'Slicer', 'Firmware', 'Compiler'],
    answer: 1,
    explain: 'Slicer (mis. Cura, PrusaSlicer) memotong model menjadi lapisan dan menyusun jalur nozzle beserta parameternya.',
  },
  {
    q: 'Fungsi heated bed adalah…',
    options: ['Melelehkan filamen', 'Membuat lapisan pertama menempel dan mencegah warping', 'Mendinginkan benda', 'Menggerakkan sumbu Z'],
    answer: 1,
    explain: 'Bed panas menjaga plastik tidak cepat menyusut di bagian bawah sehingga benda tidak melengkung dan terlepas.',
  },
  {
    q: 'Kode G-code untuk memanaskan nozzle dan menunggu sampai suhunya tercapai adalah…',
    options: ['M104', 'M109', 'M140', 'G28'],
    answer: 1,
    explain: 'M104 hanya mengatur suhu, M109 mengatur dan menunggu. M140/M190 untuk bed.',
  },
  {
    q: 'Tinggi lapisan (layer height) yang lebih kecil akan menghasilkan…',
    options: ['Permukaan lebih halus tetapi waktu cetak lebih lama', 'Cetak lebih cepat', 'Benda lebih ringan', 'Tidak ada pengaruh'],
    answer: 0,
    explain: 'Lapisan tipis membuat garis lapisan halus, tetapi jumlah lapisan bertambah sehingga waktunya lebih lama.',
  },
  {
    q: 'Infill pada 3D printing adalah…',
    options: ['Dinding luar benda', 'Struktur pengisi bagian dalam benda', 'Lapisan pertama', 'Bahan penyangga yang dibuang'],
    answer: 1,
    explain: 'Infill (mis. 15–30 % pola grid/gyroid) mengisi bagian dalam untuk kekuatan dengan bahan lebih sedikit.',
  },
  {
    q: 'Bagian benda yang menggantung (overhang) lebih dari ±45° biasanya memerlukan…',
    options: ['Support', 'Infill 100 %', 'Suhu bed 0 °C', 'Nozzle lebih besar'],
    answer: 0,
    explain: 'Support menopang bagian menggantung selama dicetak, lalu dilepas setelah selesai.',
  },
  {
    q: 'Benda dengan volume 20 cm³ dicetak dengan PLA (massa jenis 1,24 g/cm³). Massa filamen yang digunakan sekitar…',
    options: ['16 g', '25 g', '50 g', '124 g'],
    answer: 1,
    explain: 'm = V × ρ = 20 × 1,24 ≈ 24,8 g.',
  },
  {
    q: 'Manakah tindakan yang MELANGGAR K3 pada 3D printer?',
    options: ['Membiarkan nozzle dingin sebelum dibersihkan', 'Menyentuh nozzle untuk mengecek panasnya', 'Mencetak ABS di ruangan berventilasi', 'Mengawasi printer saat mencetak'],
    answer: 1,
    explain: 'Nozzle bersuhu di atas 200 °C dan dapat menyebabkan luka bakar.',
  },
  {
    q: 'Teknologi 3D printing yang memakai resin cair yang dikeraskan cahaya UV adalah…',
    options: ['FDM', 'SLA/DLP', 'SLS', 'CNC'],
    answer: 1,
    explain: 'SLA/DLP mengeraskan resin lapis demi lapis dengan sinar UV. SLS menyinter serbuk dengan laser.',
  },
];
