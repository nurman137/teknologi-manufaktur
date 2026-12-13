// Logika halaman mesin: varian model, daftar komponen, info, kontrol animasi,
// kuis 3D, kuis pilihan ganda, dan kalkulator.
import { MachineViewer } from './viewer.js';
import { award, badge, has, count, onChange, setProgress, pageId, MISSIONS } from './xp.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const fmt = (n, d = 2) => n.toFixed(d).replace('.', ',');
const PAGE = pageId();

// ---------- kotak "Misi kamu" di bawah judul halaman ----------
function initMissionHud(variants) {
  const intro = $('.page-intro');
  if (!intro) return;
  const m = MISSIONS.find((x) => x.page === PAGE);
  const names = new Set();
  variants.forEach((v) => Object.values(v.components).forEach((c) => names.add(c.name)));
  const target = Math.min(12, names.size);
  const hasSeq = variants.some((v) => v.sequence);
  const hasCalc = !!$('#calc-material');
  const lab = $('[data-lab]');
  const box = document.createElement('section');
  box.className = 'wrap mission-hud';
  box.setAttribute('aria-label', 'Misi di halaman ini');
  intro.after(box);
  const tasks = () => [
    { ico: '🔍', t: `Klik ${target} komponen di model 3D`, n: Math.min(target, count(`c-${PAGE}-`)), of: target, href: '#stage' },
    hasSeq && { ico: '🎬', t: 'Tonton ▶ Simulasi Lengkap sampai tamat', n: count(`seq-${PAGE}:`) ? 1 : 0, of: 1, href: '#stage' },
    { ico: '🧩', t: 'Lulus Kuis 3D (≥ 8 benar)', n: has(`q3d-${PAGE}`) ? 1 : 0, of: 1, href: '#stage' },
    hasCalc && { ico: '🧮', t: 'Coba kalkulatornya', n: has(`calc-${PAGE}`) ? 1 : 0, of: 1, href: '#kalkulator' },
    lab && { ico: '🧪', t: `Tuntaskan Lab (${lab.dataset.lab} tantangan)`, n: Math.min(+lab.dataset.lab, count(`lab-${PAGE}:`)), of: +lab.dataset.lab, href: '#lab' },
    { ico: '📝', t: 'Kuis akhir skor ≥ 80', n: has(`pass-${PAGE}`) ? 1 : 0, of: 1, href: '#kuis' },
  ].filter(Boolean);
  onChange(() => {
    const T = tasks();
    const done = T.filter((x) => x.n >= x.of).length;
    setProgress(PAGE, done, T.length);
    const pct = Math.round((done / T.length) * 100);
    box.innerHTML = `
      <div class="mh-head">
        <span class="mh-ico">${m ? m.ico : '🎯'}</span>
        <div><p class="eyebrow">${m ? `Misi ${m.no} · ${m.meet}` : 'Misi'}</p><h2>Misi kamu di sini</h2></div>
        <div class="mh-pct"><b>${pct}%</b><small>${done}/${T.length} beres</small></div>
      </div>
      ${m ? `<p class="mh-tldr"><b>TL;DR</b> ${esc(m.tldr)}</p>` : ''}
      <div class="mh-bar"><i style="width:${pct}%"></i></div>
      <ol class="mh-tasks">${T.map((x) => `<li class="${x.n >= x.of ? 'done' : ''}"><a href="${x.href}"><span class="mh-check">${x.n >= x.of ? '✓' : x.ico}</span><span>${x.t}</span>${x.of > 1 ? `<small>${x.n}/${x.of}</small>` : ''}</a></li>`).join('')}</ol>
      ${done === T.length ? '<p class="mh-done">Misi tuntas! Lanjut ke misi berikutnya di <a href="index.html#peta">Peta Misi</a> 🚀</p>' : ''}`;
  });
}

/**
 * data: { variants: [{ id, label, machine, groups, components, operations, sequence }] }
 * atau satu varian langsung { machine, groups, components, operations, sequence }.
 */
export async function initMachinePage(data) {
  const variants = data.variants || [data];
  initMissionHud(variants);
  let V = variants[0];
  let comps = V.components;
  const stage = $('#stage');
  const tooltip = $('#tooltip');
  let mode = 'explore'; // 'explore' | 'quiz3d'
  let quiz3d = null;

  let viewer;
  try {
    viewer = new MachineViewer(stage, {
    onSelect: (key) => { if (mode !== 'quiz3d') selectComponent(key); },
    onHover: (key, e) => {
      if (!key || mode === 'quiz3d') { tooltip.hidden = true; return; }
      const r = stage.getBoundingClientRect();
      tooltip.textContent = comps[key].name;
      tooltip.style.left = `${e.clientX - r.left + 14}px`;
      tooltip.style.top = `${e.clientY - r.top + 14}px`;
      tooltip.hidden = false;
    },
    onProgress: (f) => { $('#loader-bar').style.width = `${Math.round(f * 100)}%`; },
  });
  } catch (err) {
    console.error(err);
    $('#loader').innerHTML = '<p>Browser atau perangkat ini tidak mendukung WebGL, sehingga model 3D tidak dapat ditampilkan. Coba gunakan Chrome, Edge, atau Firefox versi terbaru. Materi dan kuis di bawah tetap dapat dipelajari.</p>';
    $$('.anim-bar, .side-panel, .variant-switch').forEach((e) => { e.hidden = true; });
    return null;
  }

  // ---------- varian (mis. frais vertikal / horizontal) ----------
  const switcher = $('#variant-switch');
  if (switcher && variants.length > 1) {
    switcher.innerHTML = variants.map((v, i) => `
      <button type="button" role="tab" data-i="${i}" aria-selected="${i === 0}">
        <strong>${esc(v.label)}</strong><span>${esc(v.machine.subtitle)}</span>
      </button>`).join('');
    switcher.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-i]');
      if (b && variants[+b.dataset.i] !== V) loadVariant(variants[+b.dataset.i]);
    });
  } else if (switcher) switcher.hidden = true;

  async function loadVariant(v) {
    V = v;
    comps = v.components;
    sequenceToken++;
    if (switcher) $$('button', switcher).forEach((b) => b.setAttribute('aria-selected', String(variants[+b.dataset.i] === v)));
    $('#loader').hidden = false;
    $('#loader-bar').style.width = '0%';
    renderComponentList();
    renderOpButtons();
    resetUi();
    try {
      await viewer.load(v.machine.model, Object.keys(comps));
      if (v.machine.home) viewer.setHome(v.machine.home.focus, v.machine.home);
      $('#loader').hidden = true;
    } catch (err) {
      console.error(err);
      $('#loader').innerHTML = '<p>Model 3D gagal dimuat. Pastikan halaman dibuka melalui web server (bukan langsung dari file), lalu muat ulang.</p>';
    }
    if (mode === 'quiz3d') startQuiz3d(); else selectComponent(null);
    document.dispatchEvent(new CustomEvent('variantchange', { detail: v.id }));
  }

  // ---------- daftar komponen ----------
  const list = $('#component-list');
  function renderComponentList() {
    list.innerHTML = V.groups.map((g) => `
      <div class="comp-group">
        <h4>${esc(g.title)}</h4>
        <ul>${g.keys.map((k) => `<li><button type="button" data-key="${k}">${esc(comps[k].name)}</button></li>`).join('')}</ul>
      </div>`).join('');
  }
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
    const c = comps[key];
    award(`c-${PAGE}-${c.name}`, 5, `Komponen baru: ${esc(c.name)}`);
    card.innerHTML = `
      <p class="eyebrow">${esc(c.alias)}</p>
      <h3>${esc(c.name)}</h3>
      <p>${esc(c.desc)}</p>
      ${c.tip ? `<p class="tip"><strong>Perhatikan:</strong> ${esc(c.tip)}</p>` : ''}`;
    const btn = list.querySelector(`button[data-key="${key}"]`);
    if (btn && window.matchMedia('(min-width: 1000px)').matches) btn.scrollIntoView({ block: 'nearest' });
  }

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
  const opBox = $('.op-buttons');
  let sequenceToken = 0;
  let currentSteps = null;
  let stepPrefix = '';
  let lastText = '';
  const IDLE = 'Pilih animasi untuk melihat cara kerja mesin.';

  function renderOpButtons() {
    const seq = V.sequence ? `<button type="button" class="btn primary" data-op="sequence">▶ ${esc(V.sequence.label || 'Simulasi Lengkap')}</button>` : '';
    opBox.innerHTML = seq + Object.entries(V.operations)
      .map(([k, op]) => `<button type="button" class="btn" data-op="${k}">${esc(op.label)}</button>`).join('');
  }

  function setCaption(text) {
    if (text === lastText) return;
    lastText = text;
    caption.textContent = text;
  }
  function setActive(name) {
    $$('button[data-op]', opBox).forEach((b) => b.classList.toggle('active', b.dataset.op === name));
  }
  function setPaused(p) {
    viewer.setPaused(p);
    btnPause.textContent = p ? 'Lanjutkan' : 'Jeda';
    btnPause.setAttribute('aria-pressed', String(p));
  }
  function resetUi() {
    showProgram(null);
    setPaused(false);
    setActive(null);
    currentSteps = null;
    setCaption(IDLE);
    progress.style.width = '0%';
  }

  // Panel program G-code (opsional, bila elemen #gcode ada dan operasi punya `program`)
  const gcodeBox = $('#gcode');
  let currentProgram = null;
  function showProgram(op) {
    if (!gcodeBox) return;
    currentProgram = op && op.program ? op.program : null;
    gcodeBox.hidden = !currentProgram;
    if (currentProgram) {
      gcodeBox.innerHTML = currentProgram.map((l, i) => `<li data-i="${i}"><code>${esc(l.code)}</code>${l.note ? `<span>${esc(l.note)}</span>` : ''}</li>`).join('');
    }
  }
  function highlightProgram(t) {
    if (!gcodeBox || !currentProgram) return;
    let idx = -1;
    currentProgram.forEach((l, i) => { if (t >= l.t) idx = i; });
    gcodeBox.querySelectorAll('li').forEach((li) => {
      const on = +li.dataset.i === idx;
      if (on && !li.classList.contains('on')) li.scrollIntoView({ block: 'nearest' });
      li.classList.toggle('on', on);
      li.classList.toggle('done', +li.dataset.i < idx);
    });
  }

  async function runOperation(name, prefix = '') {
    const op = V.operations[name];
    showProgram(op);
    currentSteps = op.steps;
    stepPrefix = prefix;
    setActive(name);
    if (op.fresh) viewer.clearRemoved();
    if (!op.noSpindle && !viewer.spindleRunning) viewer.startSpindle();
    if (op.focus) viewer.focus(op.focus, { dir: op.view, dist: op.dist });
    const result = await viewer.playOperation(name);
    if (result !== 'stopped') award(`op-${PAGE}-${V.id || 'x'}-${name}`, 15, `Animasi ${esc(op.label)} ditonton`);
    return result !== 'stopped';
  }

  async function runSequence() {
    const token = ++sequenceToken;
    const seq = V.sequence;
    viewer.resetScene();
    setPaused(false);
    setActive('sequence');
    currentSteps = null;
    setCaption(seq.start);
    if (seq.spindleFirst !== false) viewer.startSpindle();
    if (seq.focus) viewer.focus(seq.focus, { dir: seq.view, dist: seq.dist });
    await wait(1500);
    for (const step of seq.ops) {
      if (token !== sequenceToken) return;
      if (!(await runOperation(step.op, step.prefix))) return;
    }
    if (token !== sequenceToken) return;
    viewer.stopSpindle();
    currentSteps = null;
    setActive('sequence');
    setCaption(seq.end);
    award(`seq-${PAGE}:${V.id || 'x'}`, 50, '🎬 Simulasi Lengkap tamat');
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

  opBox.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-op]');
    if (!b) return;
    const op = b.dataset.op;
    sequenceToken++;
    setPaused(false);
    if (op === 'sequence') { runSequence(); return; }
    if (op === 'Spindle_Rotation') {
      viewer.stopOperation();
      currentSteps = null;
      if (viewer.spindleRunning) {
        viewer.stopSpindle();
        setActive(null);
        setCaption('Spindle dihentikan.');
      } else {
        viewer.startSpindle();
        setActive(op);
        setCaption(V.operations[op].steps[0].text);
      }
      return;
    }
    runOperation(op).then((done) => {
      if (done && viewer.opName === op) setCaption(`${V.operations[op].label} selesai. Pilih animasi lain, atau tekan "Reset" untuk mengulang.`);
    });
  });

  btnPause.addEventListener('click', () => setPaused(!viewer.paused));
  $('#btn-reset').addEventListener('click', () => {
    sequenceToken++;
    viewer.resetScene();
    resetUi();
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
  if (!document.fullscreenEnabled) $('#btn-full').hidden = true;
  $('#btn-full').addEventListener('click', () => {
    const wrap = $('#viewer-wrap');
    if (document.fullscreenElement) document.exitFullscreen();
    else if (wrap.requestFullscreen) wrap.requestFullscreen();
  });

  (function loop() {
    if (viewer.opAction && currentSteps) {
      const t = viewer.opTime;
      let s = currentSteps[0];
      for (const st of currentSteps) if (t >= st.t) s = st;
      setCaption(stepPrefix + s.text);
      highlightProgram(t);
      progress.style.width = `${Math.min(100, (t / viewer.opDuration) * 100)}%`;
    } else if (!viewer.opAction) {
      progress.style.width = '0%';
    }
    requestAnimationFrame(loop);
  })();

  // ---------- kuis 3D: tebak komponen ----------
  const QUIZ3D_ROUNDS = 10;
  function startQuiz3d() {
    const seen = new Set();
    const pool = Object.keys(comps).filter((k) => {
      if (!viewer.isVisible(k) || seen.has(comps[k].name)) return false;
      seen.add(comps[k].name);
      return true;
    });
    quiz3d = { round: 0, score: 0, pool, order: shuffle(pool).slice(0, QUIZ3D_ROUNDS) };
    nextQuiz3d();
  }
  function nextQuiz3d() {
    const box = $('#quiz3d');
    box.dataset.answered = '';
    if (quiz3d.round >= quiz3d.order.length) {
      viewer.mark(null, { focus: false });
      viewer.resetCamera();
      const n = quiz3d.order.length;
      const pass3d = quiz3d.score >= Math.ceil(n * 0.8);
      if (pass3d) award(`q3d-${PAGE}`, 60, '🧩 Kuis 3D lulus');
      box.innerHTML = `
        <p class="eyebrow">Hasil · ${esc(V.machine.title)}</p>
        <h3>Skor: ${quiz3d.score} / ${n}</h3>
        <p>${pass3d ? 'Mantap, mata mekanik kamu udah tajam! 🔥' : `Butuh ${Math.ceil(n * 0.8)} benar buat lulus. Intip lagi tab "Komponen", terus gas coba lagi.`}</p>
        <button type="button" class="btn primary" id="quiz3d-again">Ulangi</button>`;
      $('#quiz3d-again').addEventListener('click', startQuiz3d);
      return;
    }
    const key = quiz3d.order[quiz3d.round];
    const opts = shuffle([key, ...shuffle(quiz3d.pool.filter((k) => k !== key)).slice(0, 3)]);
    viewer.mark(key);
    box.innerHTML = `
      <p class="eyebrow">Soal ${quiz3d.round + 1} dari ${quiz3d.order.length} · Skor ${quiz3d.score}</p>
      <h3>Komponen yang berwarna <span class="swatch"></span> oranye adalah…</h3>
      <div class="options">${opts.map((k) => `<button type="button" class="option" data-key="${k}">${esc(comps[k].name)}</button>`).join('')}</div>
      <div class="feedback" aria-live="polite"></div>`;
    box.querySelector('.options').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-key]');
      if (!b || box.dataset.answered === '1') return;
      box.dataset.answered = '1';
      const ok = b.dataset.key === key;
      if (ok) quiz3d.score++;
      if (navigator.vibrate && !ok) navigator.vibrate(60);
      $$('.option', box).forEach((o) => {
        o.disabled = true;
        if (o.dataset.key === key) o.classList.add('correct');
        else if (o === b) o.classList.add('wrong');
      });
      const c = comps[key];
      $('.feedback', box).innerHTML = `
        <p><strong>${ok ? 'Benar!' : 'Kurang tepat.'}</strong> ${esc(c.name)} (${esc(c.alias)}). ${esc(c.desc.split('. ')[0])}.</p>
        <button type="button" class="btn primary">${quiz3d.round + 1 < quiz3d.order.length ? 'Soal berikutnya' : 'Lihat hasil'}</button>`;
      $('.feedback .btn', box).addEventListener('click', () => { quiz3d.round++; nextQuiz3d(); });
    });
  }

  await loadVariant(V);
  window.machineViewer = viewer; // untuk debugging di console browser
  return viewer;
}

// ---------- kalkulator ----------
// Mode bubut: D = diameter benda kerja, vf = f × n, t = L / vf.
// Mode frais (ada #calc-z): D = diameter cutter, vf = fz × z × n, t = (L + D) / vf.
export function initCalculator(cuttingSpeeds) {
  const mat = $('#calc-material');
  const tool = $('#calc-tool');
  const milling = !!$('#calc-z');
  mat.innerHTML = cuttingSpeeds.map((c, i) => `<option value="${i}">${esc(c.material)}</option>`).join('');
  const vc = $('#calc-vc'), d = $('#calc-d'), f = $('#calc-f'), l = $('#calc-l'), z = $('#calc-z');

  function suggest() {
    const c = cuttingSpeeds[+mat.value];
    const [a, b] = c[tool.value];
    vc.value = Math.round((a + b) / 2);
    $('#calc-range').textContent = `Acuan ${tool.value === 'hss' ? 'HSS' : 'carbide'}: ${a}–${b} m/min`;
    compute();
  }
  function compute() {
    const Vc = +vc.value, D = +d.value, F = +f.value, L = +l.value, Z = milling ? +z.value : 1;
    const out = $('#calc-out');
    if (!(Vc > 0 && D > 0)) { out.innerHTML = '<p class="muted">Isi cutting speed dan diameter.</p>'; return; }
    const n = (1000 * Vc) / (Math.PI * D);
    let html = `<div class="result"><span>Spindle speed</span><strong>${Math.round(n)} rpm</strong>
      <small>n = (1000 × ${Vc}) / (π × ${D})</small></div>`;
    if (F > 0 && L > 0 && Z > 0) {
      const vf = F * Z * n;
      const Lt = milling ? L + D : L;
      const t = Lt / vf;
      html += `<div class="result"><span>Feed rate</span><strong>${vf.toFixed(0)} mm/min</strong>
          <small>${milling ? `v<sub>f</sub> = f<sub>z</sub> × z × n` : 'v<sub>f</sub> = f × n'}</small></div>
        <div class="result"><span>Waktu 1 kali pemakanan</span><strong>${t < 1 ? (t * 60).toFixed(0) + ' detik' : fmt(t) + ' menit'}</strong>
          <small>${milling ? 't = (L + D) / v<sub>f</sub>' : 't = L / (f × n)'}</small></div>`;
    }
    out.innerHTML = html;
  }
  mat.addEventListener('change', suggest);
  tool.addEventListener('change', suggest);
  [vc, d, f, l, z].filter(Boolean).forEach((i) => i.addEventListener('input', compute));
  suggest();
  const used = () => award(`calc-${PAGE}`, 20, '🧮 Kalkulator dicoba');
  [mat, tool, vc, d, f, l, z].filter(Boolean).forEach((i) => i.addEventListener('change', used, { once: true }));
}

// ---------- kuis pilihan ganda ----------
export function initQuiz(rawQuestions) {
  // Urutan pilihan diacak agar posisi jawaban benar tidak dapat ditebak.
  const questions = rawQuestions.map((q) => {
    const order = shuffle(q.options.map((_, i) => i));
    return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
  }).map((q, idx) => ({ ...q, idx }));
  const root = $('#quiz');
  let answered = 0, score = 0;
  root.innerHTML = questions.map((q, i) => `
    <fieldset class="q" data-i="${i}">
      <legend><span class="qnum">${i + 1}</span> ${esc(q.q)}</legend>
      <div class="options">${q.options.map((o, j) => `<button type="button" class="option" data-j="${j}">${esc(o)}</button>`).join('')}</div>
      <p class="feedback" aria-live="polite"></p>
    </fieldset>`).join('') + `
    <div class="quiz-score" id="quiz-score" aria-live="polite"></div>`;

  root.onclick = (e) => {
    const b = e.target.closest('.option');
    if (!b) return;
    const fs = b.closest('.q');
    if (fs.dataset.done) return;
    fs.dataset.done = '1';
    const q = questions[+fs.dataset.i];
    const ok = +b.dataset.j === q.answer;
    answered++; if (ok) score++;
    if (ok) award(`mcq-${PAGE}-${q.idx}`, 10, 'Jawaban benar');
    $$('.option', fs).forEach((o) => {
      o.disabled = true;
      if (+o.dataset.j === q.answer) o.classList.add('correct');
      else if (o === b) o.classList.add('wrong');
    });
    $('.feedback', fs).innerHTML = `<strong>${ok ? 'Benar.' : 'Kurang tepat.'}</strong> ${esc(q.explain)}`;
    const sc = $('#quiz-score');
    const nilai = Math.round((score / questions.length) * 100);
    if (answered === questions.length && nilai >= 80) {
      award(`pass-${PAGE}`, 100, '📝 Kuis lulus');
      const m = MISSIONS.find((x) => x.page === PAGE);
      if (m) badge(m.badge);
    }
    sc.innerHTML = answered === questions.length
      ? `<strong>Skor akhir: ${score} / ${questions.length} (${nilai})</strong> ${nilai >= 80 ? '<span class="verdict good">LULUS · badge misi kebuka 🏅</span>' : '<span class="verdict warn">Belum 80. Baca lagi bagian yang salah, terus retry!</span>'} <button type="button" class="btn" id="quiz-reset">Ulangi kuis</button>`
      : `Terjawab ${answered} dari ${questions.length} · Benar ${score}`;
    const r = $('#quiz-reset');
    if (r) r.addEventListener('click', () => initQuiz(rawQuestions));
  };
}
