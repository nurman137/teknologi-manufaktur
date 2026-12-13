// Lab Drill "Hole Master": urutan proses lubang, tap drill + putaran mesin,
// bor lubang dalam dengan peck drilling + coolant, dan QC lubang H7.
import { $, $$, shuffle, pick, f, num, winBox, initLab } from './lab-core.js';

export function initDrillLab(root) {
  initLab(root, {
    page: 'mesin-drill',
    title: '🕳️ Lab Drill: Hole Master',
    intro: 'Lubang itu kelihatannya gampang, padahal banyak yang bisa salah. Tuntaskan 4 tantangan untuk badge <b>🕳️ Hole Master</b>.',
    badge: 'holemaster',
    stages: [
      { id: 'urutan', ico: '🧩', name: 'Urutan Proses', xp: 40, sub: 'Center drill, bor, reamer, tap…', run: stageUrutan },
      { id: 'tap', ico: '🔩', name: 'Tap Drill & rpm', xp: 50, sub: 'Ø bor untuk ulir + putaran mesin', run: stageTap },
      { id: 'peck', ico: '⛏️', name: 'Bor Lubang Dalam', xp: 60, sub: 'Peck drilling & coolant', run: stagePeck },
      { id: 'qc', ico: '📏', name: 'QC Lubang H7', xp: 50, sub: 'Allowance reamer & toleransi', run: stageQc },
    ],
  });
}

// ======================================================================
// 1. Urutan Proses: klik langkah sesuai urutan
const JOBS = [
  { t: 'Lubang ulir <b>M10 × 1,5 tembus</b> di pelat baja.', seq: ['Center drill', 'Bor Ø8,5', 'Tap M10'], extra: ['Bor Ø10', 'Reamer Ø10'],
    why: 'Untuk ulir, bor dulu Ø tap drill = 10 − 1,5 = 8,5, baru di-tap. Kalau dibor Ø10, ulirnya nggak punya daging.' },
  { t: 'Lubang <b>Ø10 H7</b> untuk dowel pin.', seq: ['Center drill', 'Bor Ø9,8', 'Reamer Ø10 H7'], extra: ['Bor Ø10', 'Tap M10'],
    why: 'Toleransi H7 nggak bisa dicapai mata bor. Bor kurang 0,2 mm, lalu reamer yang membawa ke ukuran dan menghaluskan.' },
  { t: 'Lubang <b>Ø20 tembus</b> di baja tebal.', seq: ['Center drill', 'Bor pilot Ø8', 'Bor Ø20'], extra: ['Reamer Ø20', 'Countersink 90°'],
    why: 'Chisel edge mata bor besar nggak motong dengan baik. Pilot hole kira-kira selebar chisel edge bikin bor Ø20 ringan dan lurus.' },
  { t: 'Lubang untuk <b>baut L (socket head) M8</b> yang kepalanya benam.', seq: ['Center drill', 'Bor Ø9', 'Counterbore Ø14'], extra: ['Countersink 90°', 'Tap M8'],
    why: 'Baut lewat lubang Ø9 (clearance), kepala silindris benam di counterbore Ø14.' },
  { t: 'Lubang untuk <b>sekrup kepala rata (flat head) M6</b>.', seq: ['Center drill', 'Bor Ø6,6', 'Countersink 90°'], extra: ['Counterbore Ø11', 'Tap M6'],
    why: 'Kepala sekrup rata berbentuk kerucut, jadi dudukannya countersink 90°.' },
  { t: 'Lubang ulir <b>M6 × 1 tidak tembus</b> (blind) sedalam 15 mm.', seq: ['Center drill', 'Bor Ø5', 'Tap M6'], extra: ['Bor Ø6', 'Reamer Ø6'],
    why: 'Tap drill M6 = 6 − 1 = Ø5. Untuk blind hole, bor sedikit lebih dalam dari panjang ulir supaya tap nggak mentok.' },
];
function stageUrutan(body, onWin) {
  const N = 4, NEED = 3;
  let qs, i, ok;
  const start = () => { qs = shuffle(JOBS).slice(0, N); i = 0; ok = 0; q(); };
  const q = () => {
    if (i >= N) return end();
    const j = qs[i];
    const opts = shuffle([...j.seq, ...j.extra]);
    let picked = [];
    body.innerHTML = `
      <div class="lab-meta"><span>Job ${i + 1}/${N}</span><span>Benar: <b>${ok}</b> · target ${NEED}</span></div>
      <p class="eyebrow">🧩 Susun urutan kerja</p>
      <p class="lab-q">${j.t} Klik langkahnya <b>sesuai urutan</b> (3 langkah, ada pilihan jebakan).</p>
      <div class="lab-opts seq-opts">${opts.map((o) => `<button class="btn" data-o="${o}">${o}</button>`).join('')}</div>
      <ol class="seq-list" aria-live="polite"></ol>
      <div class="row"><button class="btn small" data-undo>↩ Hapus terakhir</button> <button class="btn small primary" data-check disabled>Cek urutan</button></div>
      <p class="lab-fb" aria-live="polite"></p>`;
    const render = () => {
      $('.seq-list', body).innerHTML = picked.map((p) => `<li>${p}</li>`).join('') || '<li class="muted">belum ada langkah</li>';
      $$('[data-o]', body).forEach((b) => { b.disabled = picked.includes(b.dataset.o) || picked.length >= 3 || !!body.dataset.lock; });
      $('[data-check]', body).disabled = picked.length < 3 || !!body.dataset.lock;
      $('[data-undo]', body).disabled = !picked.length || !!body.dataset.lock;
    };
    body.onclick = (e) => {
      if (body.dataset.lock) return;
      const o = e.target.closest('[data-o]');
      if (o) { picked.push(o.dataset.o); render(); return; }
      if (e.target.closest('[data-undo]')) { picked.pop(); render(); return; }
      if (e.target.closest('[data-check]')) {
        body.dataset.lock = 1;
        const right = picked.every((p, k) => p === j.seq[k]);
        if (right) ok++;
        render();
        $('.lab-fb', body).innerHTML = `<span class="${right ? 'good-text' : 'bad-text'}"><b>${right ? 'Urutannya pas!' : `Urutan yang benar: ${j.seq.join(' → ')}.`}</b></span> ${j.why}
          <br><button class="btn small primary" data-go>${i + 1 < N ? 'Job berikutnya →' : 'Lihat hasil'}</button>`;
        $('[data-go]', body).onclick = () => { delete body.dataset.lock; i++; q(); };
      }
    };
    render();
  };
  const end = () => {
    body.onclick = null;
    const pass = ok >= NEED;
    if (pass) onWin();
    body.innerHTML = pass ? winBox(`${ok}/${N} benar. Hampir semua lubang presisi dimulai dari <b>center drill</b>, supaya mata bor nggak "jalan" saat mulai makan.`)
      : `<div class="lab-win"><p class="lw-big">🧩</p><p>${ok}/${N} benar. Butuh minimal ${NEED}. Baca lagi <a href="#operasi">Jenis Pekerjaan pada Mesin Drill</a>, lalu coba lagi.</p><button class="btn primary" data-again>Coba lagi</button></div>`;
    $('[data-again]', body).onclick = start;
  };
  start();
}

// ======================================================================
// 2. Tap Drill & rpm: D_bor = nominal − pitch; n = 1000·Vc/(π·D) → rpm mesin terdekat lebih rendah
const THREADS = [[4, 0.7], [5, 0.8], [6, 1], [8, 1.25], [10, 1.5], [12, 1.75], [16, 2], [20, 2.5]];
const RPM = [130, 220, 350, 560, 900, 1400, 2200, 3500];
const MATS = [
  { m: 'baja karbon rendah', vc: 25 },
  { m: 'besi tuang', vc: 18 },
  { m: 'kuningan', vc: 40 },
  { m: 'aluminium', vc: 60 },
  { m: 'stainless steel', vc: 12 },
];
const fp = (x) => String(+x.toFixed(2)).replace('.', ',');
function stageTap(body, onWin) {
  const NEED = 3;
  let ok = 0, round = 0;
  const q = () => {
    let P;
    for (;;) {
      const [M, p] = pick(THREADS), mat = pick(MATS);
      const d = M - p, n = 1000 * mat.vc / (Math.PI * d);
      if (n < RPM[0] || n > RPM[RPM.length - 1]) continue;
      const nm = [...RPM].reverse().find((r) => r <= n);
      if (n / nm < 1.04) continue;
      P = { M, p, d, n, nm, ...mat };
      break;
    }
    body.innerHTML = `
      <div class="lab-meta"><span>Soal ${round + 1}</span><span>Benar: <b>${ok}</b>/${NEED}</span></div>
      <p class="eyebrow">🔩 Siapkan lubang ulir</p>
      <p class="lab-q">Gambar kerja minta ulir <b>M${P.M} × ${fp(P.p)}</b> di ${P.m}. Mata bor HSS, <b>V<sub>c</sub> = ${P.vc} m/min</b>.</p>
      <form class="lab-form stack">
        <label><span>1. Diameter tap drill (mm)</span> <input name="d" inputmode="decimal" autocomplete="off" required placeholder="mm"></label>
        <label><span>2. Putaran hitungan n (rpm)</span> <input name="n" inputmode="decimal" autocomplete="off" required placeholder="rpm"></label>
        <fieldset class="rpm-plate"><legend>3. Posisi sabuk / tuas putaran mesin</legend>
          <div class="rpm-grid">${RPM.map((r) => `<label><input type="radio" name="nm" value="${r}" required> ${r}</label>`).join('')}</div>
        </fieldset>
        <button class="btn primary">Cek</button>
      </form>
      <p class="lab-fb" aria-live="polite"></p>
      <details class="lab-hint"><summary>💡 Clue</summary><p>Tap drill (ulir metrik kasar) = diameter nominal − pitch. Lalu n = 1000 × V<sub>c</sub> / (π × D) pakai D = <b>tap drill</b>, dan pilih putaran mesin terdekat yang <b>lebih rendah</b>.</p></details>`;
    const form = $('form', body);
    form.onsubmit = (e) => {
      e.preventDefault();
      const d = num(form.d.value), n = num(form.n.value), nm = +form.nm.value;
      const r1 = Math.abs(d - P.d) < 0.001, r2 = Math.abs(n - P.n) / P.n < 0.015, r3 = nm === P.nm;
      const right = r1 && r2 && r3;
      round++;
      if (right) ok++;
      const notes = [];
      if (!r1) notes.push(`Tap drill = ${P.M} − ${fp(P.p)} = <b>Ø${fp(P.d)}</b>.${Math.abs(d - P.M) < 0.001 ? ' Kalau dibor selebar nominal, ulirnya nggak punya daging.' : ''}`);
      if (!r2) notes.push(`n = 1000 × ${P.vc} / (π × ${fp(P.d)}) = <b>${f(P.n, 0)} rpm</b>.${Math.abs(n - 1000 * P.vc / (Math.PI * P.M)) / P.n < 0.015 ? ' Pakai Ø tap drill, bukan Ø nominal ulir.' : ''}`);
      if (!r3) notes.push(`Putaran mesin yang pas: <b>${P.nm} rpm</b>.`);
      $('.lab-fb', body).innerHTML = `<span class="${right ? 'good-text' : 'bad-text'}"><b>${right ? 'Siap ngebor! 🔩' : 'Ada yang belum pas.'}</b></span> ${notes.join(' ')}
        <br><button class="btn small primary" data-go>${ok >= NEED ? 'Selesai' : 'Soal berikutnya →'}</button>`;
      $$('input,button', form).forEach((x) => { x.disabled = true; });
      $('[data-go]', body).onclick = () => (ok >= NEED ? end() : q());
    };
  };
  const end = () => {
    onWin();
    body.innerHTML = winBox(`${ok} setting benar dalam ${round} soal. Saat tapping, putaran diturunkan jauh lebih rendah lagi (atau tap tangan) dan pakai cairan tapping.`);
    $('[data-again]', body).onclick = () => { ok = 0; round = 0; q(); };
  };
  q();
}

// ======================================================================
// 3. Bor Lubang Dalam. Geram menumpuk di flute ±1 % torsi per mm untuk tiap (100 / 1,5D);
// tanpa peck, flute penuh di kedalaman ±1,5D dan mata bor patah. Panas naik tiap mm,
// coolant + peck mendinginkan.
export function peckStep(s, mm, D) {
  const chips = s.chips + mm * 100 / (1.5 * D);
  const heat = s.heat + mm * (s.cool ? 2 : 6);
  return { ...s, depth: s.depth + mm, chips, heat };
}
export function peckLift(s) {
  return { ...s, chips: 0, heat: Math.max(0, s.heat - (s.cool ? 30 : 15)) };
}
function drillSvg(s, D, target) {
  const k = 3.2, top = 50, cx = 140, hw = Math.max(9, D * 2.2);
  const dep = s.depth * k, tip = s.lifted ? top - 14 : top + dep;
  const chipsH = Math.min(1, s.chips / 100);
  return `<svg viewBox="0 0 280 230" class="lab-svg" role="img" aria-label="Penampang benda kerja dan mata bor">
    <rect x="20" y="${top}" width="240" height="170" class="keep"/>
    <rect x="${cx - hw / 2}" y="${top}" width="${hw}" height="${dep}" class="hole-c"/>
    <line x1="30" y1="${top + target * k}" x2="250" y2="${top + target * k}" class="tol"/>
    <text x="250" y="${top + target * k - 4}" class="lbl g" text-anchor="end">kedalaman ${target} mm</text>
    <g transform="translate(0 ${tip - top - dep})">
      <rect x="${cx - hw / 2 + 1}" y="${top + dep - 150}" width="${hw - 2}" height="150" class="bit"/>
      <path d="M${cx - hw / 2 + 1} ${top + dep} L${cx} ${top + dep + hw * 0.3} L${cx + hw / 2 - 1} ${top + dep} Z" class="bit"/>
      ${Array.from({ length: 6 }, (_, n) => `<line x1="${cx - hw / 2 + 1}" y1="${top + dep - n * 24 - 4}" x2="${cx + hw / 2 - 1}" y2="${top + dep - n * 24 - 16}" class="fl"/>`).join('')}
      ${s.lifted ? '' : `<rect x="${cx - hw / 2 + 1}" y="${top + dep - Math.min(dep, 60) * chipsH}" width="${hw - 2}" height="${Math.min(dep, 60) * chipsH}" class="chips"/>`}
    </g>
    ${s.cool ? `<path d="M${cx + 40} 8 q -14 18 -30 ${top - 14}" class="coolant"/>` : ''}
  </svg>`;
}
function stagePeck(body, onWin) {
  const NEED = 2;
  let ok = 0;
  const hole = () => {
    const D = pick([5, 6, 8]), target = pick([24, 27, 30, 33, 36]);
    let s = { depth: 0, chips: 0, heat: 0, cool: false, lifted: true };
    body.innerHTML = `
      <div class="lab-meta"><span>Lubang ${ok + 1}/${NEED}</span><span>Mata bor HSS Ø${D} · blind hole ${target} mm</span></div>
      <div class="lab-split">
        <div>
          <p class="eyebrow">⛏️ Bor lubang dalam (${f(target / D, 1)} × D)</p>
          <p class="lab-q">Bor lubang tidak tembus <b>Ø${D} sedalam ${target} mm</b>. Turunkan feed handle sedikit demi sedikit. Jaga torsi dan panas tetap di bawah 100 %, dan jangan kebablasan.</p>
          <div class="lab-read">
            <div><small>Kedalaman</small><b data-r="d"></b></div>
            <div><small>Torsi (geram)</small><b data-r="c"></b></div>
            <div><small>Panas</small><b data-r="h"></b></div>
            <div><small>Coolant</small><b data-r="k"></b></div>
          </div>
          <div class="jog drill-ctrl" role="group" aria-label="Feed handle">
            <button class="btn small" data-f="1">⬇ 1 mm</button>
            <button class="btn small" data-f="3">⬇ 3 mm</button>
            <button class="btn small" data-lift>⬆ Angkat (peck)</button>
            <button class="btn small" data-cool>💧 Coolant</button>
          </div>
          <p class="ef-status" aria-live="polite"></p>
          <details class="lab-hint"><summary>💡 Clue</summary><p>Aturan praktis: <b>angkat mata bor tiap kedalaman ±1 × D</b> untuk membuang geram (peck drilling). Tanpa itu, geram memadat di flute dan mata bor kecil bisa patah. Nyalakan coolant supaya panas nggak numpuk.</p></details>
        </div>
        <div class="lab-fig"><div data-fig></div></div>
      </div>`;
    const st = $('.ef-status', body);
    const pct = (v) => `${Math.round(Math.min(v, 120))} %`;
    const draw = () => {
      $('[data-r="d"]', body).textContent = `${s.depth} mm`;
      const c = $('[data-r="c"]', body), h = $('[data-r="h"]', body);
      c.textContent = pct(s.chips); c.className = s.chips >= 70 ? 'bad-text' : '';
      h.textContent = pct(s.heat); h.className = s.heat >= 70 ? 'bad-text' : '';
      $('[data-r="k"]', body).textContent = s.cool ? 'ON' : 'OFF';
      $('[data-cool]', body).setAttribute('aria-pressed', s.cool);
      $('[data-fig]', body).innerHTML = drillSvg(s, D, target);
    };
    const lock = () => $$('[data-f],[data-lift],[data-cool]', body).forEach((x) => { x.disabled = true; });
    const fail = (msg) => {
      lock(); st.className = 'ef-status over'; st.innerHTML = msg;
      st.insertAdjacentHTML('afterend', '<p class="lab-fb"><button class="btn small primary" data-retry>Ambil benda kerja baru</button></p>');
      $('[data-retry]', body).onclick = hole;
    };
    $$('[data-f]', body).forEach((b) => {
      b.onclick = () => {
        const mm = +b.dataset.f;
        s = { ...peckStep(s, mm, D), lifted: false };
        draw();
        if (s.depth > target) return fail(`💀 Kebablasan! Kedalaman ${s.depth} mm, lebih dari ${target} mm. Lain kali pasang <b>depth stop</b> dan pakai langkah kecil saat dekat.`);
        if (s.chips > 100) return fail(`💥 <b>Mata bor patah!</b> Geram memadat di flute pada kedalaman ${s.depth} mm. Angkat mata bor tiap ±${D} mm (1 × D).`);
        if (s.heat > 100) return fail('🔥 <b>Mata bor kepanasan</b> sampai ujungnya biru dan tumpul. Nyalakan coolant dan rajin peck supaya dingin.');
        if (s.depth === target) {
          lock(); ok++;
          st.className = 'ef-status kick'; st.innerHTML = `✅ Kedalaman ${target} mm tercapai tanpa drama. Mata bor aman.`;
          st.insertAdjacentHTML('afterend', `<p class="lab-fb"><button class="btn small primary" data-go>${ok >= NEED ? 'Selesai' : 'Lubang berikutnya →'}</button></p>`);
          $('[data-go]', body).onclick = () => (ok >= NEED ? end() : hole());
          return;
        }
        st.className = `ef-status ${s.chips >= 70 || s.heat >= 70 ? 'near' : ''}`;
        st.textContent = s.chips >= 70 ? '⚠️ Mata bor mulai berat dan berdecit. Geram numpuk!' : s.heat >= 70 ? '⚠️ Asap tipis keluar, mata bor panas!' : `Geram keluar spiral. Sisa ${target - s.depth} mm.`;
      };
    });
    $('[data-lift]', body).onclick = () => {
      s = { ...peckLift(s), lifted: true };
      st.className = 'ef-status'; st.textContent = `⬆ Mata bor diangkat, geram terbuang${s.cool ? ', coolant masuk ke lubang' : ''}.`;
      draw();
    };
    $('[data-cool]', body).onclick = () => { s = { ...s, cool: !s.cool }; draw(); };
    st.textContent = 'Mata bor di atas benda kerja, center drill sudah dibuat.';
    draw();
  };
  const end = () => {
    onWin();
    body.innerHTML = winBox('Dua lubang dalam beres. Prinsip peck drilling ini sama persis dengan siklus <b>G83</b> di CNC: turun sedikit, angkat, turun lagi.');
    $('[data-again]', body).onclick = () => { ok = 0; hole(); };
  };
  hole();
}

// ======================================================================
// 4. QC Lubang H7: Ø bor sebelum reamer + cek 5 lubang hasil ukur bore gauge
const H7 = [[6, 12], [8, 15], [10, 15], [12, 18], [16, 18], [20, 21]]; // nominal, batas atas (µm)
const allowance = (d) => (d <= 10 ? 0.2 : 0.3);
function stageQc(body, onWin) {
  const NEED = 2;
  let ok = 0, round = 0;
  const q = () => {
    const [D, up] = pick(H7);
    const holes = shuffle([
      Math.floor(Math.random() * (up - 2)) + 1, // OK
      Math.floor(Math.random() * (up - 2)) + 1, // OK
      up + 2 + Math.floor(Math.random() * 10), // kebesaran
      -(2 + Math.floor(Math.random() * 6)), // kekecilan
      pick([0, up, Math.floor(up / 2)]), // tepat di batas / tengah → OK
    ]);
    const verdict = (u) => (u < 0 ? 'small' : u > up ? 'big' : 'ok');
    body.innerHTML = `
      <div class="lab-meta"><span>Batch ${round + 1}</span><span>Batch lolos: <b>${ok}</b>/${NEED}</span></div>
      <div class="lab-split">
        <div>
          <p class="eyebrow">📏 QC lubang pin</p>
          <p class="lab-q">Lubang <b>Ø${D} H7</b> = Ø${D},000 sampai Ø${f(D + up / 1000, 3)} (+0 / +0,0${String(up).padStart(2, '0')}). Lubang di-ream.</p>
          <form class="lab-form stack">
            <label><span>1. Ø mata bor sebelum reamer (mm)</span> <input name="b" inputmode="decimal" autocomplete="off" required placeholder="mm"></label>
            <table class="compare qc-table"><thead><tr><th>Lubang</th><th>Bore gauge</th><th>Keputusan</th></tr></thead><tbody>
              ${holes.map((u, k) => `<tr><td>#${k + 1}</td><td><b>${f(D + u / 1000, 3)}</b></td><td><select name="h${k}" required><option value="">pilih…</option><option value="ok">✅ OK</option><option value="big">⬆ Kebesaran</option><option value="small">⬇ Kekecilan</option></select></td></tr>`).join('')}
            </tbody></table>
            <button class="btn primary">Cek batch</button>
          </form>
          <p class="lab-fb" aria-live="polite"></p>
          <details class="lab-hint"><summary>💡 Clue</summary><p>Allowance reamer: ±0,2 mm untuk lubang sampai Ø10, ±0,3 mm untuk Ø11–20. H7 untuk lubang: batas bawah = nominal (+0), batas atas = nominal + toleransi. Ukuran tepat di batas masih OK.</p></details>
        </div>
        <div class="lab-fig"><div class="table-scroll"><table class="compare"><thead><tr><th>Ø (mm)</th><th>H7 (µm)</th></tr></thead><tbody>
          ${[['>3–6', 12], ['>6–10', 15], ['>10–18', 18], ['>18–30', 21]].map(([r, t]) => `<tr><td>${r}</td><td>+0 / +${t}</td></tr>`).join('')}
        </tbody></table></div><p class="lab-legend">Tabel toleransi lubang H7 (ISO 286)</p></div>
      </div>`;
    const form = $('form', body);
    form.onsubmit = (e) => {
      e.preventDefault();
      const bor = num(form.b.value);
      const want = D - allowance(D);
      const r1 = Math.abs(bor - want) < 0.001;
      const wrong = holes.map((u, k) => (form[`h${k}`].value === verdict(u) ? null : k)).filter((k) => k != null);
      const right = r1 && !wrong.length;
      round++;
      if (right) ok++;
      const name = { ok: 'OK', big: 'kebesaran', small: 'kekecilan' };
      const notes = [];
      if (!r1) notes.push(`Ø bor = ${D} − ${f(allowance(D), 1)} = <b>Ø${f(want, 1)}</b>.`);
      if (wrong.length) notes.push(wrong.map((k) => `#${k + 1} ${f(D + holes[k] / 1000, 3)} → <b>${name[verdict(holes[k])]}</b>`).join(', ') + '.');
      holes.forEach((u, k) => { const sel = form[`h${k}`]; sel.closest('tr').classList.add(wrong.includes(k) ? 'bad-row' : 'good-row'); });
      $('.lab-fb', body).innerHTML = `<span class="${right ? 'good-text' : 'bad-text'}"><b>${right ? 'Batch lolos QC! 📏' : 'Ada yang belum pas.'}</b></span> ${notes.join(' ')}
        <br><button class="btn small primary" data-go>${ok >= NEED ? 'Selesai' : 'Batch berikutnya →'}</button>`;
      $$('input,select,button', form).forEach((x) => { x.disabled = true; });
      $('[data-go]', body).onclick = () => (ok >= NEED ? end() : q());
    };
  };
  const end = () => {
    onWin();
    body.innerHTML = winBox(`${ok} batch benar dalam ${round} percobaan. Lubang kekecilan masih bisa di-ream ulang, tapi lubang kebesaran biasanya scrap. Makanya allowance reamer jangan terlalu kecil atau terlalu besar.`);
    $('[data-again]', body).onclick = () => { ok = 0; round = 0; q(); };
  };
  q();
}
