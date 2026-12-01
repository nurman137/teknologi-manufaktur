// Logika halaman mesin: daftar komponen, info, kontrol animasi, kuis, kalkulator.
import { MachineViewer } from './viewer.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export async function initMachinePage(data) {
  const { machine, groups, components, operations } = data;
  const stage = $('#stage');
  const tooltip = $('#tooltip');
  let mode = 'explore'; // 'explore' | 'quiz3d'
  let quiz3d = null;

  const viewer = new MachineViewer(stage, {
    componentKeys: Object.keys(components),
    onSelect: (key) => {
      if (mode === 'quiz3d') return;
      selectComponent(key);
    },
    onHover: (key, e) => {
      if (!key || mode === 'quiz3d') { tooltip.hidden = true; return; }
      const r = stage.getBoundingClientRect();
      tooltip.textContent = components[key].name;
      tooltip.style.left = `${e.clientX - r.left + 14}px`;
      tooltip.style.top = `${e.clientY - r.top + 14}px`;
      tooltip.hidden = false;
    },
    onProgress: (f) => { $('#loader-bar').style.width = `${Math.round(f * 100)}%`; },
  });

  // ---------- daftar komponen ----------
  const list = $('#component-list');
  list.innerHTML = groups.map((g) => `
    <div class="comp-group">
      <h4>${esc(g.title)}</h4>
      <ul>${g.keys.map((k) => `<li><button type="button" data-key="${k}">${esc(components[k].name)}</button></li>`).join('')}</ul>
    </div>`).join('');
  list.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-key]');
    if (b) selectComponent(b.dataset.key === viewer.selected ? null : b.dataset.key);
  });

  function selectComponent(key) {
    viewer.select(key);
    $$('#component-list button').forEach((b) => b.classList.toggle('active', b.dataset.key === key));
    const card = $('#info-card');
    if (!key) {
      card.innerHTML = '<p class="muted">Klik salah satu komponen pada model 3D atau pada daftar untuk melihat nama dan fungsinya.</p>';
      return;
    }
    const c = components[key];
    card.innerHTML = `
      <p class="eyebrow">${esc(c.alias)}</p>
      <h3>${esc(c.name)}</h3>
      <p>${esc(c.desc)}</p>
      ${c.tip ? `<p class="tip"><strong>Perhatikan:</strong> ${esc(c.tip)}</p>` : ''}`;
    const btn = list.querySelector(`button[data-key="${key}"]`);
    if (btn && window.matchMedia('(min-width: 900px)').matches) btn.scrollIntoView({ block: 'nearest' });
  }
  selectComponent(null);

  // ---------- tab panel ----------
  $$('.panel-tabs button').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
  function setMode(m) {
    mode = m;
    $$('.panel-tabs button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.mode === m)));
    $('#panel-explore').hidden = m !== 'explore';
    $('#panel-quiz3d').hidden = m !== 'quiz3d';
    tooltip.hidden = true;
    if (m === 'quiz3d') { viewer.select(null, { focus: false }); startQuiz3d(); }
    else { viewer.mark(null, { focus: false }); selectComponent(viewer.selected); }
  }

  // ---------- kontrol animasi ----------
  const caption = $('#caption');
  const progress = $('#op-progress');
  const btnPause = $('#btn-pause');
  let sequenceToken = 0;
  let currentSteps = null;
  let stepPrefix = '';
  let lastStepText = '';

  function setCaption(text) {
    if (text === lastStepText) return;
    lastStepText = text;
    caption.textContent = text;
  }

  function setActive(name) {
    $$('.op-buttons button[data-op]').forEach((b) => b.classList.toggle('active', b.dataset.op === name));
  }

  function setPaused(p) {
    viewer.setPaused(p);
    btnPause.textContent = p ? 'Lanjutkan' : 'Jeda';
    btnPause.setAttribute('aria-pressed', String(p));
  }

  async function runOperation(name, prefix = '') {
    const op = operations[name];
    currentSteps = op.steps;
    stepPrefix = prefix;
    setActive(name);
    if (!viewer.spindleRunning) viewer.startSpindle();
    if (op.focus) viewer.focus(op.focus, { dir: op.view, dist: op.dist });
    const result = await viewer.playOperation(name);
    return result !== 'stopped';
  }

  async function runSequence() {
    const token = ++sequenceToken;
    viewer.resetScene();
    setPaused(false);
    setActive('sequence');
    currentSteps = null;
    setCaption('Langkah 1/3 · Spindle dinyalakan. Benda kerja mulai berputar.');
    viewer.startSpindle();
    viewer.focus('Workpiece', { dir: operations.Facing.view, dist: operations.Facing.dist });
    await wait(1500);
    if (token !== sequenceToken) return;
    if (!(await runOperation('Facing', 'Langkah 2/3 · Facing: '))) return;
    if (token !== sequenceToken) return;
    if (!(await runOperation('Turning', 'Langkah 3/3 · Turning: '))) return;
    if (token !== sequenceToken) return;
    viewer.stopSpindle();
    currentSteps = null;
    setActive('sequence');
    setCaption('Selesai. Spindle dimatikan. Ujung benda kerja sudah rata (facing) dan diameternya berkurang dari Ø60 menjadi Ø50 mm (turning).');
  }

  function wait(ms) {
    return new Promise((res) => {
      let left = ms;
      let last = performance.now();
      const loop = (now) => {
        if (!viewer.paused) left -= (now - last) * viewer.speed;
        last = now;
        if (left <= 0) res(); else requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    });
  }

  $('.op-buttons').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-op]');
    if (!b) return;
    const op = b.dataset.op;
    sequenceToken++;
    setPaused(false);
    if (op === 'sequence') { runSequence(); return; }
    if (op === 'Spindle_Rotation') {
      viewer.stopOperation({ keepState: true });
      currentSteps = null;
      if (viewer.spindleRunning) {
        viewer.stopSpindle();
        setActive(null);
        setCaption('Spindle dihentikan.');
      } else {
        viewer.startSpindle();
        setActive(op);
        setCaption(operations[op].steps[0].text);
      }
      return;
    }
    runOperation(op).then((done) => {
      if (done && viewer.opName === op) setCaption(`${operations[op].label} selesai. Tekan tombol lain untuk melanjutkan atau "Reset" untuk mengulang.`);
    });
  });

  btnPause.addEventListener('click', () => setPaused(!viewer.paused));
  $('#btn-reset').addEventListener('click', () => {
    sequenceToken++;
    viewer.resetScene();
    setPaused(false);
    setActive(null);
    currentSteps = null;
    setCaption('Pilih animasi untuk melihat cara kerja mesin.');
    progress.style.width = '0%';
  });
  $('#speed').addEventListener('input', (e) => {
    const v = parseFloat(e.target.value);
    viewer.setSpeed(v);
    $('#speed-val').textContent = `${v.toFixed(2).replace(/\.?0+$/, '')}×`;
  });
  $('#btn-home').addEventListener('click', () => viewer.resetCamera());
  $('#btn-rotate').addEventListener('click', (e) => {
    const on = e.currentTarget.getAttribute('aria-pressed') !== 'true';
    e.currentTarget.setAttribute('aria-pressed', String(on));
    viewer.setAutoRotate(on);
  });
  $('#btn-full').addEventListener('click', () => {
    const wrap = $('#viewer-wrap');
    if (document.fullscreenElement) document.exitFullscreen();
    else if (wrap.requestFullscreen) wrap.requestFullscreen();
  });

  // update caption & progress tiap frame
  (function loop() {
    if (viewer.opAction && currentSteps) {
      const t = viewer.opTime;
      let s = currentSteps[0];
      for (const st of currentSteps) if (t >= st.t) s = st;
      setCaption(stepPrefix + s.text);
      progress.style.width = `${Math.min(100, (t / viewer.opDuration) * 100)}%`;
    } else if (!viewer.opAction) {
      progress.style.width = '0%';
    }
    requestAnimationFrame(loop);
  })();

  // ---------- kuis 3D: tebak komponen ----------
  const QUIZ3D_ROUNDS = 10;
  function startQuiz3d() {
    quiz3d = { round: 0, score: 0, order: shuffle(Object.keys(components)).slice(0, QUIZ3D_ROUNDS) };
    nextQuiz3d();
  }
  function nextQuiz3d() {
    const box = $('#quiz3d');
    if (quiz3d.round >= quiz3d.order.length) {
      viewer.mark(null, { focus: false });
      viewer.resetCamera();
      box.innerHTML = `
        <p class="eyebrow">Hasil</p>
        <h3>Skor: ${quiz3d.score} / ${quiz3d.order.length}</h3>
        <p>${quiz3d.score >= 8 ? 'Bagus! Anda sudah mengenal komponen mesin bubut dengan baik.' : 'Pelajari kembali daftar komponen pada tab "Komponen", lalu coba lagi.'}</p>
        <button type="button" class="btn primary" id="quiz3d-again">Ulangi</button>`;
      $('#quiz3d-again').addEventListener('click', startQuiz3d);
      return;
    }
    const key = quiz3d.order[quiz3d.round];
    const opts = shuffle([key, ...shuffle(Object.keys(components).filter((k) => k !== key)).slice(0, 3)]);
    viewer.mark(key);
    box.innerHTML = `
      <p class="eyebrow">Soal ${quiz3d.round + 1} dari ${quiz3d.order.length} · Skor ${quiz3d.score}</p>
      <h3>Komponen yang berwarna <span class="swatch"></span> oranye adalah…</h3>
      <div class="options">${opts.map((k) => `<button type="button" class="option" data-key="${k}">${esc(components[k].name)}</button>`).join('')}</div>
      <div class="feedback" aria-live="polite"></div>`;
    box.querySelector('.options').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-key]');
      if (!b || box.dataset.answered === '1') return;
      box.dataset.answered = '1';
      const ok = b.dataset.key === key;
      if (ok) quiz3d.score++;
      $$('.option', box).forEach((o) => {
        o.disabled = true;
        if (o.dataset.key === key) o.classList.add('correct');
        else if (o === b) o.classList.add('wrong');
      });
      $('.feedback', box).innerHTML = `
        <p><strong>${ok ? 'Benar!' : 'Kurang tepat.'}</strong> ${esc(components[key].name)} (${esc(components[key].alias)}). ${esc(components[key].desc.split('. ')[0])}.</p>
        <button type="button" class="btn primary">${quiz3d.round + 1 < quiz3d.order.length ? 'Soal berikutnya' : 'Lihat hasil'}</button>`;
      $('.feedback .btn', box).addEventListener('click', () => { box.dataset.answered = ''; quiz3d.round++; nextQuiz3d(); });
    });
  }

  // ---------- load ----------
  try {
    await viewer.load(machine.model);
    $('#loader').hidden = true;
  } catch (err) {
    console.error(err);
    $('#loader').innerHTML = '<p>Model 3D gagal dimuat. Pastikan halaman dibuka melalui web server (bukan langsung dari file), lalu muat ulang.</p>';
  }
  return viewer;
}

// ---------- kalkulator ----------
export function initCalculator(cuttingSpeeds) {
  const mat = $('#calc-material');
  const tool = $('#calc-tool');
  mat.innerHTML = cuttingSpeeds.map((c, i) => `<option value="${i}">${esc(c.material)}</option>`).join('');
  const vc = $('#calc-vc'), d = $('#calc-d'), f = $('#calc-f'), l = $('#calc-l');

  function suggest() {
    const c = cuttingSpeeds[+mat.value];
    const [a, b] = c[tool.value];
    vc.value = Math.round((a + b) / 2);
    $('#calc-range').textContent = `Acuan ${tool.value === 'hss' ? 'HSS' : 'carbide'}: ${a}–${b} m/min`;
    compute();
  }
  function compute() {
    const V = +vc.value, D = +d.value, F = +f.value, L = +l.value;
    const out = $('#calc-out');
    if (!(V > 0 && D > 0)) { out.innerHTML = '<p class="muted">Isi cutting speed dan diameter.</p>'; return; }
    const n = (1000 * V) / (Math.PI * D);
    let html = `<div class="result"><span>Spindle speed</span><strong>${Math.round(n)} rpm</strong>
      <small>n = (1000 × ${V}) / (π × ${D})</small></div>`;
    if (F > 0 && L > 0) {
      const vf = F * n;
      const t = L / vf;
      html += `<div class="result"><span>Feed rate</span><strong>${vf.toFixed(0)} mm/min</strong><small>v<sub>f</sub> = f × n</small></div>
        <div class="result"><span>Waktu 1 kali pemakanan</span><strong>${t < 1 ? (t * 60).toFixed(0) + ' detik' : t.toFixed(2).replace('.', ',') + ' menit'}</strong><small>t = L / (f × n)</small></div>`;
    }
    out.innerHTML = html;
  }
  mat.addEventListener('change', suggest);
  tool.addEventListener('change', suggest);
  [vc, d, f, l].forEach((i) => i.addEventListener('input', compute));
  suggest();
}

// ---------- kuis pilihan ganda ----------
export function initQuiz(questions) {
  const root = $('#quiz');
  let answered = 0, score = 0;
  root.innerHTML = questions.map((q, i) => `
    <fieldset class="q" data-i="${i}">
      <legend><span class="qnum">${i + 1}</span> ${esc(q.q)}</legend>
      <div class="options">${q.options.map((o, j) => `<button type="button" class="option" data-j="${j}">${esc(o)}</button>`).join('')}</div>
      <p class="feedback" aria-live="polite"></p>
    </fieldset>`).join('') + `
    <div class="quiz-score" id="quiz-score" aria-live="polite"></div>`;

  root.addEventListener('click', (e) => {
    const b = e.target.closest('.option');
    if (!b) return;
    const fs = b.closest('.q');
    if (fs.dataset.done) return;
    fs.dataset.done = '1';
    const q = questions[+fs.dataset.i];
    const ok = +b.dataset.j === q.answer;
    answered++; if (ok) score++;
    $$('.option', fs).forEach((o) => {
      o.disabled = true;
      if (+o.dataset.j === q.answer) o.classList.add('correct');
      else if (o === b) o.classList.add('wrong');
    });
    $('.feedback', fs).innerHTML = `<strong>${ok ? 'Benar.' : 'Kurang tepat.'}</strong> ${esc(q.explain)}`;
    const sc = $('#quiz-score');
    sc.innerHTML = answered === questions.length
      ? `<strong>Skor akhir: ${score} / ${questions.length} (${Math.round((score / questions.length) * 100)})</strong> <button type="button" class="btn" id="quiz-reset">Ulangi kuis</button>`
      : `Terjawab ${answered} dari ${questions.length} · Benar ${score}`;
    const r = $('#quiz-reset');
    if (r) r.addEventListener('click', () => initQuiz(questions));
  });
}
