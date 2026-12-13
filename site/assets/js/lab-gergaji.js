// Lab Gergaji Pita "Cut Planner": cek TPI (gigi bersinggungan), kecepatan pita +
// waktu potong, rencana potong bakalan dengan kerf, dan setting down feed sambil membaca geram.
import { $, $$, shuffle, pick, f, num, winBox, initLab } from './lab-core.js';
import { bladeSpeeds } from './data/band-saw.js';

export function initGergajiLab(root) {
  initLab(root, {
    page: 'mesin-gergaji',
    title: '🪚 Lab Gergaji Pita: Cut Planner',
    intro: 'Semua job di bengkel dimulai dari sini: memotong bahan baku jadi bakalan. Tuntaskan 4 tantangan untuk badge <b>🪚 Cut Planner</b>.',
    badge: 'cutplan',
    stages: [
      { id: 'tpi', ico: '🦷', name: 'Cek TPI', xp: 40, sub: 'Berapa gigi yang menggigit?', run: stageTpi },
      { id: 'speed', ico: '⏱️', name: 'Kecepatan & Waktu', xp: 50, sub: 'Blade speed, luas potong, waktu', run: stageSpeed },
      { id: 'bakalan', ico: '📐', name: 'Rencana Bakalan', xp: 50, sub: 'Kerf, jumlah potong, sisa', run: stageBakalan },
      { id: 'feed', ico: '🎚️', name: 'Baca Geram', xp: 60, sub: 'Setting down feed sampai geramnya ideal', run: stageFeed },
    ],
  });
}

// ======================================================================
// 1. Cek TPI: gigi bersinggungan = panjang kontak × TPI / 25,4 → harus 3–24
const TPIS = [['18', 18], ['14', 14], ['10/14', 12], ['8/12', 10], ['6/10', 8], ['5/8', 6.5], ['4/6', 5], ['3/4', 3.5], ['2/3', 2.5]];
const SHAPES = [
  { k: 'round', make: () => { const D = pick([12, 20, 30, 40, 60, 80, 100, 150]); return { L: D, t: `poros pejal <b>Ø${D} mm</b>`, how: `panjang kontak maks ≈ diameter = ${D} mm` }; } },
  { k: 'square', make: () => { const a = pick([10, 20, 30, 50, 80]); return { L: a, t: `batang kotak pejal <b>${a} × ${a} mm</b>`, how: `panjang kontak = sisi = ${a} mm` }; } },
  { k: 'pipe', make: () => { const D = pick([48, 60, 89, 114]), w = pick([2, 3, 4, 5]); return { L: 2 * w, t: `pipa <b>Ø${D} × ${w} mm</b> (tebal dinding ${w})`, how: `pipa dipotong lewat 2 dinding: panjang kontak ≈ 2 × ${w} = ${2 * w} mm` }; } },
  { k: 'flat', make: () => { const b = pick([25, 40, 50, 75]), t = pick([3, 5, 6, 8, 10]); return { L: b, t: `plat strip <b>${b} × ${t} mm</b> diletakkan rebah`, how: `plat rebah dipotong selebar ${b} mm, jadi panjang kontak = ${b} mm` }; } },
];
const verdictOf = (z) => (z < 3 ? 'kasar' : z > 24 ? 'halus' : 'pas');
function stageTpi(body, onWin) {
  const N = 6, NEED = 5;
  let i, ok, qs;
  const start = () => {
    i = 0; ok = 0;
    // pastikan tiap ronde ada kasus kasar, pas, dan halus
    const want = shuffle(['kasar', 'halus', 'pas', 'pas', pick(['kasar', 'halus']), 'pas']);
    qs = want.map((w) => { for (;;) { const S = pick(SHAPES).make(), [name, avg] = pick(TPIS); const z = S.L * avg / 25.4; if (verdictOf(z) === w && Math.abs(z - 3) > 0.3 && Math.abs(z - 24) > 1) return { ...S, name, avg, z }; } });
    q();
  };
  const q = () => {
    if (i >= N) return end();
    const c = qs[i], ans = verdictOf(c.z);
    body.innerHTML = `
      <div class="lab-meta"><span>Bahan ${i + 1}/${N}</span><span>Benar: <b>${ok}</b> · target ${NEED}</span></div>
      <p class="eyebrow">🦷 Pita terpasang: <b>${c.name} TPI</b></p>
      <p class="lab-q">Mau memotong ${c.t}. Dengan pita ${c.name} TPI, gimana jumlah gigi yang bersinggungan?</p>
      <div class="lab-opts">
        <button class="btn" data-v="kasar">🔨 Terlalu kasar (&lt; 3 gigi)</button>
        <button class="btn" data-v="pas">✅ Pas (3–24 gigi)</button>
        <button class="btn" data-v="halus">🧽 Terlalu halus (&gt; 24 gigi)</button>
      </div>
      <p class="lab-fb" aria-live="polite"></p>
      <details class="lab-hint"><summary>💡 Clue</summary><p>Gigi bersinggungan = panjang kontak × TPI / 25,4. TPI variabel (mis. 5/8) pakai rata-ratanya (6,5). Pipa dan profil berongga: yang dipotong cuma dindingnya, jadi panjang kontaknya pendek.</p></details>`;
    body.onclick = (e) => {
      const b = e.target.closest('[data-v]');
      if (!b || body.dataset.lock) return;
      body.dataset.lock = 1;
      const right = b.dataset.v === ans;
      if (right) ok++;
      $$('[data-v]', body).forEach((x) => { x.disabled = true; if (x.dataset.v === ans) x.classList.add('right'); });
      if (!right) b.classList.add('wrong');
      const tail = { kasar: 'Gigi terlalu sedikit, tiap gigi kena beban besar lalu tersangkut dan patah. Pakai TPI lebih besar.', halus: 'Gigi terlalu banyak, ruang geram (gullet) cepat penuh dan pemotongan lambat. Pakai TPI lebih kecil.', pas: 'Beban per gigi pas dan geram masih muat di gullet.' }[ans];
      $('.lab-fb', body).innerHTML = `<span class="${right ? 'good-text' : 'bad-text'}"><b>${right ? 'Bener!' : 'Belum tepat.'}</b></span> ${c.how} → ${c.L} × ${f(c.avg, 1).replace(',0', '')} / 25,4 ≈ <b>${f(c.z, 1)} gigi</b>. ${tail}
        <br><button class="btn small primary" data-go>${i + 1 < N ? 'Bahan berikutnya →' : 'Lihat hasil'}</button>`;
      $('[data-go]', body).onclick = () => { delete body.dataset.lock; i++; q(); };
    };
  };
  const end = () => {
    body.onclick = null;
    const pass = ok >= NEED;
    if (pass) onWin();
    body.innerHTML = pass ? winBox(`${ok}/${N} benar. Jebakan paling sering: <b>pipa tipis dipotong pakai pita kasar</b>, gigi nyangkut di dinding pipa lalu rontok.`)
      : `<div class="lab-win"><p class="lw-big">🦷</p><p>${ok}/${N} benar. Butuh minimal ${NEED}. Baca lagi bagian <a href="#jenis">Pita Gergaji</a> (TPI), lalu coba lagi.</p><button class="btn primary" data-again>Coba lagi</button></div>`;
    $('[data-again]', body).onclick = start;
  };
  start();
}

// ======================================================================
// 2. Kecepatan & Waktu: pilih blade speed di dalam rentang acuan, A = luas penampang, t = A / laju potong
const SPEEDS = [25, 35, 50, 70, 90, 120, 160, 220, 300];
const RATE = [40, 25, 12, 35, 60, 120]; // laju potong acuan (cm²/min), urutan = bladeSpeeds
function stageSpeed(body, onWin) {
  const NEED = 3;
  let ok = 0, round = 0;
  const q = () => {
    const mi = Math.floor(Math.random() * bladeSpeeds.length), M = bladeSpeeds[mi], Q = RATE[mi];
    const round_ = Math.random() < 0.6;
    const D = pick([30, 40, 50, 60, 80, 100]), a = pick([40, 50, 60, 80, 100]);
    const A = round_ ? Math.PI * D * D / 4 / 100 : a * a / 100; // cm²
    const t = A / Q;
    const okSpeeds = SPEEDS.filter((s) => s >= M.speed[0] && s <= M.speed[1]);
    body.innerHTML = `
      <div class="lab-meta"><span>Soal ${round + 1}</span><span>Benar: <b>${ok}</b>/${NEED}</span></div>
      <p class="eyebrow">⏱️ Setting mesin gergaji pita</p>
      <p class="lab-q">Potong ${M.material.toLowerCase()} ${round_ ? `<b>poros Ø${D} mm</b>` : `<b>batang kotak ${a} × ${a} mm</b>`}. Acuan blade speed <b>${M.speed[0]}–${M.speed[1]} m/min</b>, laju potong pita bi-metal ±<b>${Q} cm²/min</b>.</p>
      <form class="lab-form stack">
        <fieldset class="rpm-plate"><legend>1. Blade speed di mesin (m/min)</legend>
          <div class="rpm-grid">${SPEEDS.map((s) => `<label><input type="radio" name="v" value="${s}" required> ${s}</label>`).join('')}</div>
        </fieldset>
        <label><span>2. Luas penampang A (cm²)</span> <input name="A" inputmode="decimal" autocomplete="off" required placeholder="cm²"></label>
        <label><span>3. Perkiraan waktu potong t (menit)</span> <input name="t" inputmode="decimal" autocomplete="off" required placeholder="menit"></label>
        <button class="btn primary">Cek</button>
      </form>
      <p class="lab-fb" aria-live="polite"></p>
      <details class="lab-hint"><summary>💡 Clue</summary><p>Blade speed: pilih yang masuk rentang acuan bahan. Luas: lingkaran = π × D² / 4, kotak = a × a. Ubah mm² ke cm² dengan dibagi 100. Waktu = A / laju potong. Jawab 2 desimal.</p></details>`;
    const form = $('form', body);
    form.onsubmit = (e) => {
      e.preventDefault();
      const v = +form.v.value, Ai = num(form.A.value), ti = num(form.t.value);
      const r1 = okSpeeds.includes(v), r2 = Math.abs(Ai - A) / A < 0.015, r3 = Math.abs(ti - t) / t < 0.02;
      const right = r1 && r2 && r3;
      round++;
      if (right) ok++;
      const notes = [];
      if (!r1) notes.push(`${v} m/min di luar rentang ${M.speed[0]}–${M.speed[1]}. ${v > M.speed[1] ? 'Terlalu cepat: gigi kepanasan dan cepat tumpul.' : 'Terlalu lambat: pemotongan lama dan gigi menggesek.'} Pilih <b>${okSpeeds.join(' atau ')}</b>.`);
      if (!r2) notes.push(`A = ${round_ ? `π × ${D}² / 4` : `${a} × ${a}`} = ${f(A * 100, 0)} mm² = <b>${f(A, 2)} cm²</b>.${Math.abs(Ai - A * 100) / (A * 100) < 0.015 ? ' Masih dalam mm², bagi 100.' : ''}`);
      if (!r3) notes.push(`t = ${f(A, 2)} / ${Q} = <b>${f(t, 2)} menit</b> (±${f(t * 60, 0)} detik).`);
      $('.lab-fb', body).innerHTML = `<span class="${right ? 'good-text' : 'bad-text'}"><b>${right ? 'Setting oke! ⏱️' : 'Ada yang belum pas.'}</b></span> ${notes.join(' ')}
        <br><button class="btn small primary" data-go>${ok >= NEED ? 'Selesai' : 'Soal berikutnya →'}</button>`;
      $$('input,button', form).forEach((x) => { x.disabled = true; });
      $('[data-go]', body).onclick = () => (ok >= NEED ? end() : q());
    };
  };
  const end = () => {
    onWin();
    body.innerHTML = winBox(`${ok} setting benar dalam ${round} soal. Perhatikan: luas naik dengan <b>kuadrat</b> diameter. Poros Ø100 butuh waktu 4× lebih lama dari Ø50.`);
    $('[data-again]', body).onclick = () => { ok = 0; round = 0; q(); };
  };
  q();
}

// ======================================================================
// 3. Rencana Bakalan: potong pinggir (trim) dulu, tiap potong membuang 1 kerf
//    n = floor((L − trim − w) / (l + w)), sisa = L − trim − w − n·(l + w), batang = ceil(Q / n)
function barSvg(P, show) {
  const W = 540, x0 = 10, s = W / P.L;
  let x = x0, parts = '';
  parts += `<rect x="${x}" y="30" width="${P.trim * s}" height="26" class="scrap"/>`; x += P.trim * s;
  parts += `<rect x="${x}" y="26" width="${Math.max(1.5, P.w * s)}" height="34" class="kerf"/>`; x += P.w * s;
  for (let k = 0; k < (show ? P.n : 0); k++) {
    parts += `<rect x="${x}" y="30" width="${P.l * s}" height="26" class="keep"/>`; x += P.l * s;
    parts += `<rect x="${x}" y="26" width="${Math.max(1.5, P.w * s)}" height="34" class="kerf"/>`; x += P.w * s;
  }
  if (!show) parts += `<rect x="${x}" y="30" width="${x0 + W - x}" height="26" class="keep"/>`;
  else parts += `<rect x="${x}" y="30" width="${Math.max(0, x0 + W - x)}" height="26" class="scrap"/>`;
  return `<svg viewBox="0 0 560 80" class="lab-svg bar-svg" role="img" aria-label="Rencana potong batang">
    ${parts}
    <text x="${x0}" y="74" class="lbl">L = ${P.L} mm</text>
    ${show ? `<text x="${x0 + W}" y="74" class="lbl g" text-anchor="end">sisa ${f(P.sisa, 1)} mm</text>` : ''}
  </svg>`;
}
function stageBakalan(body, onWin) {
  const NEED = 3;
  let ok = 0, round = 0;
  const q = () => {
    let P;
    for (;;) {
      const L = pick([1000, 1500, 2000, 3000, 6000]), l = pick([45, 60, 85, 110, 125, 150, 205, 255]), w = pick([1.3, 1.6, 2]), trim = pick([3, 5]);
      const n = Math.floor((L - trim - w) / (l + w));
      if (n < 4 || n > 60) continue;
      const sisa = L - trim - w - n * (l + w);
      const Qty = pick([20, 30, 50, 75, 100, 120]);
      const bars = Math.ceil(Qty / n);
      const naive = Math.floor((L - trim) / l);
      P = { L, l, w, trim, n, sisa, Qty, bars, naive };
      break;
    }
    body.innerHTML = `
      <div class="lab-meta"><span>Order ${round + 1}</span><span>Benar: <b>${ok}</b>/${NEED}</span></div>
      <p class="eyebrow">📐 Rencana potong bakalan</p>
      <p class="lab-q">Batang bahan panjang <b>${P.L} mm</b>. Ujungnya dipotong rata dulu, buang <b>${P.trim} mm</b>. Bakalan <b>${P.l} mm</b>, tebal kerf pita <b>${f(P.w, 1)} mm</b> per potong. Order: <b>${P.Qty} pcs</b>.</p>
      <div class="lab-fig">${barSvg(P, false)}</div>
      <form class="lab-form stack">
        <label><span>1. Bakalan maksimal per batang (pcs)</span> <input name="n" inputmode="numeric" autocomplete="off" required></label>
        <label><span>2. Sisa ujung batang (mm, 1 desimal)</span> <input name="s" inputmode="decimal" autocomplete="off" required></label>
        <label><span>3. Batang yang perlu disiapkan</span> <input name="b" inputmode="numeric" autocomplete="off" required></label>
        <button class="btn primary">Cek rencana</button>
      </form>
      <p class="lab-fb" aria-live="polite"></p>
      <details class="lab-hint"><summary>💡 Clue</summary><p>Potongan pertama (trim) membuang ${P.trim} mm + 1 kerf. Setiap bakalan butuh <b>panjang bakalan + 1 kerf</b>. Jumlah = (L − trim − kerf) / (bakalan + kerf), bulatkan ke bawah. Batang = order / jumlah per batang, bulatkan ke atas.</p></details>`;
    const form = $('form', body);
    form.onsubmit = (e) => {
      e.preventDefault();
      const n = num(form.n.value), s = num(form.s.value), b = num(form.b.value);
      const r1 = n === P.n, r2 = Math.abs(s - P.sisa) <= 0.11, r3 = b === P.bars;
      const right = r1 && r2 && r3;
      round++;
      if (right) ok++;
      const notes = [];
      if (!r1) notes.push(`(${P.L} − ${P.trim} − ${f(P.w, 1)}) / (${P.l} + ${f(P.w, 1)}) = ${f((P.L - P.trim - P.w) / (P.l + P.w), 2)} → <b>${P.n} pcs</b>.${n === P.naive && P.naive !== P.n ? ' Kerf belum dihitung, padahal tiap potong makan bahan!' : ''}`);
      if (!r2) notes.push(`Sisa = ${P.L} − ${P.trim} − ${f(P.w, 1)} − ${P.n} × ${f(P.l + P.w, 1)} = <b>${f(P.sisa, 1)} mm</b>.`);
      if (!r3) notes.push(`${P.Qty} / ${P.n} = ${f(P.Qty / P.n, 2)} → <b>${P.bars} batang</b> (selalu bulatkan ke atas).`);
      $('.lab-fig', body).innerHTML = barSvg(P, true);
      $('.lab-fb', body).innerHTML = `<span class="${right ? 'good-text' : 'bad-text'}"><b>${right ? 'Rencana pas, bahan hemat! 📐' : 'Ada yang belum pas.'}</b></span> ${notes.join(' ')}
        <br><button class="btn small primary" data-go>${ok >= NEED ? 'Selesai' : 'Order berikutnya →'}</button>`;
      $$('input,button', form).forEach((x) => { x.disabled = true; });
      $('[data-go]', body).onclick = () => (ok >= NEED ? end() : q());
    };
  };
  const end = () => {
    onWin();
    body.innerHTML = winBox(`${ok} rencana benar dalam ${round} order. Satu kerf memang cuma ±1,5 mm, tapi 40 potong = 60 mm bahan jadi geram. Itu bisa satu bakalan sendiri!`);
    $('[data-again]', body).onclick = () => { ok = 0; round = 0; q(); };
  };
  q();
}

// ======================================================================
// 4. Baca Geram: atur blade speed, down feed, coolant → lihat geram & potongan.
const FEEDJOBS = [
  { m: 'Baja karbon rendah (mild steel)', D: 50, v: [60, 90], fi: 6, cool: true },
  { m: 'Baja tahan karat (stainless steel)', D: 40, v: [25, 40], fi: 4, cool: true },
  { m: 'Besi tuang (cast iron)', D: 60, v: [30, 50], fi: 6, cool: false },
  { m: 'Aluminium', D: 50, v: [150, 300], fi: 8, cool: true },
];
export function sawModel(J, s) {
  const issues = [];
  if (s.v > J.v[1]) issues.push('fast');
  if (s.v < J.v[0]) issues.push('slow');
  if (s.f > J.fi + 1) issues.push('heavy');
  if (s.f < J.fi - 1) issues.push('light');
  if (J.cool && !s.cool) issues.push('dry');
  if (!J.cool && s.cool) issues.push('wetci');
  const chip = issues.includes('heavy') || issues.includes('fast') || issues.includes('dry') ? 'blue' : issues.includes('light') || issues.includes('slow') ? 'powder' : 'curl';
  return { issues, chip, ok: issues.length === 0 };
}
const SAWMSG = {
  fast: 'Blade speed di atas rentang: gigi kepanasan dan cepat tumpul. Turunkan kecepatan.',
  slow: 'Blade speed di bawah rentang: tiap gigi kebanyakan makan, pemotongan lambat. Naikkan kecepatan.',
  heavy: 'Down feed terlalu berat: geram tebal kebiruan, pita melendut dan <b>potongan miring</b>. Kecilkan feed valve.',
  light: 'Down feed terlalu ringan: geram jadi serbuk, gigi cuma menggesek (rubbing) dan cepat tumpul. Stainless malah jadi keras (work hardening). Besarkan feed.',
  dry: 'Tanpa coolant, gigi dan bahan kepanasan. Nyalakan coolant.',
  wetci: 'Besi tuang biasanya dipotong <b>kering</b>: grafitnya sudah jadi pelumas, coolant malah bikin serbuk jadi lumpur. Matikan coolant.',
};
function chipSvg(chip, slant) {
  const col = chip === 'blue' ? 'chip-blue' : chip === 'powder' ? 'chip-pow' : 'chip-ok';
  const chips = chip === 'powder'
    ? Array.from({ length: 40 }, (_, k) => `<circle cx="${150 + (k * 37) % 110}" cy="${150 + (k * 13) % 40}" r="1.6" class="${col}"/>`).join('')
    : Array.from({ length: 7 }, (_, k) => { const x = 160 + (k % 4) * 26, y = 150 + Math.floor(k / 4) * 24; return `<path d="M${x} ${y} c 8 -10, 18 0, 10 8 s -14 4, -10 -4" class="${col}"/>`; }).join('');
  return `<svg viewBox="0 0 280 200" class="lab-svg" role="img" aria-label="Penampang potongan dan geram">
    <text x="10" y="16" class="lbl">penampang potongan</text>
    <rect x="20" y="30" width="110" height="110" rx="55" class="keep"/>
    <line x1="${75 - slant}" y1="26" x2="${75 + slant}" y2="144" class="cutline"/>
    <text x="150" y="128" class="lbl">geram</text>
    ${chips}
  </svg>`;
}
function stageFeed(body, onWin) {
  const NEED = 2;
  let ok, order;
  const start = () => { ok = 0; order = shuffle(FEEDJOBS); job(); };
  const job = () => {
    const J = order[ok];
    const s = { v: 120, f: 9, cool: false };
    let cuts = 0;
    body.innerHTML = `
      <div class="lab-meta"><span>Job ${ok + 1}/${NEED}</span><span>Pita bi-metal 4/6 TPI</span></div>
      <div class="lab-split">
        <div>
          <p class="eyebrow">🎚️ Panel mesin gergaji pita</p>
          <p class="lab-q">Potong <b>${J.m}</b> Ø${J.D} mm. Setting sisa operator sebelumnya masih terpasang. Atur, potong, lalu <b>baca geramnya</b> sampai hasilnya ideal.</p>
          <div class="lab-ctrl">
            <label>Blade speed <b data-o="v"></b><input type="range" data-k="v" min="0" max="${SPEEDS.length - 1}" step="1" value="${SPEEDS.indexOf(s.v)}"></label>
            <label>Feed valve (down feed) <b data-o="f"></b><input type="range" data-k="f" min="1" max="10" step="1" value="${s.f}"></label>
            <label class="lab-check"><input type="checkbox" data-k="cool"> Coolant ON</label>
            <button class="btn primary" data-cut>🪚 Potong 1 bakalan</button>
          </div>
          <p class="lab-fb" aria-live="polite"></p>
          <details class="lab-hint"><summary>💡 Clue</summary><p>Baca geramnya: <b>keriting perak/keemasan</b> = ideal. <b>Tebal kebiruan</b> = terlalu berat atau terlalu cepat. <b>Serbuk halus</b> = terlalu ringan. Ubah satu setting dulu, potong, lihat hasilnya. Rentang blade speed ada di kalkulator di atas.</p></details>
        </div>
        <div class="lab-fig"><div data-fig><p class="muted">Belum ada potongan.</p></div>
          <div class="lab-read"><div><small>Potongan</small><b data-r="n">0</b></div><div><small>Geram</small><b data-r="c">–</b></div><div><small>Potongan</small><b data-r="s">–</b></div><div><small>Status</small><b data-r="st">–</b></div></div>
        </div>
      </div>`;
    const out = () => {
      $('[data-o="v"]', body).textContent = `${s.v} m/min`;
      $('[data-o="f"]', body).textContent = `${s.f} / 10`;
    };
    $$('[data-k]', body).forEach((el) => {
      el.oninput = () => {
        if (el.dataset.k === 'v') s.v = SPEEDS[+el.value];
        else if (el.dataset.k === 'f') s.f = +el.value;
        else s.cool = el.checked;
        out();
      };
    });
    $('[data-cut]', body).onclick = () => {
      const m = sawModel(J, s);
      cuts++;
      const slant = m.issues.includes('heavy') ? 14 : 0;
      $('[data-fig]', body).innerHTML = chipSvg(m.chip, slant);
      $('[data-r="n"]', body).textContent = cuts;
      $('[data-r="c"]', body).textContent = { blue: 'biru tebal', powder: 'serbuk', curl: 'keriting' }[m.chip];
      $('[data-r="s"]', body).textContent = slant ? 'miring' : 'lurus';
      $('[data-r="st"]', body).innerHTML = m.ok ? '<span class="good-text">OK</span>' : '<span class="bad-text">NG</span>';
      const fb = $('.lab-fb', body);
      if (m.ok) {
        ok++;
        $$('[data-k],[data-cut]', body).forEach((x) => { x.disabled = true; });
        fb.innerHTML = `<span class="good-text"><b>✅ Geram keriting dan potongan lurus dalam ${cuts} potong!</b></span> Setting ini yang bikin pita awet.
          <br><button class="btn small primary" data-go>${ok >= NEED ? 'Selesai' : 'Job berikutnya →'}</button>`;
        $('[data-go]', body).onclick = () => (ok >= NEED ? end() : job());
      } else {
        fb.innerHTML = `<span class="bad-text"><b>Belum ideal.</b></span> ${m.issues.map((k) => SAWMSG[k]).join(' ')}`;
      }
    };
    out();
  };
  const end = () => {
    onWin();
    body.innerHTML = winBox('Dua job beres. Operator gergaji yang jago nggak lihat angka dulu, tapi <b>lihat geramnya</b>. Geram itu "laporan" dari setiap gigi pita.');
    $('[data-again]', body).onclick = start;
  };
  start();
}
