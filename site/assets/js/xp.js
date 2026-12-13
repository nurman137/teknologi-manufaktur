// Bengkel Quest: sistem XP, badge, pangkat, dan kode skor.
// Disimpan di localStorage (per perangkat & per browser), tanpa login.
// Diadaptasi dari mekanik XP MataLas (microcredential welding).
const KEY = 'bengkelquest-v1';

// ---------- daftar misi (urutan mengikuti RPS 16 pertemuan) ----------
// page = nama file tanpa .html. act = babak di peta misi.
export const MISSIONS = [
  { page: 'safety', no: '00', act: 1, ico: '🦺', title: 'Safety Briefing', en: 'K3 Bengkel', meet: 'P1', badge: 'k3',
    tldr: 'Sebelum nyentuh mesin, kenalan dulu sama aturan main bengkel. Geser kartu: aman atau bahaya?' },
  { page: 'mesin-gergaji', no: '01', act: 1, ico: '🪚', title: 'Mesin Gergaji', en: 'Band Saw', meet: 'P1', badge: 'gergaji',
    tldr: 'Semua job dimulai dari sini: bahan baku dipotong jadi bakalan. Pilih TPI yang pas, jangan asal gas.' },
  { page: 'mesin-bubut', no: '02', act: 1, ico: '🌀', title: 'Mesin Bubut', en: 'Engine Lathe', meet: 'P1 · Job 1', badge: 'bubut',
    tldr: 'Benda kerja yang muter, pahat yang diem nyayat. Kuncinya: rpm pas, feed pas, chuck key jangan ketinggalan.' },
  { page: 'kerja-bangku', no: '03', act: 1, ico: '🔨', title: 'Kerja Bangku', en: 'Bench Work', meet: 'P2', badge: 'bangku',
    tldr: 'Old school tapi wajib: menggores, menitik, mengikir, menggergaji tangan. Skill tangan = fondasi machinist.' },
  { page: 'mesin-frais', no: '04', act: 1, ico: '🌪️', title: 'Mesin Frais', en: 'Milling', meet: 'P3 · Job 2', badge: 'frais',
    tldr: 'Kebalikan bubut: cutter yang muter, meja yang gerak X-Y-Z. Bisa bikin slot, step, kantong, sampai roda gigi.' },
  { page: 'mesin-drill', no: '05', act: 1, ico: '🕳️', title: 'Mesin Drill', en: 'Drilling', meet: 'P3 · Job 2', badge: 'drill',
    tldr: 'Bikin lubang kelihatannya gampang, tapi benda kerja wajib dijepit ragum. Tangan bukan ragum ya.' },
  { page: 'mesin-gerinda', no: '06', act: 1, ico: '✨', title: 'Mesin Gerinda', en: 'Grinding', meet: 'P3 · Job 2', badge: 'gerinda',
    tldr: 'Finishing paling halus dan presisi. Roda gerinda muter kenceng banget, jadi K3-nya nomor satu.' },
  { page: 'finishing', no: '07', act: 1, ico: '📏', title: 'Finishing & Ukur', en: 'Inspection', meet: 'P4', badge: 'ukur',
    tldr: 'Udah jadi? Buktiin pakai angka. Latihan baca jangka sorong & mikrometer sampai jago.' },
  { page: 'mesin-cnc', no: '08', act: 2, ico: '🖥️', title: 'Mesin CNC', en: 'Milling & Turning', meet: 'P5–6 · P10–11', badge: 'cnc',
    tldr: 'Mesinnya sama, yang beda otaknya: gerakan dikendalikan program G-code. Kenalan sama sumbu dan kodenya.' },
  { page: 'cnc-lab', no: '09', act: 2, ico: '🤖', title: 'CNC Lab', en: 'Simulator G-code', meet: 'P5–6', badge: 'cnc2',
    tldr: 'Saatnya jadi programmer. Tulis G-code, tekan play, lihat pahat motong aluminium beneran (virtual).' },
  { page: 'printer-3d', no: '10', act: 2, ico: '🧱', title: '3D Printing', en: 'FDM', meet: 'P7 · P9', badge: 'printer',
    tldr: 'Bukan motong, tapi numpuk. Lapis demi lapis plastik jadi benda. Additive manufacturing era.' },
  { page: 'boss', q: '?b=uts', no: 'UTS', act: 2, ico: '🐉', title: 'Boss UTS', en: 'Pertemuan 8', meet: 'P8', badge: 'uts', boss: true,
    tldr: 'Semua materi Pertemuan 1–7 jadi satu boss. Tiga nyawa, waktu terbatas. Siap?' },
  { page: 'laser-cutting', no: '11', act: 3, ico: '🔦', title: 'Laser Cutting', en: 'Fiber Laser', meet: 'P12', badge: 'laser',
    tldr: 'Cahaya yang bisa motong baja. Fokus, gas bantu, dan kacamata pelindung itu non-negotiable.' },
  { page: 'injection-molding', no: '12', act: 3, ico: '🧴', title: 'Injection Molding', en: 'Plastic Molding', meet: 'P13', badge: 'injeksi',
    tldr: 'Cara bikin jutaan tutup botol yang identik: plastik dilelehin, disuntik ke cetakan, didinginkan, keluar.' },
  { page: 'mesin-edm', no: '13', act: 3, ico: '⚡', title: 'Wire Cut & EDM', en: 'Spark Erosion', meet: 'P14–15', badge: 'edm',
    tldr: 'Motong logam super keras pakai percikan listrik. Kawat dan benda kerja nggak pernah nempel.' },
  { page: 'boss', q: '?b=uas', no: 'UAS', act: 3, ico: '👹', title: 'Boss UAS', en: 'Pertemuan 16', meet: 'P16', badge: 'uas', boss: true,
    tldr: 'Final boss. CNC, 3D print, laser, injeksi, EDM, semuanya keluar. Kalahkan untuk gelar tertinggi.' },
];
export const ACTS = {
  1: { title: 'Babak 1 · Bengkel Konvensional', sub: 'Tangan, mata, dan mesin manual. Pondasi semua machinist.' },
  2: { title: 'Babak 2 · Era Digital', sub: 'Mesin mulai pakai otak: CNC, G-code, dan 3D printing.' },
  3: { title: 'Babak 3 · Teknologi Modern', sub: 'Laser, plastik, dan listrik. Proses yang dipakai industri sekarang.' },
};

export const BADGES = {
  first: { ico: '👋', name: 'Hari Pertama', desc: 'Dapet XP pertama kamu. Welcome to the bengkel!' },
  k3: { ico: '🦺', name: 'Safety First', desc: 'Skor ≥ 90% di game Safety Briefing.' },
  gergaji: { ico: '🪚', name: 'Tukang Potong', desc: 'Skor kuis Mesin Gergaji ≥ 80.' },
  bubut: { ico: '🌀', name: 'Anak Bubut', desc: 'Skor kuis Mesin Bubut ≥ 80.' },
  bangku: { ico: '🔨', name: 'Tangan Besi', desc: 'Skor kuis Kerja Bangku ≥ 80.' },
  frais: { ico: '🌪️', name: 'Raja Frais', desc: 'Skor kuis Mesin Frais ≥ 80.' },
  drill: { ico: '🕳️', name: 'Pembuat Lubang', desc: 'Skor kuis Mesin Drill ≥ 80.' },
  gerinda: { ico: '✨', name: 'Si Paling Halus', desc: 'Skor kuis Mesin Gerinda ≥ 80.' },
  ukur: { ico: '📏', name: 'Quality Control', desc: 'Skor kuis Finishing & Pengukuran ≥ 80.' },
  cnc: { ico: '🖥️', name: 'Melek CNC', desc: 'Skor kuis Mesin CNC ≥ 80.' },
  printer: { ico: '🧱', name: 'Maker', desc: 'Skor kuis 3D Printing ≥ 80.' },
  laser: { ico: '🔦', name: 'Laser Master', desc: 'Skor kuis Laser Cutting ≥ 80.' },
  injeksi: { ico: '🧴', name: 'Plastic Pro', desc: 'Skor kuis Injection Molding ≥ 80.' },
  edm: { ico: '⚡', name: 'Penjinak Percikan', desc: 'Skor kuis Wire Cut & EDM ≥ 80.' },
  cnc1: { ico: '🤖', name: 'CNC Rookie', desc: 'Lulus level 3 di CNC Lab.' },
  cnc2: { ico: '🧙', name: 'G-code Wizard', desc: 'Lulus semua level CNC Lab.' },
  seniman: { ico: '🎨', name: 'Seniman CNC', desc: 'Menyelesaikan proyek bebas di CNC Lab.' },
  sparky: { ico: '🔌', name: 'Spark Engineer', desc: 'Menuntaskan 4 tantangan Lab EDM.' },
  millace: { ico: '🔩', name: 'Milling Ace', desc: 'Menuntaskan 4 tantangan Lab Frais Vertikal.' },
  lathepro: { ico: '🎛️', name: 'Lathe Setter', desc: 'Menuntaskan 4 tantangan Lab Bubut.' },
  moldoc: { ico: '🩺', name: 'Defect Doctor', desc: 'Menuntaskan 4 tantangan Lab Injection Molding.' },
  grindpro: { ico: '✨', name: 'Precision Grinder', desc: 'Menuntaskan 4 tantangan Lab Gerinda Datar.' },
  holemaster: { ico: '🕳️', name: 'Hole Master', desc: 'Menuntaskan 4 tantangan Lab Drill.' },
  cutplan: { ico: '🪚', name: 'Cut Planner', desc: 'Menuntaskan 4 tantangan Lab Gergaji Pita.' },
  uts: { ico: '🐉', name: 'Penakluk UTS', desc: 'Mengalahkan Boss UTS.' },
  uas: { ico: '👹', name: 'Penakluk UAS', desc: 'Mengalahkan Boss UAS.' },
  flawless: { ico: '💎', name: 'Flawless', desc: 'Menang boss battle tanpa kehilangan nyawa.' },
  penjelajah: { ico: '🧭', name: 'Penjelajah Bengkel', desc: 'Mengeklik 60 komponen mesin yang berbeda.' },
  sutradara: { ico: '🎬', name: 'Sutradara Simulasi', desc: 'Menonton Simulasi Lengkap di 5 mesin.' },
  mekanik: { ico: '🧩', name: 'Mata Mekanik', desc: 'Skor Kuis 3D ≥ 8 di 5 mesin.' },
  hitung: { ico: '🧮', name: 'Kalkulator Berjalan', desc: 'Memakai kalkulator di 4 mesin.' },
  sniper: { ico: '🎯', name: 'Sniper Ukur', desc: '10 jawaban benar di latihan membaca alat ukur.' },
  streak: { ico: '🔥', name: 'On Fire', desc: 'Streak 10 jawaban benar beruntun di Arena.' },
  arenapro: { ico: '🏆', name: 'Arena Pro', desc: '≥ 20 jawaban benar dalam satu sesi Arena.' },
  tamat: { ico: '👑', name: 'Tamat Semester', desc: 'Mengumpulkan semua badge kuis mesin dan kedua boss.' },
};

// Pangkat untuk mahasiswa semester 1
export const RANKS = [
  [0, 'Anak Baru Bengkel', '🔰'],
  [500, 'Operator Junior', '🔧'],
  [1500, 'Operator', '⚙️'],
  [3000, 'Machinist', '🛠️'],
  [4500, 'CNC Programmer', '🤖'],
  [6500, 'Master Manufaktur', '👑'],
];

// ---------- state ----------
let state = load();
const listeners = new Set();

function blank(name = '') { return { xp: 0, badges: [], keys: [], name, best: {}, plays: 0, prog: {} }; }
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && typeof s.xp === 'number') return { ...blank(), ...s, best: s.best || {}, prog: s.prog || {}, keys: s.keys || [], badges: s.badges || [] };
  } catch (e) { /* abaikan */ }
  return blank();
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* mode privat: tetap jalan tanpa simpan */ }
  listeners.forEach((fn) => fn(state));
}
// sinkron antar-tab
window.addEventListener('storage', (e) => { if (e.key === KEY) { state = load(); listeners.forEach((fn) => fn(state)); } });

export function onChange(fn) { listeners.add(fn); fn(state); return () => listeners.delete(fn); }
export function getState() { return state; }
export const has = (key) => state.keys.includes(key);
export const hasBadge = (id) => state.badges.includes(id);
export const count = (prefix) => state.keys.filter((k) => k.startsWith(prefix)).length;
export const pageId = () => (location.pathname.split('/').pop() || 'index.html').replace(/\.html?$/, '') || 'index';

// XP sekali per key (tidak dobel saat refresh)
export function award(key, amount, label, silent = false) {
  if (state.keys.includes(key)) return false;
  state.keys.push(key);
  state.xp += amount;
  save();
  if (!silent) toast(`<span class="x">+${amount} XP</span> ${label || ''}`);
  checkMeta();
  return true;
}
// XP berulang (Arena, safety, latihan)
export function gain(amount, label, silent = false) {
  if (!(amount > 0)) return;
  state.xp += Math.round(amount);
  state.plays = (state.plays || 0) + 1;
  save();
  if (!silent) toast(`<span class="x">+${Math.round(amount)} XP</span> ${label || ''}`);
  checkMeta();
}
export function badge(id) {
  if (!BADGES[id] || state.badges.includes(id)) return false;
  state.badges.push(id);
  save();
  const b = BADGES[id];
  toast(`<span class="b-big">${b.ico}</span><span>Badge baru: <b>${b.name}</b></span>`, 'badge', 3800);
  confetti();
  checkMeta();
  return true;
}
export function best(mode, score) {
  const prev = state.best[mode] || 0;
  if (score > prev) { state.best[mode] = score; save(); return prev > 0; }
  return false;
}
export function setProgress(page, done, total) {
  const p = state.prog[page];
  if (p && p[0] === done && p[1] === total) return;
  state.prog[page] = [done, total];
  save();
}
export function setName(n) { state.name = String(n || '').slice(0, 40); save(); }
export function reset() { state = blank(state.name); save(); }

// badge yang dihitung dari kumpulan key
function checkMeta() {
  const rules = [
    ['first', state.xp > 0],
    ['penjelajah', count('c-') >= 60],
    ['sutradara', new Set(state.keys.filter((k) => k.startsWith('seq-')).map((k) => k.split(':')[0])).size >= 5],
    ['mekanik', count('q3d-') >= 5],
    ['hitung', count('calc-') >= 4],
    ['tamat', ['gergaji', 'bubut', 'bangku', 'frais', 'drill', 'gerinda', 'ukur', 'cnc', 'printer', 'laser', 'injeksi', 'edm', 'uts', 'uas'].every((b) => state.badges.includes(b))],
  ];
  for (const [id, ok] of rules) if (ok && !state.badges.includes(id)) { badge(id); return; }
}

// ---------- pangkat ----------
export function rankOf(xp) {
  let r = RANKS[0], i = 0;
  RANKS.forEach((x, k) => { if (xp >= x[0]) { r = x; i = k; } });
  const next = RANKS[i + 1];
  return { i, min: r[0], title: r[1], ico: r[2], next: next ? next[0] : null, nextTitle: next ? next[1] : null };
}

// ---------- kode skor untuk klasemen ----------
const SALT = 'bengkelquest|polibatam|ms702';
const DAY0 = Date.UTC(2026, 0, 1);
function fnv(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}
const norm = (n) => String(n || '').trim().toLowerCase().replace(/\s+/g, ' ');
function check(name, xp, b, day) { return fnv(`${norm(name)}|${xp}|${b}|${day}|${SALT}`).toString(36).toUpperCase().padStart(7, '0').slice(-5); }
export function scoreCode(name = state.name) {
  const d = new Date();
  const day = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - DAY0) / 864e5);
  const xp = state.xp, b = state.badges.length;
  return `TM-${xp.toString(36).toUpperCase()}-${b.toString(36).toUpperCase()}-${day.toString(36).toUpperCase()}-${check(name, xp, b, day)}`;
}
export function verifyCode(name, code) {
  const m = String(code || '').trim().toUpperCase().match(/^TM-([0-9A-Z]+)-([0-9A-Z]+)-([0-9A-Z]+)-([0-9A-Z]{5})$/);
  if (!m) return { ok: false, why: 'Format kode tidak dikenali.' };
  const xp = parseInt(m[1], 36), b = parseInt(m[2], 36), day = parseInt(m[3], 36);
  const ok = check(name, xp, b, day) === m[4];
  return { ok, xp, badges: b, date: new Date(DAY0 + day * 864e5), rank: rankOf(xp), why: ok ? '' : 'Kode tidak cocok dengan nama ini (nama salah ketik, atau kode diubah).' };
}

// ---------- toast & confetti ----------
let stack;
export function toast(html, cls = '', ms = 2400) {
  if (!stack) {
    stack = document.createElement('div');
    stack.className = 'toast-stack xpui';
    stack.setAttribute('aria-live', 'polite');
    document.body.appendChild(stack);
  }
  const t = document.createElement('div');
  t.className = `toast ${cls}`;
  t.innerHTML = html;
  stack.appendChild(t);
  while (stack.children.length > 3) stack.firstElementChild.remove();
  t.animate([{ opacity: 0, transform: 'translateY(16px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1.3)' });
  setTimeout(() => {
    const a = t.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-10px)' }], { duration: 300 });
    a.onfinish = () => t.remove();
  }, ms);
}
export function confetti(n = 70) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div');
  box.className = 'confetti xpui';
  const cols = ['#ff7a1a', '#49c6f2', '#ffd166', '#3ddc97', '#ff4d6d', '#b9a7ff'];
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    p.style.background = cols[i % cols.length];
    p.style.left = `${50 + (Math.random() - 0.5) * 30}%`;
    box.appendChild(p);
    const dx = (Math.random() - 0.5) * 900, dy = -200 - Math.random() * 400;
    p.animate([
      { transform: 'translate(0,0) rotate(0)', opacity: 1 },
      { transform: `translate(${dx * 0.6}px, ${dy}px) rotate(${Math.random() * 360}deg)`, opacity: 1, offset: 0.4 },
      { transform: `translate(${dx}px, ${window.innerHeight * 0.5}px) rotate(${Math.random() * 720}deg)`, opacity: 0 },
    ], { duration: 1600 + Math.random() * 900, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' });
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 2700);
}

// ---------- UI: pil XP di header + laci badge ----------
const escA = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function initXpUi() {
  if (document.querySelector('.xp-pill')) return;
  const host = document.querySelector('[data-xp-host]') || document.querySelector('.site-header .wrap') || document.body;
  const pill = document.createElement('button');
  pill.type = 'button';
  pill.className = 'xp-pill xpui';
  pill.title = 'Lihat XP, pangkat, dan badge';
  pill.innerHTML = '<span class="r-ico"></span><span>⚡ <span class="xp-num">0</span> XP</span><span class="b-wrap">🏅 <span class="b-count">0</span></span><span class="xp-bar"><i></i></span>';
  host.appendChild(pill);

  const drawer = document.createElement('div');
  drawer.className = 'drawer xpui';
  drawer.id = 'badge-drawer';
  drawer.setAttribute('role', 'dialog');
  drawer.setAttribute('aria-modal', 'true');
  drawer.setAttribute('aria-label', 'XP dan koleksi badge');
  drawer.innerHTML = `<div class="drawer-panel">
      <div class="drawer-head"><h3>🏅 Koleksi badge · <span class="d-xp">0</span> XP</h3><button type="button" class="icon-btn" data-close aria-label="Tutup">✕</button></div>
      <div class="score-box"></div>
      <div class="badge-grid"></div>
      <p class="muted small drawer-foot">Progres tersimpan di browser ini saja (tanpa login). Ganti HP/laptop = mulai dari nol. <button type="button" class="link-btn" data-reset>reset progres</button></p>
    </div>`;
  document.body.appendChild(drawer);

  const num = pill.querySelector('.xp-num');
  let shown = state.xp, lastRank = rankOf(state.xp).i;
  onChange((s) => {
    const from = shown, to = s.xp; shown = to;
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 600);
      num.textContent = Math.round(from + (to - from) * k);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    if (to > from) pill.animate([{ transform: 'scale(1.12)' }, { transform: 'none' }], { duration: 400, easing: 'ease-out' });
    pill.querySelector('.b-count').textContent = s.badges.length;
    const r = rankOf(s.xp);
    pill.querySelector('.r-ico').textContent = r.ico;
    pill.querySelector('.xp-bar i').style.width = `${r.next ? ((s.xp - r.min) / (r.next - r.min)) * 100 : 100}%`;
    pill.title = `${r.title} · ${s.xp} XP`;
    if (r.i > lastRank) {
      toast(`<span class="b-big">${r.ico}</span><span>Naik pangkat! Sekarang kamu <b>${r.title}</b></span>`, 'badge rank', 4200);
      confetti(110);
    }
    lastRank = r.i;
    if (drawer.classList.contains('open')) render();
  });

  const grid = drawer.querySelector('.badge-grid');
  function render() {
    grid.innerHTML = Object.entries(BADGES).map(([id, b]) => `
      <div class="badge-item ${state.badges.includes(id) ? 'got' : ''}">
        <span class="b-ico">${b.ico}</span><b>${b.name}</b><span class="muted">${b.desc}</span>
      </div>`).join('');
    drawer.querySelector('.d-xp').textContent = state.xp;
    const box = drawer.querySelector('.score-box');
    const r = rankOf(state.xp);
    const pct = r.next ? Math.round(((state.xp - r.min) / (r.next - r.min)) * 100) : 100;
    box.innerHTML = `<div class="rank-line"><span class="rank-ico">${r.ico}</span><div><b>${r.title}</b><small>${r.next ? `${r.next - state.xp} XP lagi menuju ${r.nextTitle}` : 'Pangkat tertinggi. GG!'}</small></div></div>
      <div class="rank-track"><i style="width:${pct}%"></i></div>
      <ol class="rank-steps">${RANKS.map((x, k) => `<li class="${k < r.i ? 'done' : k === r.i ? 'now' : ''}" title="${x[1]} · ${x[0]} XP">${x[2]}</li>`).join('')}</ol>
      <label class="score-label">Nama untuk klasemen<input type="text" class="score-name" maxlength="40" placeholder="nama lengkap kamu" value="${escA(state.name || '')}"></label>
      <button class="btn small primary" type="button" data-code>🎟️ Buat kode skor</button>
      <div class="score-code" aria-live="polite"></div>
      <p class="muted small" style="margin:0">Kirim kode ini ke dosen untuk papan klasemen. Kode berisi XP, jumlah badge, dan tanggal.</p>`;
    box.querySelector('[data-code]').onclick = () => {
      const n = box.querySelector('.score-name').value.trim();
      if (n.length < 3) { box.querySelector('.score-code').textContent = 'Isi nama dulu (minimal 3 huruf).'; return; }
      setName(n);
      const code = scoreCode(n);
      box.querySelector('.score-code').innerHTML = `<code>${code}</code><span class="muted small">${escA(n)} · ${state.xp} XP · ${state.badges.length} badge</span>`;
    };
  }
  pill.addEventListener('click', () => { render(); drawer.classList.add('open'); drawer.querySelector('[data-close]').focus(); });
  drawer.addEventListener('click', (e) => {
    if (e.target === drawer || e.target.closest('[data-close]')) drawer.classList.remove('open');
    const rb = e.target.closest('[data-reset]');
    if (rb) {
      if (rb.dataset.armed) { reset(); render(); rb.textContent = 'reset progres'; delete rb.dataset.armed; }
      else { rb.dataset.armed = '1'; rb.textContent = 'yakin? semua XP hilang. klik lagi'; }
    }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') drawer.classList.remove('open'); });
}

// XP baca: tiap bagian materi (h2 di section.content) yang terlihat = +5 XP diam-diam
export function initReadXp() {
  const page = pageId();
  const secs = [...document.querySelectorAll('main section.content, main section[id]')].filter((s) => s.querySelector('h2'));
  if (!secs.length || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((ents) => {
    ents.forEach((en) => {
      if (!en.isIntersecting) return;
      const i = secs.indexOf(en.target);
      award(`read-${page}-${i}`, 5, '', true);
      io.unobserve(en.target);
    });
  }, { threshold: 0.35 });
  secs.forEach((s) => io.observe(s));
}

// Menu satu baris di layar kecil: geser agar halaman aktif terlihat
function centerNav() {
  const nav = document.querySelector('.site-header nav');
  const cur = nav && nav.querySelector('[aria-current="page"]');
  if (cur && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = cur.offsetLeft - nav.clientWidth / 2 + cur.offsetWidth / 2;
}

function boot() { initXpUi(); initReadXp(); centerNav(); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
