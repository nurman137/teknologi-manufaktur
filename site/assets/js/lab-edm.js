// Lab EDM: 4 tantangan praktis (pilih proses, ukuran elektroda sinker,
// offset kawat wire cut, tuning pulsa). XP lewat key `lab-mesin-edm:*`.
import { award, badge, has, count, onChange } from './xp.js';

const PAGE = 'mesin-edm';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const f = (n, d = 2) => (+n).toFixed(d).replace('.', ',');
const num = (s) => parseFloat(String(s).trim().replace(',', '.'));
const near = (a, b) => Math.abs(a - b) < 0.0015;

const STAGES = [
  { id: 'pilih', ico: '🎯', name: 'Pilih Senjata', xp: 40, sub: 'Wire cut, sinker, atau bukan EDM?' },
  { id: 'elektroda', ico: '🔩', name: 'Ukur Elektroda', xp: 50, sub: 'Kompensasi overcut di EDM sinker' },
  { id: 'kawat', ico: '🧵', name: 'Offset Kawat', xp: 50, sub: 'Lintasan kawat wire cut' },
  { id: 'pulsa', ico: '🎛️', name: 'Tuning Pulsa', xp: 60, sub: 'Atur arus & pulse time' },
];
const KEY = (id) => `lab-${PAGE}:${id}`;

// ======================================================================
export function initEdmLab(root) {
  if (!root) return;
  root.dataset.lab = STAGES.length;
  let cur = STAGES.find((s) => !has(KEY(s.id)))?.id || 'pilih';

  root.innerHTML = `
    <div class="lab-head">
      <div><p class="eyebrow">Lab interaktif · ${STAGES.length} tantangan</p>
      <h2>⚡ Lab EDM: Spark Engineer</h2>
      <p class="muted">Teori udah, sekarang praktik. Tuntaskan 4 tantangan untuk badge <b>🔌 Spark Engineer</b>.</p></div>
      <div class="lab-score" id="lab-score"></div>
    </div>
    <div class="lab-tabs" role="tablist"></div>
    <div class="lab-body game-card" id="lab-body"></div>`;
  const tabs = $('.lab-tabs', root);
  const body = $('#lab-body', root);

  function renderTabs() {
    tabs.innerHTML = STAGES.map((s, i) => `
      <button type="button" role="tab" data-s="${s.id}" aria-selected="${s.id === cur}" class="${has(KEY(s.id)) ? 'done' : ''}">
        <span class="lt-ico">${has(KEY(s.id)) ? '✓' : s.ico}</span>
        <span><b>${i + 1}. ${s.name}</b><small>${s.sub}</small></span>
      </button>`).join('');
    const n = count(`lab-${PAGE}:`);
    $('#lab-score', root).innerHTML = `<b>${n}/${STAGES.length}</b><small>tantangan beres</small>`;
  }
  tabs.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-s]');
    if (b) { cur = b.dataset.s; open(); }
  });

  let stop = () => {};
  function open() {
    stop(); stop = () => {};
    body.onclick = null; delete body.dataset.lock;
    renderTabs();
    const s = STAGES.find((x) => x.id === cur);
    const r = { pilih: stagePilih, elektroda: stageElektroda, kawat: stageKawat, pulsa: stagePulsa }[cur](body, () => win(s));
    if (typeof r === 'function') stop = r;
  }
  function win(s) {
    award(KEY(s.id), s.xp, `${s.name} beres!`);
    if (count(`lab-${PAGE}:`) >= STAGES.length) {
      award(`labdone-${PAGE}`, 50, 'Lab EDM tamat!');
      badge('sparky');
    }
    renderTabs();
  }
  onChange(renderTabs);
  open();
  // tombol "lanjut" di layar menang
  body.addEventListener('click', (e) => {
    if (e.target.closest('[data-next]')) {
      const nx = STAGES.find((x) => !has(KEY(x.id)));
      if (nx) { cur = nx.id; open(); }
    }
  });
}

const winBox = (msg) => `
  <div class="lab-win">
    <p class="lw-big">🎉</p><p>${msg}</p>
    <div class="row"><button class="btn" data-again>Main lagi</button> <button class="btn primary" data-next>Tantangan berikutnya →</button></div>
  </div>`;

// ======================================================================
// 1. Pilih Senjata
const CASES = [
  { t: 'Punch & die stamping dari baja SKD11 yang <b>sudah dikeraskan</b>, kontur tembus.', a: 'wire', why: 'Kontur 2D tembus di baja keras = habitat asli wire cut.' },
  { t: 'Rongga cetakan tutup botol, <b>tidak tembus</b>, di baja cetakan.', a: 'sinker', why: 'Rongga buta 3D tidak bisa dilewati kawat, jadi pakai elektroda berbentuk (sinker).' },
  { t: 'Logo dan tulisan <b>timbul</b> di permukaan cetakan injeksi.', a: 'sinker', why: 'Elektroda dibuat berbentuk logo, lalu "dicetak" ke cetakan. Sinker banget.' },
  { t: 'Roda gigi kecil presisi, profil gigi tembus pelat baja 8 mm.', a: 'wire', why: 'Profil 2D tembus + presisi tinggi → wire cut.' },
  { t: 'Gantungan kunci dari <b>akrilik</b>.', a: 'none', why: 'Akrilik tidak konduktif, jadi EDM tidak bisa percikan sama sekali. Pakai laser cutting.' },
  { t: 'Lubang Ø10 tembus pada pelat <b>aluminium lunak</b>, 500 pcs.', a: 'none', why: 'Bisa sih di-EDM, tapi lambat dan mahal. Mesin drill beres dalam hitungan detik.' },
  { t: 'Lubang <b>persegi buta</b> dengan sudut dalam tajam di baja dikeraskan.', a: 'sinker', why: 'Sudut dalam tajam + tidak tembus → elektroda persegi di EDM sinker.' },
  { t: 'Slot sempit lebar 0,4 mm, tembus, di pelat <b>carbide</b>.', a: 'wire', why: 'Kawat Ø0,25 mm bisa bikin celah super sempit tembus di bahan super keras.' },
  { t: 'Rusuk (rib) tipis dan dalam pada cetakan yang tidak terjangkau end mill.', a: 'sinker', why: 'Rib dalam = rongga buta. Elektroda grafit tipis di sinker.' },
  { t: 'Die ekstrusi aluminium (profil lubang tembus) dari baja H13 keras.', a: 'wire', why: 'Profil tembus di baja keras → wire cut, perlu lubang start dulu.' },
  { t: 'Rak sepatu dari <b>kayu</b> multipleks.', a: 'none', why: 'Kayu tidak menghantarkan listrik. Gergaji atau router aja.' },
];
const OPTS = [['wire', '🧵 Wire Cut'], ['sinker', '🔩 EDM Sinker'], ['none', '🚫 Bukan EDM']];

function stagePilih(body, onWin) {
  const N = 6, NEED = 5;
  let qs, i, ok;
  const start = () => { qs = shuffle(CASES).slice(0, N); i = 0; ok = 0; q(); };
  const q = () => {
    if (i >= N) return end();
    const c = qs[i];
    body.innerHTML = `
      <div class="lab-meta"><span>Job ${i + 1}/${N}</span><span>Benar: <b>${ok}</b> · target ${NEED}</span></div>
      <p class="eyebrow">📋 Job order masuk</p>
      <p class="lab-q">${c.t}</p>
      <div class="lab-opts">${OPTS.map(([v, l]) => `<button class="btn" data-v="${v}">${l}</button>`).join('')}</div>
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
    body.innerHTML = pass ? winBox(`${ok}/${N} benar. Kamu udah bisa milih senjata yang tepat. Wire cut buat kontur tembus, sinker buat rongga buta, dan bukan EDM kalau bahannya non-konduktif atau ada cara yang lebih murah.`)
      : `<div class="lab-win"><p class="lw-big">😵</p><p>${ok}/${N} benar. Butuh minimal ${NEED}. Baca lagi tabel <a href="#perbandingan">Wire Cut vs EDM Sinker</a>, lalu coba lagi.</p><button class="btn primary" data-again>Coba lagi</button></div>`;
    $('[data-again]', body).onclick = start;
  };
  start();
}

// ======================================================================
// 2. Ukur Elektroda (sinker): elektroda = rongga − 2 × overcut
const GAPS = [0.05, 0.08, 0.1, 0.12, 0.15, 0.2];
function stageElektroda(body, onWin) {
  const NEED = 3;
  let ok = 0, streak = 0, round = 0;
  const gen = () => {
    const g = pick(GAPS);
    const shape = pick(['kotak', 'bulat']);
    const A = pick([12, 15, 16, 18, 20, 22, 24, 25, 30, 32, 40]) + pick([0, 0, 0.5]);
    const reverse = round >= 1 && Math.random() < 0.35;
    return { g, shape, A, reverse, ans: reverse ? +(A + 2 * g).toFixed(3) : +(A - 2 * g).toFixed(3) };
  };
  let P;
  const svg = (p, showAns) => {
    const W = 260, H = 180, cx = 130, cy = 92;
    const half = 66; // ukuran gambar tetap; celah dibesarkan agar terlihat
    const gp = 10;
    const cav = p.shape === 'kotak'
      ? `<rect x="${cx - half}" y="${cy - half}" width="${half * 2}" height="${half * 2}" class="cav"/>`
      : `<circle cx="${cx}" cy="${cy}" r="${half}" class="cav"/>`;
    const el = p.shape === 'kotak'
      ? `<rect x="${cx - half + gp}" y="${cy - half + gp}" width="${half * 2 - 2 * gp}" height="${half * 2 - 2 * gp}" class="elk"/>`
      : `<circle cx="${cx}" cy="${cy}" r="${half - gp}" class="elk"/>`;
    const cav_l = p.reverse ? (showAns ? f(p.ans, 2) : '?') : f(p.A, 1);
    const el_l = p.reverse ? f(p.A, 1) : (showAns ? f(p.ans, 2) : '?');
    return `<svg viewBox="0 0 ${W} ${H + 20}" class="lab-svg" role="img" aria-label="Tampak atas rongga dan elektroda">
      <rect x="8" y="8" width="${W - 16}" height="${H - 8}" class="wp"/>
      ${cav}${el}
      <line x1="${cx + half - gp}" y1="${cy}" x2="${cx + half}" y2="${cy}" class="gapln"/>
      <text x="${cx + half + 4}" y="${cy + 4}" class="lbl g">gap ${f(p.g, 2)}</text>
      <text x="${cx}" y="${cy + 4}" text-anchor="middle" class="lbl e">elektroda ${el_l}</text>
      <text x="${cx}" y="${H + 14}" text-anchor="middle" class="lbl">rongga ${p.shape === 'bulat' ? 'Ø' : ''}${cav_l} mm</text>
    </svg>`;
  };
  const q = () => {
    P = gen();
    const ukuran = P.shape === 'kotak' ? `persegi ${f(P.A, 1)} × ${f(P.A, 1)} mm` : `bulat Ø${f(P.A, 1)} mm`;
    const soal = P.reverse
      ? `Kamu punya elektroda ${P.shape === 'kotak' ? `persegi ${f(P.A, 1)} mm` : `Ø${f(P.A, 1)} mm`}. Setting mesin memberi <b>overcut ${f(P.g, 2)} mm per sisi</b>. Rongga yang terbentuk jadi berapa mm?`
      : `Drawing minta rongga ${ukuran}. Setting mesin memberi <b>overcut ${f(P.g, 2)} mm per sisi</b>. Elektrodanya harus dibuat berapa mm?`;
    body.innerHTML = `
      <div class="lab-meta"><span>Soal ${round + 1}</span><span>Benar: <b>${ok}</b>/${NEED}</span></div>
      <div class="lab-split">
        <div>
          <p class="eyebrow">🔩 Order elektroda</p>
          <p class="lab-q">${soal}</p>
          <form class="lab-form"><label>Jawaban <input inputmode="decimal" autocomplete="off" required placeholder="mm"> mm</label>
          <button class="btn primary">Cek</button></form>
          <p class="lab-fb" aria-live="polite"></p>
          <details class="lab-hint"><summary>💡 Clue</summary><p>Percikan "makan" ruang di <b>tiap sisi</b>. Jadi elektroda = rongga − 2 × overcut, dan rongga = elektroda + 2 × overcut.</p></details>
        </div>
        <div class="lab-fig">${svg(P, false)}</div>
      </div>`;
    const form = $('form', body);
    form.onsubmit = (e) => {
      e.preventDefault();
      const v = num($('input', form).value);
      if (Number.isNaN(v)) return;
      const right = near(v, P.ans);
      round++;
      if (right) { ok++; streak++; } else streak = 0;
      $('.lab-fig', body).innerHTML = svg(P, true);
      const how = P.reverse ? `${f(P.A, 1)} + 2 × ${f(P.g, 2)} = <b>${f(P.ans, 2)} mm</b>` : `${f(P.A, 1)} − 2 × ${f(P.g, 2)} = <b>${f(P.ans, 2)} mm</b>`;
      const typo = !right && near(v, P.reverse ? P.A + P.g : P.A - P.g) ? ' Hayo, overcut-nya cuma dihitung satu sisi 😅' : '';
      $('.lab-fb', body).innerHTML = `<span class="${right ? 'good-text' : 'bad-text'}"><b>${right ? 'Presisi! 🎯' : 'Meleset.'}</b></span> ${how}.${typo}
        <br><button class="btn small primary" data-go>${ok >= NEED ? 'Selesai' : 'Soal berikutnya →'}</button>`;
      $$('input,button', form).forEach((x) => { x.disabled = true; });
      $('[data-go]', body).onclick = () => (ok >= NEED ? end() : q());
    };
    $('input', form).focus({ preventScroll: true });
  };
  const end = () => {
    onWin();
    body.innerHTML = winBox(`${ok} elektroda pas ukuran dalam ${round} percobaan. Ingat: elektroda selalu <b>lebih kecil</b> dari rongga sebesar 2 × overcut.`);
    $('[data-again]', body).onclick = () => { ok = 0; streak = 0; round = 0; q(); };
  };
  q();
}

// ======================================================================
// 3. Offset Kawat (wire cut): offset = d/2 + gap
function stageKawat(body, onWin) {
  const NEED = 3;
  let ok = 0, round = 0, P;
  const gen = () => {
    const d = pick([0.2, 0.25, 0.3]);
    const g = pick([0.02, 0.03, 0.04, 0.05]);
    const type = pick(['punch', 'die']);
    const A = pick([10, 12, 15, 20, 25, 30]);
    const off = +(d / 2 + g).toFixed(3);
    return { d, g, type, A, off, side: +(type === 'punch' ? A + 2 * off : A - 2 * off).toFixed(3) };
  };
  const svg = (p, show) => {
    const W = 260, H = 210, cx = 130, cy = 112, h = 56, o = show ? 12 : 0;
    const path = p.type === 'punch' ? h + o : h - o;
    const keep = p.type === 'punch'
      ? `<rect x="8" y="8" width="${W - 16}" height="${H - 16}" class="scrap"/><rect x="${cx - h}" y="${cy - h}" width="${2 * h}" height="${2 * h}" class="keep"/>`
      : `<rect x="8" y="8" width="${W - 16}" height="${H - 16}" class="keep"/><rect x="${cx - h}" y="${cy - h}" width="${2 * h}" height="${2 * h}" class="scrap"/>`;
    return `<svg viewBox="0 0 ${W} ${H}" class="lab-svg" role="img" aria-label="Tampak atas part dan lintasan kawat">
      ${keep}
      <rect x="${cx - h}" y="${cy - h}" width="${2 * h}" height="${2 * h}" class="dwg"/>
      ${show ? `<rect x="${cx - path}" y="${cy - path}" width="${2 * path}" height="${2 * path}" class="wpath"/>
      <circle cx="${cx + path}" cy="${cy}" r="9" class="wire"/>` : ''}
      <text x="${cx}" y="${cy + 4}" text-anchor="middle" class="lbl">${p.type === 'punch' ? 'PUNCH (dipakai)' : 'LUBANG DIE'}</text>
      <text x="${cx}" y="${cy + 20}" text-anchor="middle" class="lbl">${p.A} × ${p.A} mm</text>
      ${show ? `<text x="${cx}" y="${cy - h - 22}" text-anchor="middle" class="lbl g">lintasan kawat ${f(p.side, 2)}</text>` : ''}
    </svg>`;
  };
  const q = () => {
    P = gen();
    const what = P.type === 'punch'
      ? `<b>punch</b> persegi ${P.A} × ${P.A} mm (yang dipakai bagian <b>dalam</b>, sisa pelat dibuang)`
      : `<b>lubang die</b> persegi ${P.A} × ${P.A} mm (yang dipakai pelatnya, bagian dalam dibuang)`;
    body.innerHTML = `
      <div class="lab-meta"><span>Soal ${round + 1}</span><span>Benar: <b>${ok}</b>/${NEED}</span></div>
      <div class="lab-split">
        <div>
          <p class="eyebrow">🧵 Setting wire cut</p>
          <p class="lab-q">Potong ${what}. Kawat <b>Ø${f(P.d, 2)} mm</b>, spark gap <b>${f(P.g, 2)} mm</b>.</p>
          <form class="lab-form stack">
            <fieldset><legend>1. Kawat jalan di mana?</legend>
              <label><input type="radio" name="pos" value="out" required> Di <b>luar</b> garis</label>
              <label><input type="radio" name="pos" value="in"> Di <b>dalam</b> garis</label>
            </fieldset>
            <label>2. Offset (mm) <input name="off" inputmode="decimal" autocomplete="off" required placeholder="mm"></label>
            <label>3. Sisi lintasan kawat (mm) <input name="side" inputmode="decimal" autocomplete="off" required placeholder="mm"></label>
            <button class="btn primary">Cek setting</button>
          </form>
          <p class="lab-fb" aria-live="polite"></p>
          <details class="lab-hint"><summary>💡 Clue</summary><p>Offset = <b>jari-jari kawat + spark gap</b> = d/2 + gap. Kawat selalu jalan di sisi <b>bagian yang dibuang</b>, supaya bagian yang dipakai tidak termakan.</p></details>
        </div>
        <div class="lab-fig">${svg(P, false)}</div>
      </div>`;
    const form = $('form', body);
    form.onsubmit = (e) => {
      e.preventDefault();
      const pos = form.pos.value, off = num(form.off.value), side = num(form.side.value);
      const want = P.type === 'punch' ? 'out' : 'in';
      const r1 = pos === want, r2 = near(off, P.off), r3 = near(side, P.side);
      const right = r1 && r2 && r3;
      round++;
      if (right) ok++;
      $('.lab-fig', body).innerHTML = svg(P, true);
      const notes = [];
      if (!r1) notes.push(`Kawat harus di <b>${want === 'out' ? 'luar' : 'dalam'}</b> garis, karena bagian ${want === 'out' ? 'luar (pelat sisa)' : 'dalam (slug)'} yang dibuang.`);
      if (!r2) notes.push(`Offset = ${f(P.d, 2)}/2 + ${f(P.g, 2)} = <b>${f(P.off, 3)} mm</b>.${near(off, P.d + P.g) ? ' Diameter kawat dibagi 2 dulu ya.' : ''}`);
      if (!r3) notes.push(`Sisi lintasan = ${P.A} ${P.type === 'punch' ? '+' : '−'} 2 × ${f(P.off, 3)} = <b>${f(P.side, 2)} mm</b>.`);
      $('.lab-fb', body).innerHTML = `<span class="${right ? 'good-text' : 'bad-text'}"><b>${right ? 'Setting mantap! ✂️' : 'Ada yang belum pas.'}</b></span> ${notes.join(' ')}
        <br><button class="btn small primary" data-go>${ok >= NEED ? 'Selesai' : 'Soal berikutnya →'}</button>`;
      $$('input,button', form).forEach((x) => { x.disabled = true; });
      $('[data-go]', body).onclick = () => (ok >= NEED ? end() : q());
    };
  };
  const end = () => {
    onWin();
    body.innerHTML = winBox(`${ok} setting benar dalam ${round} percobaan. Di mesin asli, offset ini diisi di kompensasi kawat (G41/G42), jadi programnya cukup ikut ukuran gambar.`);
    $('[data-again]', body).onclick = () => { ok = 0; round = 0; q(); };
  };
  q();
}

// ======================================================================
// 4. Tuning Pulsa (model sederhana, untuk intuisi, bukan data mesin)
export function edmModel({ I, ton, toff, flush }) {
  const duty = ton / (ton + toff);
  const Ra = 0.12 * I ** 0.45 * ton ** 0.35;
  const wear = (0.8 * I) / Math.sqrt(ton);
  let arc = '';
  if (duty > 0.85) arc = 'Off-time kependekan, dielektrik belum sempat pulih → <b>arcing</b>, permukaan gosong.';
  else if (!flush && I > 8) arc = 'Flushing mati, serpihan numpuk di celah → <b>arcing</b>.';
  const mrr = arc ? 0 : 0.9 * I * duty * (flush ? 1 : 0.5);
  return { duty, Ra, wear, mrr, arc };
}
const TARGETS = {
  rough: { name: 'Roughing kejar setoran', ico: '🏎️', desc: 'MRR ≥ 12 mm³/menit, keausan elektroda ≤ 3%, tanpa arcing.', ok: (m) => !m.arc && m.mrr >= 12 && m.wear <= 3 },
  finish: { name: 'Finishing mulus', ico: '🪞', desc: 'Ra ≤ 0,8 µm, MRR ≥ 0,5 mm³/menit, tanpa arcing.', ok: (m) => !m.arc && m.Ra <= 0.8 && m.mrr >= 0.5 },
};

function stagePulsa(body, onWin) {
  const done = { rough: false, finish: false };
  let target = 'rough';
  const S = { I: 10, ton: 50, toff: 50, flush: true };
  body.innerHTML = `
    <div class="lab-meta"><span>Mesin: EDM sinker · elektroda tembaga</span><span id="tg-status"></span></div>
    <div class="lab-targets" role="radiogroup" aria-label="Pilih target"></div>
    <div class="lab-split">
      <div class="lab-ctrl">
        <label>Arus puncak <b data-o="I"></b><input type="range" min="1" max="30" step="1" data-k="I"></label>
        <label>Pulse on-time <b data-o="ton"></b><input type="range" min="2" max="200" step="2" data-k="ton"></label>
        <label>Pulse off-time <b data-o="toff"></b><input type="range" min="2" max="200" step="2" data-k="toff"></label>
        <label class="lab-check"><input type="checkbox" data-k="flush" checked> Flushing dielektrik ON</label>
        <div class="lab-read">
          <div><small>MRR</small><b data-r="mrr"></b><i>mm³/menit</i></div>
          <div><small>Kekasaran Ra</small><b data-r="Ra"></b><i>µm</i></div>
          <div><small>Aus elektroda</small><b data-r="wear"></b><i>%</i></div>
          <div><small>Duty</small><b data-r="duty"></b><i>on/(on+off)</i></div>
        </div>
        <button class="btn primary" data-run>⚡ Nyalakan percikan</button>
        <p class="lab-fb" aria-live="polite"></p>
      </div>
      <div class="lab-fig"><canvas width="520" height="360" aria-label="Animasi proses EDM"></canvas></div>
    </div>
    <details class="lab-hint"><summary>💡 Clue</summary><p>Arus besar dan on-time panjang = kawah percikan besar: cepat tapi kasar. On-time panjang juga bikin elektroda tembaga lebih awet. Off-time terlalu pendek = arcing. Flushing wajib nyala kalau arusnya besar.</p></details>
    <p class="muted small">Angka di sini dari model sederhana untuk melatih intuisi, bukan tabel parameter mesin asli.</p>`;

  const tg = $('.lab-targets', body);
  const renderTargets = () => {
    tg.innerHTML = Object.entries(TARGETS).map(([k, t]) => `
      <button type="button" role="radio" aria-checked="${k === target}" data-t="${k}" class="${done[k] ? 'done' : ''}">
        <span>${done[k] ? '✅' : t.ico}</span><span><b>${t.name}</b><small>${t.desc}</small></span></button>`).join('');
    $('#tg-status', body).innerHTML = `Target: <b>${+done.rough + +done.finish}/2</b>`;
  };
  tg.onclick = (e) => { const b = e.target.closest('[data-t]'); if (b) { target = b.dataset.t; renderTargets(); } };

  const read = () => {
    const m = edmModel(S);
    $('[data-o=I]', body).textContent = `${S.I} A`;
    $('[data-o=ton]', body).textContent = `${S.ton} µs`;
    $('[data-o=toff]', body).textContent = `${S.toff} µs`;
    $('[data-r=mrr]', body).textContent = m.arc ? '—' : f(m.mrr, 1);
    $('[data-r=Ra]', body).textContent = f(m.Ra, 2);
    $('[data-r=wear]', body).textContent = f(m.wear, 1);
    $('[data-r=duty]', body).textContent = `${Math.round(m.duty * 100)}%`;
    return m;
  };
  $$('input', body).forEach((inp) => {
    if (inp.type === 'range') inp.value = S[inp.dataset.k];
    inp.addEventListener('input', () => {
      S[inp.dataset.k] = inp.type === 'checkbox' ? inp.checked : +inp.value;
      read();
      if (!running) draw(0, edmModel(S), false);
    });
  });

  // ---------- animasi kanvas ----------
  const cv = $('canvas', body);
  const ctx = cv.getContext('2d');
  let raf = 0, running = false;
  const css = getComputedStyle(document.documentElement);
  const C = { arc: css.getPropertyValue('--arc').trim() || '#49c6f2', acc: css.getPropertyValue('--accent').trim() || '#ff7a1a', bad: css.getPropertyValue('--bad').trim() || '#ff4d6d', muted: '#9aa5b5' };
  const debris = [];
  function draw(t, m, live) {
    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    // tangki dielektrik
    ctx.fillStyle = '#0f2a3a'; ctx.fillRect(20, 60, W - 40, H - 80);
    ctx.strokeStyle = '#2a3342'; ctx.lineWidth = 2; ctx.strokeRect(20, 60, W - 40, H - 80);
    // benda kerja
    const top = 220, ex = W / 2, ew = 120;
    const depth = live ? Math.min(90, t * (6 + m.mrr * 3.2)) : 0;
    ctx.fillStyle = '#5b6573'; ctx.fillRect(60, top, W - 120, H - top - 30);
    // rongga dengan dasar kasar (amplitudo ~ Ra)
    if (depth > 0) {
      ctx.fillStyle = '#0f2a3a';
      ctx.beginPath(); ctx.moveTo(ex - ew / 2 - 4, top);
      const amp = Math.min(9, m.Ra * 2.4);
      for (let x = ex - ew / 2 - 4; x <= ex + ew / 2 + 4; x += 6) ctx.lineTo(x, top + depth + Math.sin(x * 1.7) * amp * 0.5 + ((x * 37) % 7) / 7 * amp * 0.5);
      ctx.lineTo(ex + ew / 2 + 4, top); ctx.closePath(); ctx.fill();
    }
    // elektroda
    const gap = 6;
    const ey = top + depth - gap;
    ctx.fillStyle = '#c87533'; ctx.fillRect(ex - ew / 2, 40, ew, ey - 40);
    ctx.fillStyle = '#e09a5b'; ctx.fillRect(ex - ew / 2, 40, 10, ey - 40);
    ctx.fillStyle = '#8a96a8'; ctx.fillRect(ex - 18, 10, 36, 32);
    // percikan
    if (live && !m.arcNow) {
      const n = Math.max(2, Math.round(m.duty * 14));
      for (let k = 0; k < n; k++) {
        if (Math.random() > m.duty + 0.1) continue;
        const x = ex - ew / 2 + Math.random() * ew;
        ctx.strokeStyle = Math.random() < 0.5 ? '#fff' : C.arc; ctx.lineWidth = 1 + m.I / 15;
        ctx.beginPath(); ctx.moveTo(x, ey); ctx.lineTo(x + (Math.random() - 0.5) * 6, ey + gap / 2); ctx.lineTo(x + (Math.random() - 0.5) * 4, ey + gap + 1); ctx.stroke();
        ctx.fillStyle = 'rgba(255,200,120,.5)'; ctx.beginPath(); ctx.arc(x, ey + gap, 2 + m.I / 8, 0, 7); ctx.fill();
        if (debris.length < 80) debris.push({ x, y: ey + gap, vx: (Math.random() - 0.5) * 2, vy: -Math.random() * 1.5 });
      }
    }
    // serpihan: tersapu kalau flushing ON, menumpuk kalau OFF
    ctx.fillStyle = '#9aa5b5';
    for (let k = debris.length - 1; k >= 0; k--) {
      const d = debris[k];
      if (live) {
        if (m.flush) { d.vx += d.x < ex ? -0.25 : 0.25; d.vy -= 0.12; }
        d.x += d.vx; d.y += d.vy * (m.flush ? 1 : 0.2);
      }
      if (d.x > 22 && d.x < W - 24 && d.y > 62) ctx.fillRect(d.x, d.y, 2, 2);
      if (d.y < 60 || d.x < 22 || d.x > W - 22) debris.splice(k, 1);
    }
    if (m.flush) {
      ctx.fillStyle = C.arc; ctx.font = '600 14px Inter, sans-serif';
      ctx.fillText('flushing ➜', 30, 84);
    }
    if (m.arcNow) {
      ctx.fillStyle = 'rgba(255,77,109,.25)'; ctx.fillRect(20, 60, W - 40, H - 80);
      ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.arc(ex + 10, top + depth, 14, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(12,15,20,.85)'; ctx.fillRect(W / 2 - 95, 112, 190, 46);
      ctx.strokeStyle = C.bad; ctx.lineWidth = 2; ctx.strokeRect(W / 2 - 95, 112, 190, 46);
      ctx.fillStyle = C.bad; ctx.font = '800 30px Space Grotesk, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('⚠ ARCING!', W / 2, 146); ctx.textAlign = 'left';
    }
    // label
    ctx.fillStyle = '#e9edf3'; ctx.font = '600 14px Inter, sans-serif';
    ctx.fillText(live ? `Kedalaman: ${f(depth / 30, 2)} mm` : 'Siap. Atur parameter lalu nyalakan.', 30, H - 34);
  }

  const run = () => {
    if (running) return;
    const m = edmModel(S);
    running = true;
    debris.length = 0;
    $('[data-run]', body).disabled = true;
    $('.lab-fb', body).innerHTML = '';
    const t0 = performance.now(), dur = 2600;
    const loop = (now) => {
      const t = (now - t0) / 1000;
      const mm = { ...m, I: S.I, flush: S.flush, arcNow: m.arc && t > 1.0 };
      draw(m.arc ? Math.min(t, 1.0) : t, mm, true);
      if (now - t0 < dur) { raf = requestAnimationFrame(loop); return; }
      running = false;
      $('[data-run]', body).disabled = false;
      judge(m);
    };
    raf = requestAnimationFrame(loop);
  };
  const judge = (m) => {
    const T = TARGETS[target];
    const fb = $('.lab-fb', body);
    if (m.arc) { fb.innerHTML = `<span class="bad-text"><b>Gagal.</b></span> ${m.arc}`; return; }
    if (T.ok(m)) {
      done[target] = true;
      renderTargets();
      const other = target === 'rough' ? 'finish' : 'rough';
      if (done.rough && done.finish) {
        onWin();
        body.querySelector('.lab-split').insertAdjacentHTML('afterend', winBox('Dua target tercapai. Di bengkel, pola ini dipakai beneran: <b>roughing</b> dulu dengan arus besar, lalu <b>finishing</b> dengan arus kecil dan on-time pendek.'));
        const again = $('[data-again]', body); again.onclick = () => { again.closest('.lab-win').remove(); };
      } else fb.innerHTML = `<span class="good-text"><b>Target "${T.name}" tercapai! ✅</b></span> Sekarang coba target "${TARGETS[other].name}".`;
      return;
    }
    const tips = [];
    if (target === 'rough') {
      if (m.mrr < 12) tips.push(`MRR baru ${f(m.mrr, 1)}. Naikkan arus atau duty (on-time lebih panjang dari off-time).`);
      if (m.wear > 3) tips.push(`Elektroda aus ${f(m.wear, 1)}%. On-time yang lebih panjang bikin elektroda awet.`);
    } else {
      if (m.Ra > 0.8) tips.push(`Ra ${f(m.Ra, 2)} µm masih kasar. Turunkan arus dan on-time.`);
      if (m.mrr < 0.5) tips.push(`MRR ${f(m.mrr, 2)} terlalu lambat, bisa sampai besok. Off-time jangan kepanjangan.`);
    }
    fb.innerHTML = `<span class="bad-text"><b>Belum masuk target.</b></span> ${tips.join(' ')}`;
  };
  $('[data-run]', body).onclick = run;
  renderTargets();
  draw(0, read(), false);
  return () => cancelAnimationFrame(raf);
}
