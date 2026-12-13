// Lab Frais Vertikal: pilih cutter, setting rpm & feed (pilih rpm yang ada di
// mesin), up vs down milling, dan cari tepi benda kerja dengan edge finder + DRO.
import { $, $$, shuffle, pick, f, num, near, winBox, initLab } from './lab-core.js';

export function initFraisLab(root) {
  initLab(root, {
    page: 'mesin-frais',
    title: '🌪️ Lab Frais Vertikal: Setter Mode',
    intro: 'Sebelum nyalain mesin beneran, latihan dulu di sini. Tuntaskan 4 tantangan untuk badge <b>🔩 Milling Ace</b>.',
    badge: 'millace',
    stages: [
      { id: 'cutter', ico: '🧰', name: 'Pilih Cutter', xp: 40, sub: 'Face mill, end mill, ball nose, atau bor?', run: stageCutter },
      { id: 'rpm', ico: '⚙️', name: 'Setting Putaran', xp: 50, sub: 'Hitung rpm, pilih tuas, hitung feed', run: stageRpm },
      { id: 'arah', ico: '🔄', name: 'Up atau Down?', xp: 40, sub: 'Conventional vs climb milling', run: stageArah },
      { id: 'tepi', ico: '🎯', name: 'Cari Tepi', xp: 60, sub: 'Edge finder & DRO', run: stageTepi },
    ],
  });
}

// ======================================================================
// 1. Pilih Cutter
const CASES = [
  { t: 'Meratakan permukaan atas blok baja selebar <b>80 mm</b> dalam sekali jalan.', a: 'face', why: 'Permukaan lebar dan rata → face mill berdiameter besar, cepat dan hasilnya rata.' },
  { t: 'Meratakan permukaan <b>besi tuang bekas cor</b> yang kasar, lebar 120 mm.', a: 'face', why: 'Bidang datar lebar → face mill dengan insert carbide.' },
  { t: 'Membuat <b>kantong (pocket)</b> persegi 30 × 20 mm, dalam 5 mm.', a: 'end', why: 'Kantong tertutup butuh gigi di ujung dan sisi → end mill (yang center-cutting).' },
  { t: 'Membuat <b>bahu (step)</b> 90° di pinggir benda kerja.', a: 'end', why: 'Bahu tegak = sisi end mill motong dinding, ujungnya motong lantai.' },
  { t: 'Membuat <b>alur pasak</b> lebar 8 mm di tengah poros.', a: 'end', why: 'Alur (slot) selebar diameter cutter → end mill Ø8 (paling enak 2 flute).' },
  { t: 'Menyayat <b>kontur luar</b> profil 2D di sisi tegak benda kerja.', a: 'end', why: 'Kontur di dinding tegak dikerjakan sisi end mill.' },
  { t: 'Membentuk <b>permukaan lengkung 3D</b> pada cetakan sabun.', a: 'ball', why: 'Bentuk 3D melengkung → ball nose, ujungnya bulat jadi bisa mengikuti lengkungan.' },
  { t: 'Membuat <b>radius cekung</b> R4 di dasar alur.', a: 'ball', why: 'Ball nose Ø8 otomatis meninggalkan radius R4 di dasar alur.' },
  { t: 'Membuat <b>lubang Ø8 tembus</b> untuk baut.', a: 'drill', why: 'Lubang bulat → bor (twist drill) lewat quill. Jauh lebih cepat daripada end mill.' },
  { t: 'Membuat 4 <b>lubang Ø6,8</b> untuk di-tap M8.', a: 'drill', why: 'Lubang untuk tap = bor dengan diameter tap drill, lalu di-tap.' },
];
const COPTS = [['face', '🥏 Face Mill'], ['end', '🖊️ End Mill'], ['ball', '🔮 Ball Nose'], ['drill', '🌀 Bor (Twist Drill)']];

function stageCutter(body, onWin) {
  const N = 6, NEED = 5;
  let qs, i, ok;
  const start = () => { qs = shuffle(CASES).slice(0, N); i = 0; ok = 0; q(); };
  const q = () => {
    if (i >= N) return end();
    const c = qs[i];
    body.innerHTML = `
      <div class="lab-meta"><span>Job ${i + 1}/${N}</span><span>Benar: <b>${ok}</b> · target ${NEED}</span></div>
      <p class="eyebrow">📋 Job sheet</p>
      <p class="lab-q">${c.t}</p>
      <div class="lab-opts">${COPTS.map(([v, l]) => `<button class="btn" data-v="${v}">${l}</button>`).join('')}</div>
      <p class="lab-fb" aria-live="polite"></p>`;
    body.onclick = (e) => {
      const b = e.target.closest('[data-v]');
      if (!b || body.dataset.lock) return;
      body.dataset.lock = 1;
      const right = b.dataset.v === c.a;
      if (right) ok++;
      $$('[data-v]', body).forEach((x) => { x.disabled = true; if (x.dataset.v === c.a) x.classList.add('right'); });
      if (!right) b.classList.add('wrong');
      $('.lab-fb', body).innerHTML = `<span class="${right ? 'good-text' : 'bad-text'}"><b>${right ? 'Bener!' : 'Kurang tepat.'}</b></span> ${c.why}
        <br><button class="btn small primary" data-go>${i + 1 < N ? 'Job berikutnya →' : 'Lihat hasil'}</button>`;
      $('[data-go]', body).onclick = () => { delete body.dataset.lock; i++; q(); };
    };
  };
  const end = () => {
    body.onclick = null;
    const pass = ok >= NEED;
    if (pass) onWin();
    body.innerHTML = pass ? winBox(`${ok}/${N} benar. Face mill buat bidang lebar, end mill buat alur, bahu, kantong, dan kontur, ball nose buat lengkungan 3D, bor buat lubang.`)
      : `<div class="lab-win"><p class="lw-big">😵</p><p>${ok}/${N} benar. Butuh minimal ${NEED}. Cek lagi bagian <a href="#cutter">Jenis Cutter</a> dan <a href="#operasi">Jenis Operasi</a>, lalu coba lagi.</p><button class="btn primary" data-again>Coba lagi</button></div>`;
    $('[data-again]', body).onclick = start;
  };
  start();
}

// ======================================================================
// 2. Setting Putaran: n = 1000·Vc/(π·D) → pilih rpm mesin terdekat lebih rendah → vf = fz·z·n
const RPM = [70, 110, 175, 280, 450, 710, 1120, 1800, 2800];
const MATS = [
  { m: 'baja karbon rendah (mild steel)', tool: 'HSS', vc: 25 },
  { m: 'baja karbon menengah', tool: 'HSS', vc: 20 },
  { m: 'besi tuang', tool: 'HSS', vc: 18 },
  { m: 'kuningan', tool: 'HSS', vc: 50 },
  { m: 'aluminium', tool: 'HSS', vc: 90 },
  { m: 'baja karbon rendah (mild steel)', tool: 'carbide', vc: 100 },
];
function stageRpm(body, onWin) {
  const NEED = 3;
  let ok = 0, round = 0, P;
  const gen = () => {
    for (;;) {
      const M = pick(MATS), D = pick([6, 8, 10, 12, 16, 20, 25]), z = pick([2, 3, 4]), fz = pick([0.02, 0.03, 0.04, 0.05]);
      const n = (1000 * M.vc) / (Math.PI * D);
      if (n < RPM[1] || n > 2800) continue;
      const nm = [...RPM].reverse().find((r) => r <= n);
      if (n / nm > 1.0 && n / nm < 1.04) continue; // terlalu mepet, bikin ragu
      return { ...M, D, z, fz, n, nm, vf: fz * z * nm };
    }
  };
  const q = () => {
    P = gen();
    body.innerHTML = `
      <div class="lab-meta"><span>Soal ${round + 1}</span><span>Benar: <b>${ok}</b>/${NEED}</span></div>
      <p class="eyebrow">⚙️ Setting mesin frais konvensional</p>
      <p class="lab-q">End mill ${P.tool} <b>Ø${P.D} mm, ${P.z} flute</b> untuk motong ${P.m}. Jobsheet: <b>V<sub>c</sub> = ${P.vc} m/min</b>, <b>f<sub>z</sub> = ${f(P.fz, 2)} mm/gigi</b>.</p>
      <form class="lab-form stack">
        <label><span>1. Putaran hitungan n (rpm)</span> <input name="n" inputmode="decimal" autocomplete="off" required placeholder="rpm"></label>
        <fieldset class="rpm-plate"><legend>2. Posisi tuas putaran di pelat mesin</legend>
          <div class="rpm-grid">${RPM.map((r) => `<label><input type="radio" name="nm" value="${r}" required> ${r}</label>`).join('')}</div>
        </fieldset>
        <label><span>3. Feed rate v<sub>f</sub> pakai rpm mesin (mm/min)</span> <input name="vf" inputmode="decimal" autocomplete="off" required placeholder="mm/min"></label>
        <button class="btn primary">Cek setting</button>
      </form>
      <p class="lab-fb" aria-live="polite"></p>
      <details class="lab-hint"><summary>💡 Clue</summary><p>n = 1000 × V<sub>c</sub> / (π × D). Mesin konvensional cuma punya putaran tertentu, jadi pilih yang <b>terdekat dan lebih rendah</b> (biar cutter nggak kepanasan). Lalu v<sub>f</sub> = f<sub>z</sub> × z × n<sub>mesin</sub>.</p></details>`;
    const form = $('form', body);
    form.onsubmit = (e) => {
      e.preventDefault();
      const n = num(form.n.value), nm = +form.nm.value, vf = num(form.vf.value);
      const r1 = Math.abs(n - P.n) / P.n < 0.015, r2 = nm === P.nm, r3 = Math.abs(vf - P.vf) / P.vf < 0.015;
      const right = r1 && r2 && r3;
      round++;
      if (right) ok++;
      const notes = [];
      if (!r1) notes.push(`n = 1000 × ${P.vc} / (π × ${P.D}) = <b>${f(P.n, 0)} rpm</b>.`);
      if (!r2) {
        const up = RPM.find((r) => r > P.n);
        notes.push(nm === up ? `${nm} rpm lebih tinggi dari hitungan, cutter bisa kepanasan. Ambil yang lebih rendah: <b>${P.nm} rpm</b>.` : `Tuas yang pas: <b>${P.nm} rpm</b> (terdekat di bawah ${f(P.n, 0)}).`);
      }
      if (!r3) notes.push(`v<sub>f</sub> = ${f(P.fz, 2)} × ${P.z} × ${P.nm} = <b>${f(P.vf, 1)} mm/min</b>.${near(vf, P.fz * P.z * P.n, P.vf * 0.015) ? ' Pakai rpm mesin, bukan rpm hitungan.' : ''}`);
      $('.lab-fb', body).innerHTML = `<span class="${right ? 'good-text' : 'bad-text'}"><b>${right ? 'Setting mantap! 🔧' : 'Ada yang belum pas.'}</b></span> ${notes.join(' ')}
        <br><button class="btn small primary" data-go>${ok >= NEED ? 'Selesai' : 'Soal berikutnya →'}</button>`;
      $$('input,button', form).forEach((x) => { x.disabled = true; });
      $('[data-go]', body).onclick = () => (ok >= NEED ? end() : q());
    };
  };
  const end = () => {
    onWin();
    body.innerHTML = winBox(`${ok} setting benar dalam ${round} percobaan. Rumus ini sama persis dengan yang dipakai di mesin bubut, bedanya di frais D = diameter <b>cutter</b>, bukan benda kerja.`);
    $('[data-again]', body).onclick = () => { ok = 0; round = 0; q(); };
  };
  q();
}

// ======================================================================
// 3. Up atau Down? Spindle CW (M3, dilihat dari atas): material di KANAN lintasan = down/climb.
const DIRS = { E: 0, S: 90, W: 180, N: 270 };
const DNAME = { E: 'ke kanan', W: 'ke kiri', N: 'ke atas', S: 'ke bawah' };
function arahSvg(dir, side) {
  // kerangka kanonik: cutter maju ke kanan (E); side R = material di bawah (kanan lintasan)
  const c = 130, r = 34, bite = 14;
  const my = side === 'R' ? c + r - bite : 0;
  const mh = side === 'R' ? 260 - my : c - r + bite;
  const cutY = side === 'R' ? my : mh - bite;
  return `<svg viewBox="0 0 260 260" class="lab-svg arah-svg" role="img" aria-label="Tampak atas cutter dan benda kerja">
    <defs>
      <marker id="ah-o" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" class="ah-o"/></marker>
      <marker id="ah-c" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" class="ah-c"/></marker>
    </defs>
    <g transform="rotate(${DIRS[dir]} ${c} ${c})">
      <rect x="-60" y="${my}" width="380" height="${mh}" class="keep"/>
      <rect x="-60" y="${cutY}" width="${c + 60}" height="${bite}" class="milled"/>
      <circle cx="${c}" cy="${c}" r="${r}" class="cutter"/>
      ${[0, 90, 180, 270].map((a) => `<line x1="${c}" y1="${c}" x2="${c + r * Math.cos(a * Math.PI / 180)}" y2="${c + r * Math.sin(a * Math.PI / 180)}" class="flute"/>`).join('')}
      <path d="M ${c - 46 * Math.cos(Math.PI / 5)} ${c - 46 * Math.sin(Math.PI / 5)} A 46 46 0 0 1 ${c + 46 * Math.cos(Math.PI / 5)} ${c - 46 * Math.sin(Math.PI / 5)}" class="rot" marker-end="url(#ah-c)"/>
      <path d="M ${c + 46 * Math.cos(Math.PI / 5)} ${c + 46 * Math.sin(Math.PI / 5)} A 46 46 0 0 1 ${c - 46 * Math.cos(Math.PI / 5)} ${c + 46 * Math.sin(Math.PI / 5)}" class="rot" marker-end="url(#ah-c)"/>
      <line x1="${c + 52}" y1="${c}" x2="${c + 110}" y2="${c}" class="feed" marker-end="url(#ah-o)"/>
    </g>
  </svg>`;
}
function stageArah(body, onWin) {
  const N = 5, NEED = 4;
  let i, ok, last;
  const start = () => { i = 0; ok = 0; last = ''; q(); };
  const q = () => {
    if (i >= N) return end();
    let dir, side;
    do { dir = pick(Object.keys(DIRS)); side = pick(['L', 'R']); } while (dir + side === last);
    last = dir + side;
    const ans = side === 'R' ? 'down' : 'up';
    body.innerHTML = `
      <div class="lab-meta"><span>Soal ${i + 1}/${N}</span><span>Benar: <b>${ok}</b> · target ${NEED}</span></div>
      <div class="lab-split">
        <div>
          <p class="eyebrow">🔄 Tampak atas · spindle M3 (searah jarum jam)</p>
          <p class="lab-q">Cutter bergerak <b>${DNAME[dir]}</b> menyusuri pinggir benda kerja. Ini up milling atau down milling?</p>
          <div class="lab-opts">
            <button class="btn" data-v="up">⬆️ Up (Conventional)</button>
            <button class="btn" data-v="down">⬇️ Down (Climb)</button>
          </div>
          <p class="lab-fb" aria-live="polite"></p>
          <details class="lab-hint"><summary>💡 Clue</summary><p>Lihat <b>titik kontak</b> cutter dengan benda kerja. Kalau gigi di situ bergerak <b>berlawanan</b> dengan panah oranye (arah maju cutter), geramnya mulai tebal → <b>down/climb</b>. Kalau searah panah → <b>up/conventional</b>.</p></details>
        </div>
        <div class="lab-fig">${arahSvg(dir, side)}
          <p class="lab-legend"><i class="lg-o"></i>arah maju cutter <i class="lg-c"></i>putaran cutter <i class="lg-m"></i>sudah dipotong</p>
        </div>
      </div>`;
    body.onclick = (e) => {
      const b = e.target.closest('[data-v]');
      if (!b || body.dataset.lock) return;
      body.dataset.lock = 1;
      const right = b.dataset.v === ans;
      if (right) ok++;
      $$('[data-v]', body).forEach((x) => { x.disabled = true; if (x.dataset.v === ans) x.classList.add('right'); });
      if (!right) b.classList.add('wrong');
      const why = ans === 'down'
        ? 'Benda kerja ada di <b>kanan</b> lintasan. Di titik kontak, gigi bergerak berlawanan dengan arah maju cutter, jadi gigi "menggigit" dari tebal ke tipis → <b>down (climb) milling</b>. Hasilnya halus, tapi di mesin konvensional ber-backlash meja bisa ketarik.'
        : 'Benda kerja ada di <b>kiri</b> lintasan. Di titik kontak, gigi bergerak searah dengan arah maju cutter, geram mulai dari nol lalu menebal → <b>up (conventional) milling</b>. Ini pilihan aman di mesin frais konvensional.';
      $('.lab-fb', body).innerHTML = `<span class="${right ? 'good-text' : 'bad-text'}"><b>${right ? 'Bener!' : 'Kebalik.'}</b></span> ${why}
        <br><button class="btn small primary" data-go>${i + 1 < N ? 'Soal berikutnya →' : 'Lihat hasil'}</button>`;
      $('[data-go]', body).onclick = () => { delete body.dataset.lock; i++; q(); };
    };
  };
  const end = () => {
    body.onclick = null;
    const pass = ok >= NEED;
    if (pass) onWin();
    body.innerHTML = pass ? winBox(`${ok}/${N} benar. Trik cepat buat spindle M3: <b>benda kerja di kanan lintasan = down, di kiri = up</b>. Di CNC ini sama dengan G41 = climb, G42 = conventional.`)
      : `<div class="lab-win"><p class="lw-big">🤔</p><p>${ok}/${N} benar. Butuh minimal ${NEED}. Baca lagi <a href="#arah">Up Milling vs Down Milling</a>, perhatikan titik kontaknya, lalu coba lagi.</p><button class="btn primary" data-again>Coba lagi</button></div>`;
    $('[data-again]', body).onclick = start;
  };
  start();
}

// ======================================================================
// 4. Cari Tepi: jog meja sampai edge finder "kick", baca DRO, hitung posisi tepi.
// Semua posisi disimpan dalam satuan 0,01 mm (integer) supaya tidak ada galat float.
function stageTepi(body, onWin) {
  let tasks, ti;
  const newRound = () => {
    tasks = [
      { ax: 'X', from: pick(['kiri', 'kanan']) },
      { ax: 'Y', from: 'depan' },
    ];
    ti = 0;
    task();
  };
  const task = () => {
    if (ti >= tasks.length) return end();
    const T = tasks[ti];
    const D = pick([6, 10]);
    const R = D * 50; // jari-jari dalam 0,01 mm
    const edge = -(pick([80, 95, 110, 125, 140]) * 100 + Math.floor(Math.random() * 100)); // posisi tepi (DRO)
    // arah jog menuju benda kerja: dari kiri/depan = +, dari kanan = −
    const sgn = T.from === 'kanan' ? -1 : 1;
    const gap0 = (8 + Math.floor(Math.random() * 10)) * 100 + Math.floor(Math.random() * 100);
    let gap = gap0; // jarak bibir edge finder ke tepi (0,01 mm), positif = belum nyentuh
    const dro = () => edge - sgn * (R + gap); // posisi sumbu spindle
    const answer = edge / 100;
    const [neg, pos] = T.ax === 'Y' ? ['▼', '▲'] : ['◀', '▶'];
    body.innerHTML = `
      <div class="lab-meta"><span>Langkah ${ti + 1}/2 · sumbu ${T.ax}</span><span>Edge finder Ø${D} mm, spindle ±600 rpm</span></div>
      <div class="lab-split">
        <div>
          <p class="eyebrow">🎯 Cari tepi ${T.from} benda kerja</p>
          <p class="lab-q">Dekati tepi <b>${T.from}</b> benda kerja pakai handwheel sampai edge finder <b>kick</b> (loncat ke samping). Lalu hitung koordinat tepinya.</p>
          <div class="dro"><span>${T.ax}</span><b data-dro></b></div>
          <div class="jog" role="group" aria-label="Handwheel">
            ${[100, 10, 1].map((v) => `<button class="btn small" data-j="${-v}">${neg} ${f(v / 100, 2)}</button>`).join('')}
            ${[1, 10, 100].map((v) => `<button class="btn small" data-j="${v}">${f(v / 100, 2)} ${pos}</button>`).join('')}
          </div>
          <p class="ef-status" aria-live="polite"></p>
          <form class="lab-form"><label>Tepi ${T.from} di ${T.ax} = <input inputmode="decimal" autocomplete="off" required placeholder="mm"></label><button class="btn primary">Cek</button></form>
          <p class="lab-fb" aria-live="polite"></p>
          <details class="lab-hint"><summary>💡 Clue</summary><p>Saat kick, <b>sumbu</b> edge finder berjarak satu <b>jari-jari</b> (Ø/2) dari tepi. Jadi tepi = DRO ± jari-jari, tandanya tergantung dari arah mana kamu datang. Dekati pakai langkah besar dulu, lalu 0,01 saat sudah dekat.</p></details>
        </div>
        <div class="lab-fig"><div data-fig></div><p class="lab-legend">Tampak atas · jarak dibesarkan saat dekat</p></div>
      </div>`;
    const jogDir = T.ax === 'Y' ? '▲ = mendekat' : sgn > 0 ? '▶ = mendekat' : '◀ = mendekat';
    const draw = () => {
      $('[data-dro]', body).textContent = (dro() / 100 >= 0 ? '+' : '−') + Math.abs(dro() / 100).toFixed(3).replace('.', ',');
      const st = $('.ef-status', body);
      let cls = '', msg;
      if (gap > 200) { cls = 'wob'; msg = `Edge finder goyang, masih jauh. ${jogDir}.`; }
      else if (gap > 0) { cls = 'wob small'; msg = gap <= 5 ? 'Hampir! Goyangan nyaris hilang. Pakai 0,01…' : 'Mulai mendekat, goyangan mengecil. Pelan-pelan…'; }
      else if (gap === 0) { cls = 'kick'; msg = '💥 KICK! Edge finder loncat. Stop di sini, baca DRO.'; }
      else { cls = 'kick over'; msg = '⚠️ Kelewatan! Ujung sudah nempel terlalu dalam. Mundurkan sedikit lalu dekati lagi pakai 0,01.'; }
      st.textContent = msg;
      st.className = `ef-status ${cls.replace('wob small', 'near')}`;
      // gambar: jarak tampil nonlinier (akar) supaya 0,01 mm masih kelihatan
      const vis = Math.sign(gap) * Math.sqrt(Math.min(Math.abs(gap), 1500) / 100) * 15;
      const rr = 26, ex = 150;
      const cx = ex - rr - vis;
      $('[data-fig]', body).innerHTML = `<svg viewBox="0 0 260 200" class="lab-svg" role="img" aria-label="Edge finder mendekati tepi">
        <g transform="${T.ax === 'X' && T.from === 'kanan' ? 'translate(260 0) scale(-1 1)' : T.ax === 'Y' ? 'rotate(-90 130 100)' : ''}">
          <rect x="${ex}" y="0" width="200" height="200" class="keep"/>
          <line x1="${ex}" y1="0" x2="${ex}" y2="200" class="dwg"/>
          <g transform="translate(${cx} 100)"><g class="ef ${cls}">
            <circle r="${rr}" class="ef-body"/><circle r="4" class="ef-ctr"/>
          </g></g>
        </g>
        <text x="8" y="16" class="lbl">${T.ax === 'Y' ? 'benda kerja di atas (belakang)' : `benda kerja di ${T.from === 'kiri' ? 'kanan' : 'kiri'} gambar`}</text>
      </svg>`;
    };
    $$('[data-j]', body).forEach((b) => {
      b.onclick = () => { gap -= +b.dataset.j * sgn; draw(); };
    });
    const form = $('form', body);
    form.onsubmit = (e) => {
      e.preventDefault();
      const v = num($('input', form).value);
      if (Number.isNaN(v)) return;
      const fb = $('.lab-fb', body);
      if (gap !== 0) {
        fb.innerHTML = '<span class="bad-text"><b>Belum kick.</b></span> Posisikan edge finder sampai statusnya KICK dulu, baru baca DRO.';
        return;
      }
      const reading = dro() / 100;
      if (near(v, answer, 0.006)) {
        fb.innerHTML = `<span class="good-text"><b>Tepat! 🎯</b></span> DRO ${f(reading, 2)} ${sgn > 0 ? '+' : '−'} ${f(D / 2, 1)} = <b>${f(answer, 2)}</b>. Di bengkel, biasanya DRO langsung di-set ke ${sgn > 0 ? '−' : '+'}${f(D / 2, 1)} supaya tepi ini jadi titik nol.
          <br><button class="btn small primary" data-go>${ti + 1 < tasks.length ? 'Sumbu berikutnya →' : 'Selesai'}</button>`;
        $$('input,button', form).forEach((x) => { x.disabled = true; });
        $$('[data-j]', body).forEach((x) => { x.disabled = true; });
        $('[data-go]', body).onclick = () => { ti++; task(); };
      } else {
        const wrongSign = near(v, (dro() - sgn * R) / 100, 0.006);
        fb.innerHTML = `<span class="bad-text"><b>Belum pas.</b></span> ${wrongSign ? 'Tandanya kebalik: kamu datang dari ' + T.from + ', jadi tepinya ada di sisi ' + (sgn > 0 ? 'positif' : 'negatif') + ' dari sumbu spindle.' : near(v, reading, 0.006) ? 'Itu posisi <b>sumbu</b> spindle. Tepinya masih berjarak satu jari-jari lagi.' : 'Ingat: tepi = DRO ± jari-jari (Ø/2).'} Coba lagi.`;
      }
    };
    draw();
  };
  const end = () => {
    onWin();
    body.innerHTML = winBox('Titik nol X dan Y ketemu. Ini langkah wajib sebelum mulai motong di frais vertikal: tanpa titik nol, semua ukuran di gambar nggak ada pegangannya.');
    $('[data-again]', body).onclick = newRound;
  };
  newRound();
}
