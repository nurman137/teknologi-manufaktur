// Lab Injection Molding "Defect Doctor": kenali cacat, pilih mesin dari gaya jepit,
// tuning parameter proses sampai produk bebas cacat, dan hitung waktu siklus & produksi.
import { $, $$, shuffle, pick, f, num, winBox, initLab } from './lab-core.js';

export function initInjeksiLab(root) {
  initLab(root, {
    page: 'injection-molding',
    title: '🩺 Lab Injection Molding: Defect Doctor',
    intro: 'Jadi teknisi molding: diagnosa cacat, pilih mesin, dan setting proses sampai produk lolos QC. Tuntaskan 4 tantangan untuk badge <b>🩺 Defect Doctor</b>.',
    badge: 'moldoc',
    stages: [
      { id: 'cacat', ico: '🔍', name: 'Kenali Cacat', xp: 40, sub: 'Short shot, flash, sink, warpage…', run: stageCacat },
      { id: 'jepit', ico: '🗜️', name: 'Pilih Mesin', xp: 50, sub: 'Hitung gaya jepit, pilih tonase', run: stageJepit },
      { id: 'tuning', ico: '🎛️', name: 'Tuning Proses', xp: 60, sub: 'Atur suhu, tekanan, waktu sampai OK', run: stageTuning },
      { id: 'siklus', ico: '⏱️', name: 'Waktu Siklus', xp: 50, sub: 'Cycle time, produk/jam, target order', run: stageSiklus },
    ],
  });
}

// ======================================================================
// Gambar produk (tutup kotak, gate di kiri, aliran ke kanan) + tampak samping.
// d = Set berisi cacat: short, flash, sink, warp, weld, burn
export function moldSvg(d) {
  const x = 30, y = 20, w = 220, h = 110;
  const sw = d.has('short') ? 150 : w;
  const body = d.has('short')
    ? `<path d="M${x} ${y} H${x + sw} l-10 18 l14 22 l-12 26 l10 22 l-2 22 H${x} Z" class="pl"/><rect x="${x}" y="${y}" width="${w}" height="${h}" class="pl-miss"/>`
    : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" class="pl"/>`;
  // sirip tipis tak beraturan di parting line (sisi atas, bawah, dan ujung)
  const flash = d.has('flash') ? `<path class="flash" d="M${x + 14} ${y} L${x + 24} ${y - 7} L${x + 90} ${y - 8} L${x + 98} ${y - 4} L${x + 170} ${y - 6} L${x + 182} ${y} Z
      M${x + 30} ${y + h} L${x + 40} ${y + h + 6} L${x + 120} ${y + h + 8} L${x + 128} ${y + h + 4} L${x + 196} ${y + h + 6} L${x + 206} ${y + h} Z
      ${d.has('short') ? '' : `M${x + w} ${y + 20} L${x + w + 7} ${y + 30} L${x + w + 6} ${y + 80} L${x + w} ${y + 92} Z`}"/>` : '';
  const rib = `<rect x="${x + 120}" y="${y + 10}" width="14" height="${h - 20}" class="rib"/>`;
  const sink = d.has('sink') && !d.has('short') ? `<ellipse cx="${x + 127}" cy="${y + h / 2}" rx="26" ry="38" class="sink"/>` : '';
  const weld = d.has('weld') && !d.has('short') ? `<path d="M${x + 76} ${y + 55} C ${x + 120} ${y + 57}, ${x + 160} ${y + 52}, ${x + w} ${y + 56}" class="weld"/>` : '';
  const burn = d.has('burn') ? `<g class="burn"><ellipse cx="${x + sw - 14}" cy="${y + 14}" rx="12" ry="8"/><ellipse cx="${x + sw - 10}" cy="${y + h - 14}" rx="9" ry="6"/></g>` : '';
  const side = d.has('warp')
    ? `<path d="M${x} ${y + h + 48} Q ${x + w / 2} ${y + h + 26} ${x + w} ${y + h + 48} l0 8 Q ${x + w / 2} ${y + h + 34} ${x} ${y + h + 56} Z" class="pl"/>`
    : `<rect x="${x}" y="${y + h + 40}" width="${w}" height="8" class="pl"/>`;
  return `<svg viewBox="0 0 280 200" class="lab-svg mold-svg" role="img" aria-label="Produk hasil injeksi">
    ${flash}${body}${rib}${sink}
    <circle cx="${x + 62}" cy="${y + 55}" r="13" class="hole"/>
    ${weld}${burn}
    <path d="M${x - 14} ${y + 47} l12 8 l-12 8 z" class="gate"/>
    <text x="4" y="${y + 85}" class="lbl">gate</text>
    <text x="${x}" y="${y + h + 32}" class="lbl">tampak samping</text>
    ${side}
    <line x1="${x - 6}" y1="${y + h + 60}" x2="${x + w + 6}" y2="${y + h + 60}" class="axis"/>
  </svg>`;
}

// ======================================================================
// 1. Kenali Cacat
const DEFECTS = {
  short: { name: 'Short shot', why: 'Produk tidak penuh, ujung terjauh dari gate kosong. Lelehan keburu beku: tekanan/kecepatan injeksi atau suhu terlalu rendah, atau shot size kurang.' },
  flash: { name: 'Flash', why: 'Sirip tipis di parting line. Gaya jepit kalah oleh tekanan injeksi, tekanan terlalu tinggi, atau cetakan aus.' },
  sink: { name: 'Sink mark', why: 'Cekungan di atas bagian tebal (rib). Bagian tebal susut paling banyak: holding pressure atau holding time kurang.' },
  warp: { name: 'Warpage', why: 'Produk melengkung (lihat tampak samping). Pendinginan tidak merata atau cooling time terlalu pendek, jadi produk masih "lembek" saat dikeluarkan.' },
  weld: { name: 'Weld line', why: 'Garis di belakang lubang, tempat dua aliran lelehan bertemu lagi. Makin jelas kalau lelehan atau cetakan terlalu dingin.' },
  burn: { name: 'Burn mark', why: 'Bekas gosong di ujung aliran. Udara terjebak lalu terkompresi dan panas (dieseling), atau suhu leleh berlebih. Cek venting cetakan.' },
};
function stageCacat(body, onWin) {
  const NEED = 5;
  let qs, i, ok;
  const N = Object.keys(DEFECTS).length;
  const start = () => { qs = shuffle(Object.keys(DEFECTS)); i = 0; ok = 0; q(); };
  const q = () => {
    if (i >= N) return end();
    const a = qs[i];
    body.innerHTML = `
      <div class="lab-meta"><span>Sampel QC ${i + 1}/${N}</span><span>Benar: <b>${ok}</b> · target ${NEED}</span></div>
      <div class="lab-split">
        <div>
          <p class="eyebrow">🔍 Meja QC</p>
          <p class="lab-q">Operator membawa sampel ini dari mesin. Cacat apa yang terlihat?</p>
          <div class="lab-opts">${shuffle(Object.keys(DEFECTS)).map((k) => `<button class="btn" data-v="${k}">${DEFECTS[k].name}</button>`).join('')}</div>
          <p class="lab-fb" aria-live="polite"></p>
        </div>
        <div class="lab-fig">${moldSvg(new Set([a]))}</div>
      </div>`;
    body.onclick = (e) => {
      const b = e.target.closest('[data-v]');
      if (!b || body.dataset.lock) return;
      body.dataset.lock = 1;
      const right = b.dataset.v === a;
      if (right) ok++;
      $$('[data-v]', body).forEach((x) => { x.disabled = true; if (x.dataset.v === a) x.classList.add('right'); });
      if (!right) b.classList.add('wrong');
      $('.lab-fb', body).innerHTML = `<span class="${right ? 'good-text' : 'bad-text'}"><b>${right ? 'Bener!' : `Itu ${DEFECTS[a].name}.`}</b></span> ${DEFECTS[a].why}
        <br><button class="btn small primary" data-go>${i + 1 < N ? 'Sampel berikutnya →' : 'Lihat hasil'}</button>`;
      $('[data-go]', body).onclick = () => { delete body.dataset.lock; i++; q(); };
    };
  };
  const end = () => {
    body.onclick = null;
    const pass = ok >= NEED;
    if (pass) onWin();
    body.innerHTML = pass ? winBox(`${ok}/${N} benar. Mata QC kamu sudah tajam. Di tantangan Tuning Proses, kamu bakal benerin cacat-cacat ini langsung dari setting mesin.`)
      : `<div class="lab-win"><p class="lw-big">🧐</p><p>${ok}/${N} benar. Butuh minimal ${NEED}. Baca lagi <a href="#cacat">Cacat Produk &amp; Penyebab</a>, lalu coba lagi.</p><button class="btn primary" data-again>Coba lagi</button></div>`;
    $('[data-again]', body).onclick = start;
  };
  start();
}

// ======================================================================
// 2. Pilih Mesin: F = A·n·p·SF / 100 (kN), ton = kN / 9,81, pilih tonase terkecil yang cukup
const TONS = [50, 80, 100, 130, 160, 200, 250, 300, 350, 450];
const PLAS = [
  { m: 'PP', p: 300, prod: 'wadah makanan' },
  { m: 'PE', p: 300, prod: 'tutup ember' },
  { m: 'ABS', p: 500, prod: 'casing remote' },
  { m: 'PC', p: 600, prod: 'cover lampu' },
];
function stageJepit(body, onWin) {
  const NEED = 3, SF = 1.2;
  let ok = 0, round = 0, P;
  const gen = () => {
    for (;;) {
      const M = pick(PLAS), A = pick([30, 40, 50, 60, 80, 100, 120, 150]), n = pick([1, 2, 4]);
      const kN = A * n * M.p * SF / 100, ton = kN / 9.81;
      const mt = TONS.find((t) => t >= ton);
      if (!mt || ton < 25) continue;
      if ((mt - ton) / mt < 0.03) continue; // terlalu mepet
      return { ...M, A, n, kN, ton, mt };
    }
  };
  const q = () => {
    P = gen();
    body.innerHTML = `
      <div class="lab-meta"><span>Order ${round + 1}</span><span>Benar: <b>${ok}</b>/${NEED}</span></div>
      <p class="eyebrow">🗜️ Pilih mesin injeksi</p>
      <p class="lab-q">Order ${P.prod} dari <b>${P.m}</b>. Cetakan <b>${P.n} cavity</b>, luas proyeksi produk + runner <b>${P.A} cm² per cavity</b>. Tekanan rongga acuan <b>${P.p} bar</b>, faktor keamanan <b>${f(SF, 1)}</b>.</p>
      <form class="lab-form stack">
        <label><span>1. Gaya jepit minimum F (kN)</span> <input name="F" inputmode="decimal" autocomplete="off" required placeholder="kN"></label>
        <fieldset class="rpm-plate"><legend>2. Mesin yang dipakai (ton)</legend>
          <div class="rpm-grid">${TONS.map((t) => `<label><input type="radio" name="t" value="${t}" required> ${t} t</label>`).join('')}</div>
        </fieldset>
        <button class="btn primary">Cek</button>
      </form>
      <p class="lab-fb" aria-live="polite"></p>
      <details class="lab-hint"><summary>💡 Clue</summary><p>F = A × n × p × SF / 100 dalam kN (1 bar × 1 cm² = 10 N). Ubah ke ton: ÷ 9,81. Pilih mesin <b>terkecil yang masih di atas</b> hasil hitungan. Mesin kebesaran boros listrik dan jam mesinnya mahal.</p></details>`;
    const form = $('form', body);
    form.onsubmit = (e) => {
      e.preventDefault();
      const F = num(form.F.value), t = +form.t.value;
      const r1 = Math.abs(F - P.kN) / P.kN < 0.015, r2 = t === P.mt;
      const right = r1 && r2;
      round++;
      if (right) ok++;
      const notes = [];
      if (!r1) notes.push(`F = ${P.A} × ${P.n} × ${P.p} × ${f(SF, 1)} / 100 = <b>${f(P.kN, 0)} kN</b>.${Math.abs(F - P.kN * 10) / (P.kN * 10) < 0.015 ? ' Hasilmu 10× kebesaran: jangan lupa bagi 100 supaya jadi kN.' : Math.abs(F - P.kN / P.n) / P.kN < 0.015 ? ' Jumlah cavity belum dikalikan.' : ''}`);
      if (!r2) notes.push(t < P.ton ? `${t} t <b>kurang</b> dari ${f(P.ton, 1)} t, cetakan bakal kebuka dan produk flash. Pakai <b>${P.mt} t</b>.` : `${t} t kebesaran. Yang paling hemat dan cukup: <b>${P.mt} t</b> (butuh ${f(P.ton, 1)} t).`);
      $('.lab-fb', body).innerHTML = `<span class="${right ? 'good-text' : 'bad-text'}"><b>${right ? `Pas! ${f(P.ton, 1)} t → mesin ${P.mt} t 🗜️` : 'Ada yang belum pas.'}</b></span> ${notes.join(' ')}
        <br><button class="btn small primary" data-go>${ok >= NEED ? 'Selesai' : 'Order berikutnya →'}</button>`;
      $$('input,button', form).forEach((x) => { x.disabled = true; });
      $('[data-go]', body).onclick = () => (ok >= NEED ? end() : q());
    };
  };
  const end = () => {
    onWin();
    body.innerHTML = winBox(`${ok} mesin pas dalam ${round} order. Gaya jepit naik sebanding luas proyeksi dan jumlah cavity, jadi cetakan 4 cavity butuh mesin jauh lebih besar.`);
    $('[data-again]', body).onclick = () => { ok = 0; round = 0; q(); };
  };
  q();
}

// ======================================================================
// 3. Tuning Proses. Model sederhana:
//   fill  = P + 4·(T − tengah jendela suhu)  → short shot kalau < Pneed
//   flash kalau P > Pmax atau holding > 85 %; burn kalau T > batas atas
//   weld jelas kalau T di 30 % bawah jendela; sink kalau holding < 50 % atau t_hold kurang
//   warpage kalau cooling < tCool; siklus = 2 + t_hold + t_cool + 6 (buka, eject, tutup)
const CASES = [
  { id: 'A', prod: 'tutup wadah PP', mat: 'PP', lo: 200, hi: 250, Pneed: 700, Pmax: 1100, tHold: 5, tCool: 14, cyc: 30,
    start: { T: 205, P: 600, hp: 60, ht: 6, ct: 20 }, story: 'Produk keluar <b>nggak penuh</b> dan siklusnya kelamaan.' },
  { id: 'B', prod: 'casing ABS', mat: 'ABS', lo: 220, hi: 260, Pneed: 900, Pmax: 1250, tHold: 4, tCool: 12, cyc: 26,
    start: { T: 245, P: 1300, hp: 40, ht: 3, ct: 15 }, story: 'Ada <b>sirip</b> di parting line dan <b>cekungan</b> di atas rib.' },
  { id: 'C', prod: 'cover lampu PC', mat: 'PC', lo: 280, hi: 320, Pneed: 1000, Pmax: 1350, tHold: 6, tCool: 18, cyc: 34,
    start: { T: 330, P: 1100, hp: 60, ht: 6, ct: 10 }, story: 'Ada <b>bekas gosong</b> dan produk <b>melengkung</b>.' },
];
export function moldModel(c, s) {
  const d = new Set();
  const fill = s.P + 4 * (s.T - (c.lo + c.hi) / 2);
  if (fill < c.Pneed) d.add('short');
  if (s.P > c.Pmax || s.hp > 85) d.add('flash');
  if (s.T > c.hi) d.add('burn');
  if (!d.has('short') && s.T < c.lo + 0.3 * (c.hi - c.lo)) d.add('weld');
  if (!d.has('short') && (s.hp < 50 || s.ht < c.tHold)) d.add('sink');
  if (s.ct < c.tCool) d.add('warp');
  const cyc = 2 + s.ht + s.ct + 6;
  return { d, fill, cyc, ok: d.size === 0 && cyc <= c.cyc };
}
const ADVICE = {
  short: 'Lelehan beku sebelum rongga penuh. Naikkan <b>tekanan injeksi</b> atau <b>suhu leleh</b>.',
  flash: 'Cetakan terdorong buka. Turunkan <b>tekanan injeksi</b> atau <b>holding pressure</b>.',
  burn: 'Suhu leleh di atas batas material, plastik terdegradasi. Turunkan <b>suhu leleh</b>.',
  weld: 'Front aliran terlalu dingin saat bertemu. Naikkan <b>suhu leleh</b> sedikit.',
  sink: 'Bagian tebal susut tanpa ditambah material. Naikkan <b>holding pressure</b> atau <b>holding time</b>.',
  warp: 'Produk dikeluarkan saat masih lembek. Tambah <b>cooling time</b>.',
};
const SLIDERS = [
  { k: 'T', name: 'Suhu leleh', unit: '°C', min: (c) => c.lo - 30, max: (c) => c.hi + 30, step: 5 },
  { k: 'P', name: 'Tekanan injeksi', unit: 'bar', min: () => 300, max: () => 1500, step: 50 },
  { k: 'hp', name: 'Holding pressure', unit: '% P', min: () => 30, max: () => 95, step: 5 },
  { k: 'ht', name: 'Holding time', unit: 's', min: () => 1, max: () => 12, step: 1 },
  { k: 'ct', name: 'Cooling time', unit: 's', min: () => 4, max: () => 40, step: 1 },
];
function stageTuning(body, onWin) {
  const NEED = 2;
  let ok, order;
  const start = () => { ok = 0; order = shuffle(CASES); job(); };
  const job = () => {
    const c = order[ok];
    const s = { ...c.start };
    let shots = 0;
    body.innerHTML = `
      <div class="lab-meta"><span>Kasus ${ok + 1}/${NEED} · ${c.prod}</span><span>Target siklus ≤ <b>${c.cyc} s</b></span></div>
      <div class="lab-split">
        <div>
          <p class="eyebrow">🎛️ Panel mesin · material ${c.mat} (jendela suhu ${c.lo}–${c.hi} °C)</p>
          <p class="lab-q">Keluhan QC: ${c.story} Atur parameter lalu tembak 1 shot. Produk harus <b>bebas cacat</b> dan siklus <b>≤ ${c.cyc} s</b>.</p>
          <div class="lab-ctrl">
            ${SLIDERS.map((x) => `<label>${x.name} <b data-o="${x.k}"></b><input type="range" data-k="${x.k}" min="${x.min(c)}" max="${x.max(c)}" step="${x.step}" value="${s[x.k]}"></label>`).join('')}
            <button class="btn primary" data-shot>💉 Shot!</button>
          </div>
        </div>
        <div class="lab-fig">
          <div data-fig>${moldSvg(moldModel(c, s).d)}</div>
          <div class="lab-read"><div><small>Shot</small><b data-r="n">0</b></div><div><small>Siklus</small><b data-r="cyc"></b></div><div><small>Pengisian</small><b data-r="fill">?</b></div><div><small>Status</small><b data-r="st">?</b></div></div>
          <p class="lab-legend">Gambar = shot terakhir (awal: sampel keluhan QC)</p>
        </div>
      </div>
      <p class="lab-fb" aria-live="polite"></p>`;
    const out = () => {
      SLIDERS.forEach((x) => { $(`[data-o="${x.k}"]`, body).textContent = `${s[x.k]} ${x.unit}`; });
      const cyc = 2 + s.ht + s.ct + 6;
      const rc = $('[data-r="cyc"]', body);
      rc.textContent = `${cyc} s`;
      rc.className = cyc > c.cyc ? 'bad-text' : '';
    };
    $$('[data-k]', body).forEach((r) => { r.oninput = () => { s[r.dataset.k] = +r.value; out(); }; });
    $('[data-shot]', body).onclick = () => {
      const m = moldModel(c, s);
      shots++;
      $('[data-fig]', body).innerHTML = moldSvg(m.d);
      $('[data-r="n"]', body).textContent = shots;
      $('[data-r="fill"]', body).textContent = m.d.has('short') ? 'kurang' : 'penuh';
      $('[data-r="st"]', body).innerHTML = m.ok ? '<span class="good-text">OK</span>' : '<span class="bad-text">NG</span>';
      const fb = $('.lab-fb', body);
      if (m.ok) {
        ok++;
        $$('[data-k],[data-shot]', body).forEach((x) => { x.disabled = true; });
        fb.innerHTML = `<span class="good-text"><b>✅ Lolos QC dalam ${shots} shot!</b></span> Siklus ${m.cyc} s. Catat setting ini di <b>process sheet</b> supaya shift berikutnya bisa langsung pakai.
          <br><button class="btn small primary" data-go>${ok >= NEED ? 'Selesai' : 'Kasus berikutnya →'}</button>`;
        $('[data-go]', body).onclick = () => (ok >= NEED ? end() : job());
      } else if (m.d.size) {
        fb.innerHTML = `<span class="bad-text"><b>NG: ${[...m.d].map((k) => DEFECTS[k].name).join(', ')}.</b></span> ${[...m.d].map((k) => ADVICE[k]).join(' ')}`;
      } else {
        fb.innerHTML = `<span class="bad-text"><b>Produk bagus, tapi siklus ${m.cyc} s &gt; ${c.cyc} s.</b></span> Kebanyakan waktu = ongkos. Pangkas holding time atau cooling time yang berlebih, sedikit demi sedikit.`;
      }
    };
    out();
  };
  const end = () => {
    onWin();
    body.innerHTML = winBox('Dua mesin kembali produksi. Prinsip tuning: <b>ubah satu parameter dulu</b>, tembak, lihat hasilnya. Kalau semuanya diubah sekaligus, kamu nggak tahu mana yang bikin beres.');
    $('[data-again]', body).onclick = start;
  };
  start();
}

// ======================================================================
// 4. Waktu Siklus: tc = t_inj + t_hold + t_cool + t_buka/eject; produk/jam = 3600/tc × cavity
function stageSiklus(body, onWin) {
  const NEED = 3;
  let ok = 0, round = 0;
  const q = () => {
    const ti = pick([1, 1.5, 2, 2.5]), th = pick([3, 4, 5, 6]), tco = pick([8, 10, 12, 15, 18, 20, 25]), te = pick([4, 5, 6]);
    const n = pick([1, 2, 4, 8]), N = pick([5000, 8000, 10000, 12000, 20000, 30000]);
    const tc = ti + th + tco + te, ph = 3600 / tc * n, jam = N / ph;
    body.innerHTML = `
      <div class="lab-meta"><span>Soal ${round + 1}</span><span>Benar: <b>${ok}</b>/${NEED}</span></div>
      <p class="eyebrow">⏱️ Rencana produksi</p>
      <p class="lab-q">Process sheet: injeksi <b>${f(ti, 1)} s</b>, holding <b>${th} s</b>, pendinginan <b>${tco} s</b>, buka + eject + tutup <b>${te} s</b>. Cetakan <b>${n} cavity</b>. Order: <b>${N.toLocaleString('id-ID')} pcs</b>.</p>
      <form class="lab-form stack">
        <label><span>1. Waktu siklus t<sub>c</sub> (s)</span> <input name="tc" inputmode="decimal" autocomplete="off" required placeholder="detik"></label>
        <label><span>2. Produk per jam (pcs)</span> <input name="ph" inputmode="decimal" autocomplete="off" required placeholder="pcs/jam"></label>
        <label><span>3. Lama produksi order (jam, 1 desimal)</span> <input name="jam" inputmode="decimal" autocomplete="off" required placeholder="jam"></label>
        <button class="btn primary">Cek</button>
      </form>
      <p class="lab-fb" aria-live="polite"></p>
      <details class="lab-hint"><summary>💡 Clue</summary><p>t<sub>c</sub> = jumlah semua tahap. Satu siklus menghasilkan produk sebanyak jumlah cavity, jadi produk/jam = 3600 / t<sub>c</sub> × cavity. Lama produksi = order / (produk per jam).</p></details>`;
    const form = $('form', body);
    form.onsubmit = (e) => {
      e.preventDefault();
      const a = num(form.tc.value), b = num(form.ph.value), c = num(form.jam.value);
      const r1 = Math.abs(a - tc) < 0.05, r2 = Math.abs(b - ph) / ph < 0.01, r3 = Math.abs(c - jam) <= Math.max(0.051, jam * 0.01);
      const right = r1 && r2 && r3;
      round++;
      if (right) ok++;
      const notes = [];
      if (!r1) notes.push(`t<sub>c</sub> = ${f(ti, 1)} + ${th} + ${tco} + ${te} = <b>${f(tc, 1)} s</b>.`);
      if (!r2) notes.push(`Produk/jam = 3600 / ${f(tc, 1)} × ${n} = <b>${f(ph, 0)} pcs</b>.${n > 1 && Math.abs(b - ph / n) / ph < 0.01 ? ' Jumlah cavity belum dikalikan.' : ''}`);
      if (!r3) notes.push(`Lama = ${N.toLocaleString('id-ID')} / ${f(ph, 0)} = <b>${f(jam, 1)} jam</b>.`);
      const big = tco / tc;
      $('.lab-fb', body).innerHTML = `<span class="${right ? 'good-text' : 'bad-text'}"><b>${right ? 'Hitungan beres! ⏱️' : 'Ada yang belum pas.'}</b></span> ${notes.join(' ')}${big > 0.45 ? ` Pendinginan makan ${f(big * 100, 0)}% siklus. Pantas kalau insinyur molding sibuk mengoptimalkan cooling channel.` : ''}
        <br><button class="btn small primary" data-go>${ok >= NEED ? 'Selesai' : 'Soal berikutnya →'}</button>`;
      $$('input,button', form).forEach((x) => { x.disabled = true; });
      $('[data-go]', body).onclick = () => (ok >= NEED ? end() : q());
    };
  };
  const end = () => {
    onWin();
    body.innerHTML = winBox(`${ok} rencana produksi benar dalam ${round} soal. Pendinginan biasanya bagian terpanjang siklus, dan waktunya naik kira-kira sebanding <b>kuadrat</b> tebal dinding. Desain dinding tipis yang rata = siklus cepat.`);
    $('[data-again]', body).onclick = () => { ok = 0; round = 0; q(); };
  };
  q();
}
