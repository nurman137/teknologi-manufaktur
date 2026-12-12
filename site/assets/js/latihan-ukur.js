import { gain, badge, getState, best } from './xp.js';

// XP latihan: berulang (+4), badge Sniper Ukur di 10 jawaban benar
function ukurXp() {
  const n = (getState().best.ukurBenar || 0) + 1;
  best('ukurBenar', n);
  gain(4, `🎯 Pembacaan tepat (${n})`);
  if (n >= 10) badge('sniper');
}
// Latihan interaktif membaca jangka sorong (vernier caliper) dan mikrometer luar.
// Gambar skala dibuat dengan SVG; nilai soal diacak; jawaban diperiksa sesuai ketelitian alat.

const NS = 'http://www.w3.org/2000/svg';
const fmt = (n, d) => n.toFixed(d).replace('.', ',');
const parseNum = (s) => parseFloat(String(s).trim().replace(',', '.'));

function el(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (parent) parent.appendChild(e);
  return e;
}

function shell(root, title, svgLabel) {
  root.innerHTML = `
    <div class="practice">
      <div class="practice-head">
        <h3>${title}</h3>
        <div class="practice-opts"></div>
      </div>
      <div class="practice-figure" role="img" aria-label="${svgLabel}"></div>
      <div class="practice-form">
        <label>Hasil pembacaan (mm)
          <input type="text" inputmode="decimal" autocomplete="off" placeholder="mis. 23,46">
        </label>
        <button type="button" class="btn primary" data-act="check">Periksa</button>
        <button type="button" class="btn" data-act="show">Lihat pembahasan</button>
        <button type="button" class="btn" data-act="new">Soal baru</button>
      </div>
      <p class="practice-feedback" aria-live="polite"></p>
      <p class="practice-score muted small"></p>
    </div>`;
  return {
    opts: root.querySelector('.practice-opts'),
    fig: root.querySelector('.practice-figure'),
    input: root.querySelector('input'),
    feedback: root.querySelector('.practice-feedback'),
    score: root.querySelector('.practice-score'),
    root,
  };
}

// ---------------------------------------------------------------------------
// Jangka sorong
// ---------------------------------------------------------------------------
export function initVernierPractice(root) {
  const ui = shell(root, 'Latihan Membaca Jangka Sorong', 'Skala utama dan skala nonius jangka sorong');
  ui.opts.innerHTML = `<label>Ketelitian
      <select><option value="0.05">0,05 mm (20 garis nonius)</option><option value="0.02" selected>0,02 mm (50 garis nonius)</option></select>
    </label>`;
  const sel = ui.opts.querySelector('select');
  let v = 0, res = 0.02, tries = 0, correct = 0, revealed = false, scoredV = null;

  function newProblem() {
    res = parseFloat(sel.value);
    const steps = Math.round(1 / res);
    const mm = 3 + Math.floor(Math.random() * 70);
    v = mm + Math.floor(Math.random() * steps) * res;
    revealed = false;
    ui.input.value = '';
    ui.feedback.textContent = '';
    ui.feedback.className = 'practice-feedback';
    draw();
  }

  function draw(highlight = false) {
    const n = res === 0.02 ? 50 : 20;
    const span = res === 0.02 ? 49 : 39;          // panjang nonius (mm)
    const pitch = span / n;
    const PX = 11;
    const x0mm = Math.max(0, Math.floor(v) - 6);
    const x1mm = Math.ceil(v + span) + 6;
    const W = (x1mm - x0mm) * PX + 40;
    const X = (mm) => 20 + (mm - x0mm) * PX;
    ui.fig.innerHTML = '';
    const svg = el('svg', { viewBox: `0 0 ${W} 150`, width: '100%', class: 'practice-svg' }, ui.fig);
    el('rect', { x: 0, y: 0, width: W, height: 78, class: 'scale-main' }, svg);
    el('rect', { x: X(v) - 14, y: 78, width: span * PX + 40, height: 60, class: 'scale-vernier', rx: 4 }, svg);
    // skala utama: garis menggantung ke garis batas y=78
    for (let mm = x0mm; mm <= x1mm; mm++) {
      const h = mm % 10 === 0 ? 30 : mm % 5 === 0 ? 22 : 14;
      el('line', { x1: X(mm), x2: X(mm), y1: 78 - h, y2: 78, class: 'tick' }, svg);
      if (mm % 10 === 0) el('text', { x: X(mm), y: 78 - h - 6, class: 'lbl' }, svg).textContent = String(mm / 10);
    }
    el('text', { x: 8, y: 16, class: 'lbl small' }, svg).textContent = 'cm';
    // skala nonius
    const kTrue = Math.round((v - Math.floor(v + 1e-9)) / res);
    for (let k = 0; k <= n; k++) {
      const x = X(v + k * pitch);
      const labelEvery = res === 0.02 ? 5 : 2;
      const h = k % labelEvery === 0 ? 22 : 13;
      const hit = highlight && k === kTrue;
      el('line', { x1: x, x2: x, y1: 78, y2: 78 + h, class: hit ? 'tick hit' : 'tick' }, svg);
      if (k % labelEvery === 0) el('text', { x, y: 78 + h + 14, class: 'lbl' }, svg).textContent = String(k / labelEvery);
    }
    if (highlight) {
      el('line', { x1: X(Math.floor(v + 1e-9)), x2: X(Math.floor(v + 1e-9)), y1: 40, y2: 78, class: 'tick hit' }, svg);
    }
    el('text', { x: X(v) + span * PX + 6, y: 132, class: 'lbl small' }, svg).textContent = `${fmt(res, 2)} mm`;
  }

  function explain() {
    const main = Math.floor(v + 1e-9);
    const k = Math.round((v - main) / res);
    return `Skala utama sebelum garis 0 nonius = <strong>${main} mm</strong>. Garis nonius yang segaris dengan skala utama adalah garis ke-<strong>${k}</strong>, sehingga ${k} × ${fmt(res, 2)} = <strong>${fmt(k * res, 2)} mm</strong>. Hasil = ${main} + ${fmt(k * res, 2)} = <strong>${fmt(v, 2)} mm</strong>.`;
  }

  root.addEventListener('click', (e) => {
    const act = e.target.closest('button')?.dataset.act;
    if (!act) return;
    if (act === 'new') newProblem();
    if (act === 'show') { revealed = true; draw(true); ui.feedback.innerHTML = explain(); ui.feedback.className = 'practice-feedback'; }
    if (act === 'check') {
      const a = parseNum(ui.input.value);
      if (Number.isNaN(a)) { ui.feedback.textContent = 'Masukkan angka, misalnya 23,46.'; return; }
      tries++;
      const ok = Math.abs(a - v) < res / 2;
      if (ok && !revealed && scoredV !== v) { scoredV = v; ukurXp(); }
      if (ok && !revealed) correct++;
      ui.feedback.innerHTML = ok ? `<strong>Benar!</strong> ${explain()}` : `<strong>Belum tepat.</strong> Coba lagi, atau klik "Lihat pembahasan".`;
      ui.feedback.className = 'practice-feedback ' + (ok ? 'ok' : 'no');
      if (ok) draw(true);
      ui.score.textContent = `Benar ${correct} dari ${tries} percobaan`;
    }
  });
  ui.input.addEventListener('keydown', (e) => { if (e.key === 'Enter') root.querySelector('[data-act="check"]').click(); });
  sel.addEventListener('change', newProblem);
  newProblem();
}

// ---------------------------------------------------------------------------
// Mikrometer luar 0–25 mm (ketelitian 0,01 mm)
// ---------------------------------------------------------------------------
export function initMicrometerPractice(root) {
  const ui = shell(root, 'Latihan Membaca Mikrometer', 'Skala sleeve dan thimble mikrometer');
  ui.opts.innerHTML = '<span class="muted small">Mikrometer luar 0–25 mm, ketelitian 0,01 mm (1 putaran thimble = 0,5 mm, 50 garis)</span>';
  let v = 0, tries = 0, correct = 0, revealed = false, scoredV = null;

  function newProblem() {
    v = Math.round((1 + Math.random() * 23.5) * 100) / 100;
    revealed = false;
    ui.input.value = '';
    ui.feedback.textContent = '';
    ui.feedback.className = 'practice-feedback';
    draw();
  }

  function draw(highlight = false) {
    const PX = 26, X0 = 30, Y = 80, W = X0 + 25.5 * PX + 120;
    const X = (mm) => X0 + mm * PX;
    ui.fig.innerHTML = '';
    const svg = el('svg', { viewBox: `0 0 ${W} 175`, width: '100%', class: 'practice-svg' }, ui.fig);
    el('rect', { x: X0 - 20, y: Y - 34, width: X(v) - X0 + 20, height: 68, class: 'scale-main', rx: 4 }, svg);    // sleeve
    el('line', { x1: X0 - 20, x2: X(v), y1: Y, y2: Y, class: 'tick' }, svg);                                     // garis acuan
    for (let mm = 0; mm <= 25; mm++) {
      if (X(mm) > X(v) + 0.1) break;
      el('line', { x1: X(mm), x2: X(mm), y1: Y - (mm % 5 === 0 ? 20 : 13), y2: Y, class: 'tick' }, svg);
      if (mm % 5 === 0) el('text', { x: X(mm), y: Y - 24, class: 'lbl' }, svg).textContent = String(mm);
      const half = mm + 0.5;
      if (X(half) <= X(v) + 0.1) el('line', { x1: X(half), x2: X(half), y1: Y, y2: Y + 13, class: 'tick' }, svg);
    }
    // thimble
    const tx = X(v);
    el('rect', { x: tx, y: Y - 50, width: 130, height: 100, class: 'scale-vernier', rx: 6 }, svg);
    const t = Math.round((v * 100) % 50);                  // garis thimble pada garis acuan
    const SP = 9;
    for (let d = -5; d <= 5; d++) {
      const div = ((t + d) % 50 + 50) % 50;
      const y = Y - d * SP;
      const big = div % 5 === 0;
      const hit = highlight && d === 0;
      el('line', { x1: tx, x2: tx + (big ? 22 : 13), y1: y, y2: y, class: hit ? 'tick hit' : 'tick' }, svg);
      if (big) el('text', { x: tx + 34, y: y + 4, class: 'lbl' }, svg).textContent = String(div);
    }
    if (highlight) el('line', { x1: X0 - 20, x2: tx, y1: Y, y2: Y, class: 'tick hit' }, svg);
    el('text', { x: X0 - 18, y: Y + 30, class: 'lbl small start' }, svg).textContent = 'sleeve';
    el('text', { x: tx + 65, y: Y + 66, class: 'lbl small' }, svg).textContent = 'thimble';
  }

  function explain() {
    const sleeve = Math.floor(v * 2 + 1e-9) / 2;
    const t = Math.round((v - sleeve) * 100);
    return `Skala sleeve yang terlihat = <strong>${fmt(sleeve, 1)} mm</strong> (${Math.floor(sleeve)} mm${sleeve % 1 ? ' + garis setengah 0,5 mm' : ''}). Garis thimble yang segaris dengan garis acuan = <strong>${t}</strong>, sehingga ${t} × 0,01 = <strong>${fmt(t / 100, 2)} mm</strong>. Hasil = <strong>${fmt(v, 2)} mm</strong>.`;
  }

  root.addEventListener('click', (e) => {
    const act = e.target.closest('button')?.dataset.act;
    if (!act) return;
    if (act === 'new') newProblem();
    if (act === 'show') { revealed = true; draw(true); ui.feedback.innerHTML = explain(); ui.feedback.className = 'practice-feedback'; }
    if (act === 'check') {
      const a = parseNum(ui.input.value);
      if (Number.isNaN(a)) { ui.feedback.textContent = 'Masukkan angka, misalnya 12,37.'; return; }
      tries++;
      const ok = Math.abs(a - v) < 0.005;
      if (ok && !revealed && scoredV !== v) { scoredV = v; ukurXp(); }
      if (ok && !revealed) correct++;
      ui.feedback.innerHTML = ok ? `<strong>Benar!</strong> ${explain()}` : '<strong>Belum tepat.</strong> Periksa garis setengah milimeter di bawah garis acuan, lalu coba lagi.';
      ui.feedback.className = 'practice-feedback ' + (ok ? 'ok' : 'no');
      if (ok) draw(true);
      ui.score.textContent = `Benar ${correct} dari ${tries} percobaan`;
    }
  });
  ui.input.addEventListener('keydown', (e) => { if (e.key === 'Enter') root.querySelector('[data-act="check"]').click(); });
  newProblem();
}
