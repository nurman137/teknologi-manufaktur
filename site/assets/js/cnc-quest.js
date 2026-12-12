// CNC Lab: misi bertahap untuk mahasiswa semester 1 di atas simulator CNC milling.
// Simulator diakses lewat window.__sim (lihat cnc-lab.html).
import { award, badge, has, toast, confetti } from './xp.js';

const S = window.__sim;
const $ = (s, el = document) => el.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const near = (a, b, tol = 0.6) => Math.abs(a - b) <= tol;

// Kepala & ekor program standar (FANUC). Ujung pahat = Z program karena G43 H aktif.
const HEAD = (title, t = 1, s = 3000) => ['%', `O0001 (${title})`, '(--- persiapan: satuan mm, bidang XY, absolut, titik nol G54 ---)', 'G21 G17 G40 G49 G80 G90 G54',
  `T${t} M6 (ambil pahat T${t})`, `S${s} M3 (spindle ${s} rpm searah jarum jam)`, `G43 H${t} Z30. (kompensasi panjang pahat, naik ke Z30)`];
const TAIL = ['G0 Z30. (angkat pahat)', 'M5 (spindle stop)', 'M30 (program selesai)', '%'];

// ---------- analisis gerakan ----------
function analyze() {
  S.loadProgram(S.code.value, 'fanuc');
  const moves = S.moves;
  const cuts = moves.filter((m) => m.kind === 'feed' && Math.min(m.z0, m.z1) < -0.05);
  const flat = cuts.filter((m) => Math.abs(m.z0 - m.z1) < 1e-6 && m.len > 0.01);
  return { moves, cuts, flat, warns: S.prog.warns || [], lint: S.prog.lint || [] };
}
function verify() {
  const v = S.verifyRun();
  return { alarms: v.alarms, removed: v.removed };
}
const firstAlarm = (v) => v.alarms.length ? `Masih ada ALARM: <b>${esc(v.alarms[0].msg)}</b>.` : '';
const hasQ = () => /\?\?/.test(S.code.value) ? 'Masih ada <code>??</code> yang belum kamu isi.' : '';

// ---------- level ----------
const LEVELS = [
  {
    title: 'Hello, G-code 👋', xp: 60,
    story: 'Ini program CNC pertamamu. Udah jadi kok, kamu tinggal nonton. Pahat Ø10 bakal bikin alur lurus sepanjang 60 mm di atas aluminium.',
    learn: [['G0', 'gerak cepat (rapid), di udara'], ['G1', 'gerak potong lurus pakai feed F'], ['M3 / M5', 'spindle nyala / mati'], ['M30', 'program selesai']],
    task: 'Tekan tombol <b>▶ Play</b> (atau Spasi) dan tonton sampai program selesai tanpa alarm.',
    hints: ['Tombol Play ada di bar bawah layar 3D.', 'Geser slider Kecepatan biar lebih cepat.', 'Coba juga klik baris di editor, terus perhatikan pahat dan DRO X Y Z.'],
    code: [...HEAD('MISI 1: ALUR LURUS'), 'G0 X-30. Y0. (pindah ke titik awal, masih di udara)', 'G0 Z5. (turun cepat sampai 5 mm di atas benda)', 'G1 Z-2. F150 (masuk pelan 2 mm ke material)', 'G1 X30. F400 (potong lurus ke kanan)', ...TAIL],
    check(st) {
      if (!st.fullRun) return { ok: false, msg: 'Belum ditonton sampai selesai. Tekan ▶ Play dan tunggu sampai status <b>END</b>.' };
      return { ok: true, msg: 'Program jalan mulus dari awal sampai M30. Kamu baru aja jadi operator CNC (virtual). 😎' };
    },
  },
  {
    title: 'Spindle lupa nyala 😵', xp: 80,
    story: 'Ada temen yang nulis program tapi lupa satu baris penting. Hasilnya pahat disuruh motong padahal nggak muter. Di mesin asli: pahat patah, kamu kena omel.',
    learn: [['S', 'kecepatan spindle (rpm)'], ['M3', 'spindle muter searah jarum jam'], ['ALARM', 'mesin berhenti karena ada yang salah']],
    task: 'Jalankan dulu, lihat alarmnya. Lalu tambahkan baris <code>S3000 M3</code> <b>sebelum</b> pahat turun ke material. Tekan <b>✓ Cek misi</b>.',
    hints: ['Alarmnya bilang: "Pahat memotong tanpa spindel berputar".', 'Taruh <code>S3000 M3</code> tepat setelah baris <code>T1 M6</code>.', 'Spindle wajib muter sebelum G1 masuk ke material.'],
    code: ['%', 'O0002 (MISI 2: CARI YANG HILANG)', 'G21 G17 G40 G49 G80 G90 G54', 'T1 M6', 'G43 H1 Z30.', 'G0 X-30. Y-20.', 'G0 Z5.', 'G1 Z-2. F150', 'G1 X30. F400', 'G1 Y20.', 'G1 X-30.', ...TAIL],
    check() {
      if (!/\bM0?3\b/i.test(S.code.value.replace(/\(.*?\)/g, ''))) return { ok: false, msg: 'Belum ada <code>M3</code> di program.' };
      const v = verify();
      if (v.alarms.length) return { ok: false, msg: `${firstAlarm(v)} Pastikan M3 ada <b>sebelum</b> G1 Z-2.` };
      if (v.removed < 200) return { ok: false, msg: 'Nggak ada material yang kepotong. Jangan hapus baris pemotongannya ya.' };
      return { ok: true, msg: 'Spindle muter dulu, baru motong. Itu aturan suci di bengkel. ✅' };
    },
  },
  {
    title: 'Rapid jangan nabrak 💥', xp: 80,
    story: 'G0 itu gerak secepat-cepatnya (bisa 12 m/menit!). Kalau dipakai buat masuk ke material, ya nabrak. Di program ini ada satu G0 yang nyelonong.',
    learn: [['G0', 'cuma buat gerak di udara'], ['G1 … F', 'masuk & motong material, pakai feed'], ['F150', 'feed 150 mm/menit']],
    task: 'Cari baris G0 yang turun ke <b>Z negatif</b>, ganti jadi <code>G1</code> dan tambahkan feed, misalnya <code>F150</code>.',
    hints: ['Z0 = permukaan atas benda. Z negatif = di dalam benda.', 'Baris yang salah: <code>G0 Z-3.</code>', 'Ganti jadi <code>G1 Z-3. F150</code>.'],
    code: [...HEAD('MISI 3: STOP NABRAK'), 'G0 X0. Y-30.', 'G0 Z5.', 'G0 Z-3.', 'G1 Y30. F400', ...TAIL],
    check() {
      const v = verify();
      if (v.alarms.length) return { ok: false, msg: `${firstAlarm(v)}` };
      if (v.removed < 200) return { ok: false, msg: 'Alarm hilang, tapi alurnya juga hilang. Pahat harus tetap motong sedalam 3 mm.' };
      const a = analyze();
      if (!a.flat.some((m) => near(m.z0, -3, 0.05))) return { ok: false, msg: 'Kedalaman alur harus tetap <b>Z-3</b>.' };
      return { ok: true, msg: 'Rapid di udara, G1 di material. Mesin aman, dompet aman. 🛡️' };
    },
    after: () => badge('cnc1'),
  },
  {
    title: 'Isi koordinatnya 📐', xp: 120,
    story: 'Sekarang kamu yang jadi programmer. Bikin alur berbentuk kotak 40 × 40 mm di tengah benda. Titik nol (X0 Y0) ada di tengah benda kerja.',
    learn: [['X Y', 'posisi tujuan (mm) dari titik nol'], ['G90', 'absolut: semua koordinat dari titik nol'], ['Kotak 40×40', 'sudut di X±20, Y±20']],
    task: 'Ganti semua <code>??</code> dengan angka yang benar supaya pahat keliling kotak dan balik lagi ke titik awal.',
    hints: ['Titik awal kiri bawah: X-20 Y-20. Sisi bawah ke X20 Y-20 udah ada.', 'Sisi kanan naik ke X20 Y20, sisi atas ke X-20 Y20.', 'Terakhir balik ke titik awal: X-20 Y-20.'],
    code: [...HEAD('MISI 4: KOTAK 40X40'), 'G0 X-20. Y-20. (titik awal: kiri bawah)', 'G0 Z5.', 'G1 Z-2. F150', 'G1 X20. Y-20. F400 (sisi bawah)', 'G1 X?? Y?? (sisi kanan)', 'G1 X?? Y?? (sisi atas)', 'G1 X?? Y?? (balik ke titik awal)', ...TAIL],
    check() {
      const q = hasQ(); if (q) return { ok: false, msg: q };
      const v = verify();
      if (v.alarms.length) return { ok: false, msg: firstAlarm(v) };
      const { flat } = analyze();
      if (flat.length < 4) return { ok: false, msg: 'Kotak butuh minimal 4 gerakan potong G1.' };
      const xs = flat.flatMap((m) => [m.x0, m.x1]), ys = flat.flatMap((m) => [m.y0, m.y1]);
      const bb = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      if (!(near(bb[0], -20) && near(bb[1], 20) && near(bb[2], -20) && near(bb[3], 20))) {
        return { ok: false, msg: `Ukuran kotakmu X ${bb[0].toFixed(1)} s/d ${bb[1].toFixed(1)}, Y ${bb[2].toFixed(1)} s/d ${bb[3].toFixed(1)}. Harusnya X−20…20 dan Y−20…20.` };
      }
      const a0 = flat[0], z = flat[flat.length - 1];
      if (!(near(z.x1, a0.x0) && near(z.y1, a0.y0))) return { ok: false, msg: 'Kotaknya belum nutup. Gerakan terakhir harus balik ke titik awal (X-20 Y-20).' };
      const diag = flat.some((m) => Math.abs(m.x1 - m.x0) > 0.5 && Math.abs(m.y1 - m.y0) > 0.5);
      if (diag) return { ok: false, msg: 'Ada gerakan miring (diagonal). Tiap sisi kotak cuma gerak di X <i>atau</i> di Y.' };
      return { ok: true, msg: 'Kotak 40 × 40 sempurna. Kamu barusan nulis toolpath sendiri! 📐🔥' };
    },
  },
  {
    title: 'Jangan rakus, bertahap 🎚️', xp: 140,
    story: 'Alur harus sedalam 5 mm. Programnya makan 5 mm sekaligus, padahal buat endmill Ø10 di level pemula aturan bengkel kita: maks 3 mm per pass. Terlalu rakus = pahat getar, patah, atau permukaan jelek.',
    learn: [['Depth of cut', 'tebal sayatan per pass'], ['Step-down', 'turun bertahap: pass 1, pass 2, …'], ['Pass', 'satu kali lintasan potong']],
    task: 'Ubah programnya jadi <b>2 pass</b>: pertama <code>Z-2.5</code>, kedua <code>Z-5.</code>. Tiap pass motong sepanjang alur X-30 ↔ X30.',
    hints: ['Pass 1: <code>G1 Z-2.5 F150</code> lalu <code>G1 X30. F400</code>.', 'Pass 2: <code>G1 Z-5. F150</code> lalu <code>G1 X-30. F400</code> (balik arah, hemat waktu).', 'Hapus baris lama yang langsung <code>Z-5.</code> di awal.'],
    code: [...HEAD('MISI 5: STEP-DOWN'), 'G0 X-30. Y0.', 'G0 Z5.', 'G1 Z-5. F150 (kedalaman penuh sekaligus: terlalu dalam!)', 'G1 X30. F400', ...TAIL],
    check() {
      const v = verify();
      if (v.alarms.length) return { ok: false, msg: firstAlarm(v) };
      const { flat } = analyze();
      const levels = [...new Set(flat.map((m) => +m.z0.toFixed(3)))].sort((a, b) => b - a);
      if (!levels.length) return { ok: false, msg: 'Belum ada gerakan potong datar (G1 X…).' };
      const deepest = levels[levels.length - 1];
      if (!near(deepest, -5, 0.05)) return { ok: false, msg: `Kedalaman akhir ${deepest} mm. Target: <b>Z-5</b>.` };
      let prev = 0;
      for (const z of levels) {
        if (prev - z > 3.0001) return { ok: false, msg: `Dari Z${prev} langsung ke Z${z} = ${(prev - z).toFixed(1)} mm sekali makan. Maks 3 mm per pass!` };
        prev = z;
      }
      const deep = flat.filter((m) => near(m.z0, -5, 0.05));
      const xs = deep.flatMap((m) => [m.x0, m.x1]);
      if (Math.max(...xs) - Math.min(...xs) < 59) return { ok: false, msg: 'Pass terakhir (Z-5) harus nyapu seluruh alur dari X-30 sampai X30.' };
      return { ok: true, msg: `${levels.length} pass, maks ${Math.max(...levels.map((z, i) => (i ? levels[i - 1] : 0) - z)).toFixed(1)} mm per pass. Pahat awet, hasil rapi. 👌` };
    },
  },
  {
    title: 'Bor 4 lubang 🕳️', xp: 140,
    story: 'Klien minta 4 lubang di pojok pelat, posisinya X±30 Y±30, dalam 10 mm. Pakai pahat T3 (bor Ø6) dan siklus bor G81 biar programnya pendek.',
    learn: [['G81', 'siklus bor: turun ke Z, naik ke R, otomatis'], ['R2.', 'titik aman 2 mm di atas benda'], ['Modal', 'G81 tetap aktif: baris berikut cukup tulis X/Y lubang berikutnya'], ['G80', 'matikan siklus bor']],
    task: 'Lubang pertama (X-30 Y-30) udah ada. Tambahkan 3 baris koordinat untuk lubang lainnya <b>sebelum G80</b>.',
    hints: ['Cukup tulis koordinatnya aja, misal <code>X30.</code> (Y tetap -30).', 'Urutan hemat: X-30 Y-30 → X30 → Y30 → X-30.', 'Jadi 3 baris: <code>X30.</code>, <code>Y30.</code>, <code>X-30.</code>'],
    code: [...HEAD('MISI 6: BOR 4 LUBANG', 3, 1500), 'G0 X-30. Y-30.', 'G98 G81 X-30. Y-30. Z-10. R2. F120 (lubang 1)', '(tambahkan lubang 2, 3, 4 di sini)', 'G80 (matikan siklus bor)', ...TAIL],
    check() {
      const v = verify();
      if (v.alarms.length) return { ok: false, msg: firstAlarm(v) };
      const { cuts } = analyze();
      const holes = cuts.filter((m) => m.tool === 3 && near(m.x0, m.x1, 0.01) && near(m.y0, m.y1, 0.01) && m.z1 < m.z0);
      const need = [[-30, -30], [30, -30], [30, 30], [-30, 30]];
      const miss = need.filter(([x, y]) => !holes.some((m) => near(m.x0, x) && near(m.y0, y) && m.z1 <= -9.95));
      if (miss.length) return { ok: false, msg: `Lubang belum lengkap. Yang kurang: ${miss.map(([x, y]) => `X${x} Y${y}`).join(', ')} (dalam 10 mm).` };
      return { ok: true, msg: 'Empat lubang presisi dengan siklus G81. Programmer CNC detected. 🤖' };
    },
    after: () => badge('cnc2'),
  },
];
const FREE = {
  title: 'Mode Bebas 🎨', xp: 100, free: true,
  story: 'Kanvasmu: aluminium 100 × 100 × 20 mm. Ukir inisial nama, logo, atau bentuk apa aja pakai G0/G1. Stay inside: X dan Y antara −45 dan 45.',
  learn: [['G0', 'pindah di udara (Z positif)'], ['G1 Z-1. F150', 'turun ke material'], ['G1 X… Y… F400', 'gores garis'], ['G0 Z5.', 'angkat sebelum pindah ke garis lain']],
  task: 'Bikin desain dengan minimal <b>6 garis potong</b> dan tanpa alarm, lalu tekan <b>✓ Cek misi</b>. Contoh di bawah: huruf T.',
  hints: ['Pola tiap garis: G0 ke titik awal → G1 turun → G1 gores → G0 Z5 angkat.', 'Dalamnya cukup 1 mm biar cepat.', 'Pakai tampilan "Atas" biar desainnya kelihatan jelas.'],
  code: [...HEAD('MODE BEBAS: HURUF T'), '(garis atas huruf T)', 'G0 X-25. Y25.', 'G0 Z5.', 'G1 Z-1. F150', 'G1 X25. F400', 'G0 Z5.', '(batang huruf T)', 'G0 X0. Y25.', 'G1 Z-1. F150', 'G1 Y-25. F400', 'G0 Z5.', '(tambah desainmu di bawah ini)', ...TAIL],
  check() {
    const v = verify();
    if (v.alarms.length) return { ok: false, msg: firstAlarm(v) };
    const { flat } = analyze();
    if (flat.length < 6) return { ok: false, msg: `Baru ${flat.length} garis potong. Minimal 6 ya, tambahin kreasimu!` };
    return { ok: true, msg: `${flat.length} garis potong, nol alarm. Karya seni CNC pertamamu! 🎨` };
  },
  after: () => badge('seniman'),
};
const ALL = [...LEVELS, FREE];
const keyOf = (i) => (ALL[i].free ? 'cnc-free' : `cnc-lvl-${i + 1}`);
const unlocked = (i) => ALL[i].free || i === 0 || has(keyOf(i - 1));

// ---------- UI ----------
const root = $('#quest');
const LS = 'bq-cnc-level';
let cur = 0, hintN = 0, fullRun = false, collapsed = false;
try { cur = Math.min(ALL.length - 1, Math.max(0, +localStorage.getItem(LS) || 0)); } catch (e) { /* */ }
if (location.hash === '#bebas') cur = ALL.length - 1;
if (!unlocked(cur)) cur = 0;

const GLOSS = [['G0', 'gerak cepat di udara'], ['G1', 'potong lurus (pakai F)'], ['G2/G3', 'potong busur CW/CCW'], ['G21', 'satuan mm'], ['G90', 'koordinat absolut'], ['G54', 'titik nol benda kerja'],
  ['G43 H', 'kompensasi panjang pahat'], ['G81 / G80', 'siklus bor / matikan'], ['M3 / M5', 'spindle CW / stop'], ['M6', 'ganti pahat'], ['M30', 'program selesai'], ['S', 'rpm spindle'], ['F', 'feed mm/menit'], ['T', 'nomor pahat'], ['( … )', 'komentar, diabaikan mesin']];

function render() {
  const L = ALL[cur];
  const done = has(keyOf(cur));
  root.classList.toggle('collapsed', collapsed);
  root.innerHTML = `
    <div class="q-top">
      <div class="q-levels" role="tablist" aria-label="Level CNC Lab">${ALL.map((l, i) => `<button type="button" role="tab" data-lv="${i}" aria-selected="${i === cur}" class="${has(keyOf(i)) ? 'done' : ''} ${unlocked(i) ? '' : 'locked'}" title="${esc(l.title)}">${l.free ? '🎨' : has(keyOf(i)) ? '✓' : unlocked(i) ? i + 1 : '🔒'}</button>`).join('')}</div>
      <button type="button" class="q-collapse" data-act="collapse" aria-expanded="${!collapsed}" title="Lipat/buka panel misi">${collapsed ? '▸ Misi' : '▾'}</button>
    </div>
    <div class="q-body">
      <p class="q-eyebrow">${L.free ? 'Side quest' : `Level ${cur + 1} / ${LEVELS.length}`} · <span class="q-xp">+${L.xp} XP</span>${done ? ' · <span class="q-done">tuntas ✓</span>' : ''}</p>
      <h2>${L.title}</h2>
      <p>${L.story}</p>
      <div class="q-learn">${L.learn.map(([c, d]) => `<span><code>${esc(c)}</code> ${esc(d)}</span>`).join('')}</div>
      <p class="q-task"><b>🎯 Tugas:</b> ${L.task}</p>
      <div class="q-btns">
        <button type="button" class="qb" data-act="load">📥 Muat ulang program</button>
        <button type="button" class="qb primary" data-act="check">✓ Cek misi</button>
        <button type="button" class="qb" data-act="hint">💡 Hint ${hintN}/${L.hints.length}</button>
      </div>
      ${hintN ? `<ol class="q-hints">${L.hints.slice(0, hintN).map((h) => `<li>${h}</li>`).join('')}</ol>` : ''}
      <div class="q-fb" id="q-fb"></div>
      <details class="q-gloss"><summary>📖 Kamus G-code</summary><dl>${GLOSS.map(([c, d]) => `<div><dt>${esc(c)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl></details>
    </div>`;
}
function feedback(ok, msg) {
  const fb = $('#q-fb');
  fb.className = `q-fb ${ok ? 'ok' : 'no'}`;
  fb.innerHTML = msg;
}
function loadLevel(i, { keepCode = false } = {}) {
  cur = i; hintN = 0; fullRun = false;
  try { localStorage.setItem(LS, String(i)); } catch (e) { /* */ }
  render();
  if (!keepCode) S.setProgramText(ALL[i].code.join('\n'));
}
function pass(res) {
  const L = ALL[cur];
  feedback(true, `<b>LOLOS!</b> ${res.msg}`);
  const first = award(keyOf(cur), L.xp, `🤖 ${L.title.replace(/\s\S+$/u, '')} tuntas`);
  if (L.after) L.after();
  if (first) confetti(90);
  render();
  const nxt = cur + 1 < LEVELS.length && !L.free ? cur + 1 : null;
  feedback(true, `<b>LOLOS!</b> ${res.msg}${nxt !== null ? ` <button type="button" class="qb primary" data-act="next">Level ${nxt + 1} ▶</button>` : L.free ? '' : ' <a class="qb primary" href="index.html#peta">Balik ke Peta Misi 🗺️</a>'}`);
  // tonton hasilnya
  if (cur > 0 && !S.playing) { S.seek(0); S.togglePlay(); }
}
root.addEventListener('click', (e) => {
  const lv = e.target.closest('[data-lv]');
  if (lv) {
    const i = +lv.dataset.lv;
    if (!unlocked(i)) { toast('🔒 Selesaikan level sebelumnya dulu ya'); return; }
    loadLevel(i); return;
  }
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const act = b.dataset.act;
  if (act === 'collapse') { collapsed = !collapsed; render(); }
  else if (act === 'load') { loadLevel(cur); }
  else if (act === 'hint') { hintN = Math.min(ALL[cur].hints.length, hintN + 1); render(); }
  else if (act === 'next') { loadLevel(cur + 1); }
  else if (act === 'check') {
    const res = ALL[cur].check({ fullRun });
    if (res.ok) pass(res); else { feedback(false, `<b>Belum lolos.</b> ${res.msg}`); root.querySelector('.q-fb').animate([{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], { duration: 250 }); }
  }
});

// Level 1: deteksi program diputar sampai selesai tanpa alarm (transisi mi < n → mi = n)
let lastMi = 0, alarmShown = null;
(function watch() {
  const n = S.moves.length, mi = S.mi;
  if (n && lastMi < n && mi >= n && !S.alarm && S.cur.kind === 'done') {
    if (!fullRun) {
      fullRun = true;
      if (cur === 0 && !has(keyOf(0))) pass(LEVELS[0].check({ fullRun }));
    }
  }
  if (S.alarm && S.alarm !== alarmShown) {
    alarmShown = S.alarm;
    if (mi > 0) feedback(false, `💥 <b>ALARM:</b> ${esc(S.alarm.msg)}. Benerin programnya, tekan Reset, lalu coba lagi.`);
  }
  if (!S.alarm) alarmShown = null;
  lastMi = mi;
  requestAnimationFrame(watch);
})();

// ---------- mode pemula / pro ----------
const btnPro = $('#btnPro');
function setPro(on) {
  document.body.classList.toggle('pemula', !on);
  btnPro.setAttribute('aria-pressed', String(on));
  btnPro.textContent = on ? '🧑‍💻 Mode Pro' : '🧑‍🎓 Mode Pemula';
  if (!on) { $('#dialect').value = 'fanuc'; $('#dialect').dispatchEvent(new Event('change')); }
  S.setDock(on ? (innerWidth >= 1360 ? 'right' : 'bottom') : 'off');
  try { localStorage.setItem('bq-cnc-pro', on ? '1' : ''); } catch (e) { /* */ }
}
btnPro.addEventListener('click', () => {
  const on = btnPro.getAttribute('aria-pressed') !== 'true';
  setPro(on);
  toast(on ? '🧑‍💻 Mode Pro: semua fitur simulator terbuka (kontroler, contoh program, file .nc)' : '🧑‍🎓 Mode Pemula: fokus ke misi');
});
let pro = false;
try { pro = localStorage.getItem('bq-cnc-pro') === '1'; } catch (e) { /* */ }
setPro(pro);
loadLevel(cur);
award('visit-cnc-lab', 10, '🤖 Masuk CNC Lab');
