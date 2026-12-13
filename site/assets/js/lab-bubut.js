// Lab Bubut: pilih pahat, setting rpm + waktu pemesinan, makan diameter pakai
// dial cross slide sampai masuk toleransi, dan hitung tirus (compound / offset tailstock).
import { $, $$, shuffle, pick, f, num, near, winBox, initLab } from './lab-core.js';

export function initBubutLab(root) {
  initLab(root, {
    page: 'mesin-bubut',
    title: '🌀 Lab Bubut: Lathe Setter',
    intro: 'Latihan setting mesin bubut sebelum praktik beneran. Tuntaskan 4 tantangan untuk badge <b>🎛️ Lathe Setter</b>.',
    badge: 'lathepro',
    stages: [
      { id: 'pahat', ico: '🧰', name: 'Pilih Pahat', xp: 40, sub: 'Operasi apa, pahat yang mana?', run: stagePahat },
      { id: 'rpm', ico: '⚙️', name: 'Putaran & Waktu', xp: 50, sub: 'Hitung rpm, pilih tuas, hitung waktu', run: stageRpm },
      { id: 'dial', ico: '🎚️', name: 'Dial Cross Slide', xp: 60, sub: 'Makan diameter sampai masuk toleransi', run: stageDial },
      { id: 'tirus', ico: '📐', name: 'Bubut Tirus', xp: 50, sub: 'Sudut compound & offset tailstock', run: stageTirus },
    ],
  });
}

// ======================================================================
// 1. Pilih Pahat
const TOOLS = {
  rh: '🔪 Pahat rata (turning tool)',
  face: '⬛ Pahat muka (facing tool)',
  part: '✂️ Pahat potong / alur',
  thread: '🔩 Pahat ulir',
  bore: '🕳️ Boring bar',
  drill: '🌀 Center drill + bor',
  knurl: '🧇 Alat kartel (knurling)',
};
const CASES = [
  { t: 'Meratakan <b>ujung</b> benda kerja supaya jadi bidang acuan.', a: 'face', why: 'Meratakan ujung = <b>facing</b>, pahat bergerak melintang lewat cross slide.' },
  { t: 'Memendekkan benda kerja dari panjang <b>52 mm jadi 50 mm</b>.', a: 'face', why: 'Panjang dikurangi dari ujungnya → facing.' },
  { t: 'Mengurangi diameter <b>Ø40 jadi Ø35</b> sepanjang 60 mm.', a: 'rh', why: 'Mengecilkan diameter memanjang = <b>straight turning</b> dengan pahat rata, carriage jalan sejajar sumbu.' },
  { t: 'Membuat <b>bahu (step)</b> Ø30 ke Ø25 di poros.', a: 'rh', why: 'Step turning tetap pakai pahat rata, berhenti di panjang yang ditentukan.' },
  { t: '<b>Memotong</b> benda kerja yang sudah jadi dari batang bahan.', a: 'part', why: 'Parting off pakai pahat potong yang tipis, putaran diturunkan dan dikasih coolant.' },
  { t: 'Membuat <b>alur untuk snap ring</b> (circlip) di poros Ø20.', a: 'part', why: 'Alur sempit = grooving pakai pahat alur dengan lebar sesuai ukuran alur.' },
  { t: 'Membuat <b>ulir luar M16 × 2</b>.', a: 'thread', why: 'Ulir dibuat pahat ulir 60° (metrik), carriage digerakkan lead screw lewat half nut.' },
  { t: 'Memperbesar lubang <b>Ø18 jadi Ø22</b> dengan ukuran presisi.', a: 'bore', why: 'Memperbesar dan meluruskan lubang yang sudah ada = <b>boring</b> pakai boring bar.' },
  { t: 'Membuat <b>lubang Ø10</b> di sumbu benda kerja.', a: 'drill', why: 'Lubang di sumbu: center drill dulu biar bor nggak meleset, lalu bor dari tailstock.' },
  { t: 'Membuat <b>pegangan</b> obeng supaya tidak licin saat dipegang.', a: 'knurl', why: 'Pola belah ketupat di pegangan = <b>knurling</b> (kartel). Rodanya menekan, bukan menyayat.' },
];
function stagePahat(body, onWin) {
  const N = 6, NEED = 5;
  let qs, i, ok;
  const start = () => { qs = shuffle(CASES).slice(0, N); i = 0; ok = 0; q(); };
  const q = () => {
    if (i >= N) return end();
    const c = qs[i];
    const opts = shuffle([c.a, ...shuffle(Object.keys(TOOLS).filter((k) => k !== c.a)).slice(0, 3)]);
    body.innerHTML = `
      <div class="lab-meta"><span>Job ${i + 1}/${N}</span><span>Benar: <b>${ok}</b> · target ${NEED}</span></div>
      <p class="eyebrow">📋 Job sheet</p>
      <p class="lab-q">${c.t}</p>
      <div class="lab-opts">${opts.map((v) => `<button class="btn" data-v="${v}">${TOOLS[v]}</button>`).join('')}</div>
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
    body.innerHTML = pass ? winBox(`${ok}/${N} benar. Kamu sudah bisa membaca job sheet dan memilih pahat yang pas.`)
      : `<div class="lab-win"><p class="lw-big">😵</p><p>${ok}/${N} benar. Butuh minimal ${NEED}. Cek lagi bagian <a href="#operasi">Jenis Operasi</a> dan <a href="#jenis">Cutting Tool</a>, lalu coba lagi.</p><button class="btn primary" data-again>Coba lagi</button></div>`;
    $('[data-again]', body).onclick = start;
  };
  start();
}

// ======================================================================
// 2. Putaran & Waktu: n = 1000·Vc/(π·D) → rpm headstock terdekat lebih rendah → t = L/(f·n)
const RPM = [40, 63, 100, 160, 250, 400, 630, 1000, 1600];
const MATS = [
  { m: 'baja karbon rendah (mild steel)', tool: 'HSS', vc: 30 },
  { m: 'baja karbon menengah', tool: 'HSS', vc: 22 },
  { m: 'besi tuang', tool: 'HSS', vc: 20 },
  { m: 'kuningan', tool: 'HSS', vc: 60 },
  { m: 'aluminium', tool: 'HSS', vc: 100 },
  { m: 'baja karbon rendah (mild steel)', tool: 'carbide', vc: 120 },
];
function stageRpm(body, onWin) {
  const NEED = 3;
  let ok = 0, round = 0, P;
  const gen = () => {
    for (;;) {
      const M = pick(MATS), D = pick([20, 25, 30, 40, 50, 60, 80]);
      const fr = pick([0.1, 0.15, 0.2, 0.25]), L = pick([40, 50, 60, 80, 100]);
      const n = (1000 * M.vc) / (Math.PI * D);
      if (n < RPM[1] || n > RPM[RPM.length - 1]) continue;
      const nm = [...RPM].reverse().find((r) => r <= n);
      if (n / nm < 1.04) continue; // terlalu mepet, bikin ragu
      return { ...M, D, fr, L, n, nm, t: L / (fr * nm) };
    }
  };
  const q = () => {
    P = gen();
    body.innerHTML = `
      <div class="lab-meta"><span>Soal ${round + 1}</span><span>Benar: <b>${ok}</b>/${NEED}</span></div>
      <p class="eyebrow">⚙️ Setting mesin bubut konvensional</p>
      <p class="lab-q">Bubut rata ${P.m} <b>Ø${P.D} mm</b> sepanjang <b>L = ${P.L} mm</b> pakai pahat ${P.tool}. Jobsheet: <b>V<sub>c</sub> = ${P.vc} m/min</b>, <b>f = ${f(P.fr, 2)} mm/rev</b>.</p>
      <form class="lab-form stack">
        <label><span>1. Putaran hitungan n (rpm)</span> <input name="n" inputmode="decimal" autocomplete="off" required placeholder="rpm"></label>
        <fieldset class="rpm-plate"><legend>2. Posisi tuas di tabel headstock</legend>
          <div class="rpm-grid">${RPM.map((r) => `<label><input type="radio" name="nm" value="${r}" required> ${r}</label>`).join('')}</div>
        </fieldset>
        <label><span>3. Waktu 1 kali pemakanan t pakai rpm mesin (menit)</span> <input name="t" inputmode="decimal" autocomplete="off" required placeholder="menit"></label>
        <button class="btn primary">Cek setting</button>
      </form>
      <p class="lab-fb" aria-live="polite"></p>
      <details class="lab-hint"><summary>💡 Clue</summary><p>n = 1000 × V<sub>c</sub> / (π × D), D = diameter <b>benda kerja</b>. Pilih rpm headstock yang <b>terdekat dan lebih rendah</b>. Lalu t = L / (f × n<sub>mesin</sub>). Jawab sampai 2 angka desimal.</p></details>`;
    const form = $('form', body);
    form.onsubmit = (e) => {
      e.preventDefault();
      const n = num(form.n.value), nm = +form.nm.value, t = num(form.t.value);
      const r1 = Math.abs(n - P.n) / P.n < 0.015, r2 = nm === P.nm, r3 = Math.abs(t - P.t) / P.t < 0.02;
      const right = r1 && r2 && r3;
      round++;
      if (right) ok++;
      const notes = [];
      if (!r1) notes.push(`n = 1000 × ${P.vc} / (π × ${P.D}) = <b>${f(P.n, 0)} rpm</b>.`);
      if (!r2) {
        const up = RPM.find((r) => r > P.n);
        notes.push(nm === up ? `${nm} rpm lebih tinggi dari hitungan, pahat cepat tumpul. Ambil yang lebih rendah: <b>${P.nm} rpm</b>.` : `Tuas yang pas: <b>${P.nm} rpm</b> (terdekat di bawah ${f(P.n, 0)}).`);
      }
      if (!r3) notes.push(`t = ${P.L} / (${f(P.fr, 2)} × ${P.nm}) = <b>${f(P.t, 2)} menit</b>.${Math.abs(t - P.L / (P.fr * P.n)) / P.t < 0.02 ? ' Pakai rpm mesin, bukan rpm hitungan.' : ''}`);
      $('.lab-fb', body).innerHTML = `<span class="${right ? 'good-text' : 'bad-text'}"><b>${right ? 'Setting mantap! 🔧' : 'Ada yang belum pas.'}</b></span> ${notes.join(' ')}
        <br><button class="btn small primary" data-go>${ok >= NEED ? 'Selesai' : 'Soal berikutnya →'}</button>`;
      $$('input,button', form).forEach((x) => { x.disabled = true; });
      $('[data-go]', body).onclick = () => (ok >= NEED ? end() : q());
    };
  };
  const end = () => {
    onWin();
    body.innerHTML = winBox(`${ok} setting benar dalam ${round} percobaan. Ingat: makin besar diameter, makin <b>pelan</b> putarannya, supaya kecepatan potong di permukaan tetap sama.`);
    $('[data-again]', body).onclick = () => { ok = 0; round = 0; q(); };
  };
  q();
}

// ======================================================================
// 3. Dial Cross Slide. Semua ukuran dalam 0,01 mm (integer).
// 1 strip dial = 0,02 mm pada jari-jari → diameter berkurang 0,04 mm per strip.
// Pemakanan dalam bikin pahat/benda kerja "ngeper", hasil sedikit lebih besar dari dial.
const STRIP = 2, AMAX = 100; // 0,02 mm/strip; a maks 1,00 mm
const spring = (a) => (a >= 40 ? 2 : a >= 10 ? 1 : 0);
function dialSvg(s) {
  const c = 70, r = 58;
  const ticks = [];
  for (let k = 0; k < 100; k += 2) {
    const a = (k * 3.6 - 90) * Math.PI / 180, long = k % 10 === 0;
    const r1 = long ? r - 12 : r - 7;
    ticks.push(`<line x1="${c + r1 * Math.cos(a)}" y1="${c + r1 * Math.sin(a)}" x2="${c + r * Math.cos(a)}" y2="${c + r * Math.sin(a)}" class="tick${long ? ' l' : ''}"/>`);
    if (long) ticks.push(`<text x="${c + (r - 22) * Math.cos(a)}" y="${c + (r - 22) * Math.sin(a) + 4}" class="lbl" text-anchor="middle">${k}</text>`);
  }
  return `<svg viewBox="0 0 140 150" class="lab-svg dial-svg" role="img" aria-label="Dial cross slide di ${s} strip">
    <path d="M${c - 6} 2 L${c + 6} 2 L${c} 12 Z" class="ah-o"/>
    <g transform="rotate(${-s * 3.6} ${c} ${c + 6})"><g transform="translate(0 6)">
      <circle cx="${c}" cy="${c}" r="${r + 4}" class="dial-face"/>${ticks.join('')}
    </g></g>
  </svg>`;
}
function partSvg(D, Dt, D0, cut) {
  // tampak samping: jari-jari dibesar-besarkan supaya selisih 0,1 mm kelihatan
  const cy = 90, base = 44;
  const rad = (d) => base + (d - Dt) / 100 * 6;
  const r0 = rad(D0), r = rad(D), rt = rad(Dt);
  const x0 = 50, xs = 180, xe = 250;
  return `<svg viewBox="0 0 300 180" class="lab-svg" role="img" aria-label="Benda kerja di chuck">
    <rect x="8" y="${cy - 78}" width="${x0 - 8}" height="156" rx="6" class="chuck"/>
    <rect x="${x0}" y="${cy - r0}" width="${xe - x0}" height="${2 * r0}" class="scrap"/>
    <rect x="${xs}" y="${cy - r0}" width="${xe - xs}" height="${2 * r0}" class="keep"/>
    <rect x="${x0}" y="${cy - r}" width="${xs - x0}" height="${2 * r}" class="keep ${cut ? 'fresh' : ''}"/>
    <line x1="${x0 - 4}" y1="${cy - rt}" x2="${xs + 8}" y2="${cy - rt}" class="tol"/>
    <line x1="${x0 - 4}" y1="${cy + rt}" x2="${xs + 8}" y2="${cy + rt}" class="tol"/>
    <line x1="0" y1="${cy}" x2="300" y2="${cy}" class="axis"/>
    <path d="M${xs + 2} ${cy - r - 2} l14 -14 h40 v-10 h-46 z" class="tool"/>
    <text x="${x0 + 6}" y="14" class="lbl">Ø${f(D / 100, 2)}</text>
    <text x="${x0 + 6}" y="176" class="lbl g">--- batas Ø${f(Dt / 100, 2)}</text>
  </svg>`;
}
function stageDial(body, onWin) {
  const NEED = 2;
  let ok = 0;
  const piece = () => {
    const Dt = pick([20, 25, 30, 32, 35, 40]) * 100;
    const D0 = Dt + 180 + Math.floor(Math.random() * 30) * 10; // selisih 1,80 – 4,70 mm
    const TOL = 5; // toleransi −0,05 / 0
    let D = D0, s = 0, passes = 0, log = [];
    body.innerHTML = `
      <div class="lab-meta"><span>Benda kerja ${ok + 1}/${NEED}</span><span>Toleransi <b>Ø${f(Dt / 100, 2)} −0,05/0</b></span></div>
      <div class="lab-split">
        <div>
          <p class="eyebrow">🎚️ Bubut rata pakai dial cross slide</p>
          <p class="lab-q">Gambar kerja minta <b>Ø${f(Dt / 100, 2)}</b> dengan toleransi <b>−0,05 / 0</b> (boleh Ø${f((Dt - TOL) / 100, 2)} sampai Ø${f(Dt / 100, 2)}). Dial mesin ini: <b>1 strip = 0,02 mm pada jari-jari</b>. Pemakanan maksimal a = 1,00 mm per pass.</p>
          <div class="dro"><span>Ø</span><b data-d></b></div>
          <div class="dial-row">
            <div data-dial></div>
            <div>
              <p class="dial-read">Kedalaman pass ini: <b data-depth></b></p>
              <div class="jog" role="group" aria-label="Putar dial">
                ${[-10, -1, 1, 5, 10].map((v) => `<button class="btn small" data-j="${v}">${v > 0 ? '+' : '−'}${Math.abs(v)}</button>`).join('')}
              </div>
              <button class="btn primary" data-cut>Makan 1 pass ▶</button>
            </div>
          </div>
          <p class="ef-status" aria-live="polite"></p>
          <ol class="pass-log"></ol>
          <details class="lab-hint"><summary>💡 Clue</summary><p>Diameter berkurang <b>2 × a</b>. Jadi strip = (Ø ukur − Ø target) / 2 / 0,02. Pemakanan dalam bikin pahat sedikit <b>ngeper</b>, hasilnya agak lebih besar dari dial. Makanya: roughing dulu, <b>ukur</b>, lalu finishing tipis. Kalau sampai di bawah batas, benda kerja jadi scrap!</p></details>
        </div>
        <div class="lab-fig"><div data-fig></div><p class="lab-legend">Tampak samping · selisih diameter dibesarkan</p></div>
      </div>`;
    const draw = (cut) => {
      const a = s * STRIP;
      $('[data-d]', body).textContent = f(D / 100, 2);
      $('[data-depth]', body).innerHTML = `${s} strip = a ${f(a / 100, 2)} mm → Ø turun ${f(2 * a / 100, 2)} mm`;
      $('[data-dial]', body).innerHTML = dialSvg(s);
      $('[data-fig]', body).innerHTML = partSvg(D, Dt, D0, cut);
      $('.pass-log', body).innerHTML = log.join('');
    };
    $$('[data-j]', body).forEach((b) => { b.onclick = () => { s = Math.max(0, s + +b.dataset.j); draw(); }; });
    const st = $('.ef-status', body);
    $('[data-cut]', body).onclick = () => {
      const a = s * STRIP;
      if (a === 0) { st.className = 'ef-status near'; st.textContent = 'Dial masih 0. Putar dulu dial-nya.'; return; }
      if (a > AMAX) { st.className = 'ef-status over'; st.textContent = `⚠️ a = ${f(a / 100, 2)} mm terlalu dalam! Pahat bisa getar atau patah. Maksimal 1,00 mm (50 strip).`; return; }
      const real = a - spring(a);
      D -= 2 * real;
      passes++;
      log.push(`<li>Pass ${passes}: dial ${s} strip (a ${f(a / 100, 2)}) → ukur <b>Ø${f(D / 100, 2)}</b>${spring(a) ? ` <span class="muted">(ngeper ${f(spring(a) / 100, 2)} mm)</span>` : ''}</li>`);
      s = 0;
      draw(true);
      if (D < Dt - TOL) {
        st.className = 'ef-status over';
        st.textContent = `💀 Ø${f(D / 100, 2)} di bawah batas Ø${f((Dt - TOL) / 100, 2)}. Benda kerja scrap, nggak bisa ditambal.`;
        $$('[data-j],[data-cut]', body).forEach((x) => { x.disabled = true; });
        st.insertAdjacentHTML('afterend', '<p class="lab-fb"><button class="btn small primary" data-retry>Ambil bahan baru</button></p>');
        $('[data-retry]', body).onclick = piece;
      } else if (D <= Dt) {
        st.className = 'ef-status kick';
        st.textContent = `✅ Ø${f(D / 100, 2)} masuk toleransi dalam ${passes} pass!`;
        $$('[data-j],[data-cut]', body).forEach((x) => { x.disabled = true; });
        ok++;
        st.insertAdjacentHTML('afterend', `<p class="lab-fb"><button class="btn small primary" data-go>${ok >= NEED ? 'Selesai' : 'Benda kerja berikutnya →'}</button></p>`);
        $('[data-go]', body).onclick = () => (ok >= NEED ? end() : piece());
      } else {
        st.className = 'ef-status near';
        st.textContent = `Masih kebesaran ${f((D - Dt) / 100, 2)} mm di diameter. Hitung lagi strip-nya.`;
      }
    };
    draw();
  };
  const end = () => {
    onWin();
    body.innerHTML = winBox('Dua benda kerja masuk toleransi. Kebiasaan juru bubut: <b>ukur dulu, baru makan</b>, dan pass terakhir selalu tipis supaya ukurannya bisa dikontrol.');
    $('[data-again]', body).onclick = () => { ok = 0; piece(); };
  };
  piece();
}

// ======================================================================
// 4. Bubut Tirus: compound rest  tan α = (D − d) / (2L)
//                 offset tailstock S = (D − d) · Lt / (2L)
function tirusSvg(P) {
  const x0 = 30, x1 = 230, cy = 80, R = 46, r = 46 * P.d / P.D;
  const xs = P.type === 'offset' ? 70 : x0, xe = P.type === 'offset' ? 200 : x1;
  return `<svg viewBox="0 0 260 175" class="lab-svg" role="img" aria-label="Gambar benda kerja tirus">
    ${P.type === 'offset' ? `<rect x="${x0}" y="${cy - R}" width="${xs - x0}" height="${2 * R}" class="keep"/><rect x="${xe}" y="${cy - r}" width="${x1 - xe}" height="${2 * r}" class="keep"/>` : ''}
    <path d="M${xs} ${cy - R} L${xe} ${cy - r} L${xe} ${cy + r} L${xs} ${cy + R} Z" class="keep"/>
    <line x1="${x0 - 10}" y1="${cy}" x2="${x1 + 10}" y2="${cy}" class="axis"/>
    <line x1="${xs}" y1="${cy - R - 6}" x2="${xs}" y2="${cy - R - 24}" class="dwg"/><line x1="${xe}" y1="${cy - r - 6}" x2="${xe}" y2="${cy - R - 24}" class="dwg"/>
    <line x1="${xs}" y1="${cy - R - 18}" x2="${xe}" y2="${cy - R - 18}" class="dwg"/>
    <text x="${(xs + xe) / 2}" y="${cy - R - 22}" class="lbl" text-anchor="middle">L = ${P.L}</text>
    <text x="${xs - 4}" y="${cy + 4}" class="lbl" text-anchor="end">Ø${P.D}</text>
    <text x="${xe + 4}" y="${cy + 4}" class="lbl">Ø${P.d}</text>
    ${P.type === 'offset' ? `<line x1="${x0}" y1="${cy + R + 14}" x2="${x1}" y2="${cy + R + 14}" class="dwg"/><line x1="${x0}" y1="${cy + R + 6}" x2="${x0}" y2="${cy + R + 20}" class="dwg"/><line x1="${x1}" y1="${cy + R + 6}" x2="${x1}" y2="${cy + R + 20}" class="dwg"/><text x="${(x0 + x1) / 2}" y="${cy + R + 28}" class="lbl" text-anchor="middle">panjang total Lt = ${P.Lt}</text>` : ''}
  </svg>`;
}
function stageTirus(body, onWin) {
  const NEED = 3;
  let ok = 0, round = 0, lastType = '';
  const gen = () => {
    const type = lastType === 'compound' ? 'offset' : lastType === 'offset' ? 'compound' : pick(['compound', 'offset']);
    lastType = type;
    if (type === 'compound') {
      const d = pick([16, 20, 24, 30]), D = d + pick([4, 6, 8, 10, 12]), L = pick([20, 25, 30, 40]);
      const ans = Math.atan((D - d) / (2 * L)) * 180 / Math.PI;
      return { type, D, d, L, ans };
    }
    const d = pick([20, 24, 28]), D = d + pick([1, 2, 3, 4]), L = pick([60, 80, 100]), Lt = L + pick([40, 50, 60, 80]);
    return { type, D, d, L, Lt, ans: (D - d) * Lt / (2 * L) };
  };
  const q = () => {
    const P = gen();
    const isC = P.type === 'compound';
    body.innerHTML = `
      <div class="lab-meta"><span>Soal ${round + 1}</span><span>Benar: <b>${ok}</b>/${NEED}</span></div>
      <div class="lab-split">
        <div>
          <p class="eyebrow">📐 ${isC ? 'Tirus pendek · putar compound rest' : 'Tirus panjang · geser tailstock'}</p>
          <p class="lab-q">${isC
            ? `Tirus pendek ini dibubut dengan <b>memutar compound rest</b> (eretan atas). Berapa derajat compound harus diputar?`
            : `Tirus landai di antara dua senter ini dibubut dengan <b>menggeser tailstock</b>. Berapa mm offset tailstock-nya?`}</p>
          <form class="lab-form"><label>${isC ? 'α =' : 'S ='} <input inputmode="decimal" autocomplete="off" required placeholder="${isC ? 'derajat' : 'mm'}"></label><button class="btn primary">Cek</button></form>
          <p class="lab-fb" aria-live="polite"></p>
          <details class="lab-hint"><summary>💡 Clue</summary><p>${isC
            ? 'tan α = (D − d) / (2 × L). Jawab dalam derajat, 1 angka desimal. Di kalkulator: α = tan⁻¹(…).'
            : 'S = (D − d) × L<sub>t</sub> / (2 × L). L = panjang bagian tirus, L<sub>t</sub> = panjang total benda kerja di antara senter. Jawab 2 angka desimal.'}</p></details>
        </div>
        <div class="lab-fig">${tirusSvg(P)}</div>
      </div>`;
    const form = $('form', body);
    form.onsubmit = (e) => {
      e.preventDefault();
      const v = num($('input', form).value);
      if (Number.isNaN(v)) return;
      const right = isC ? Math.abs(v - P.ans) <= 0.1 : near(v, P.ans, 0.02);
      round++;
      if (right) ok++;
      let note;
      if (isC) {
        const full = Math.atan((P.D - P.d) / P.L) * 180 / Math.PI;
        note = `tan α = (${P.D} − ${P.d}) / (2 × ${P.L}) = ${f((P.D - P.d) / (2 * P.L), 4)} → <b>α = ${f(P.ans, 1)}°</b>.${!right && Math.abs(v - full) <= 0.15 ? ' Kamu pakai sudut tirus penuh. Compound diputar <b>setengah</b> sudut tirus, makanya ada angka 2.' : ''}`;
      } else {
        const noLt = (P.D - P.d) / 2;
        note = `S = (${P.D} − ${P.d}) × ${P.Lt} / (2 × ${P.L}) = <b>${f(P.ans, 2)} mm</b>.${!right && near(v, noLt, 0.02) ? ' Itu cuma berlaku kalau tirusnya sepanjang benda kerja. Di sini bagian tirus lebih pendek dari L<sub>t</sub>.' : ''}`;
      }
      $('.lab-fb', body).innerHTML = `<span class="${right ? 'good-text' : 'bad-text'}"><b>${right ? 'Tepat! 📐' : 'Belum pas.'}</b></span> ${note}
        <br><button class="btn small primary" data-go>${ok >= NEED ? 'Selesai' : 'Soal berikutnya →'}</button>`;
      $$('input,button', form).forEach((x) => { x.disabled = true; });
      $('[data-go]', body).onclick = () => (ok >= NEED ? end() : q());
    };
  };
  const end = () => {
    onWin();
    body.innerHTML = winBox(`${ok} tirus benar dalam ${round} soal. Compound rest buat tirus <b>pendek dan curam</b> (feed manual), offset tailstock buat tirus <b>panjang dan landai</b> (bisa feed otomatis).`);
    $('[data-again]', body).onclick = () => { ok = 0; round = 0; lastType = ''; q(); };
  };
  q();
}
