// Boss Battle UTS / UAS: kuis campuran dengan HP boss, 3 nyawa, dan timer per soal.
import { award, gain, badge, best, confetti } from './xp.js';
import { loadBank, prep, shuffle } from './bank.js';

const BOSSES = {
  uts: {
    name: 'Gearzilla', ico: '🐉', title: 'Boss UTS · Gearzilla', eyebrow: 'Pertemuan 8 · Ujian Tengah Semester',
    lead: 'Naga roda gigi yang ngumpulin semua materi Pertemuan 1–7: gergaji, bubut, kerja bangku, frais, drill, gerinda, finishing, CNC, dan 3D printing. Jawab benar buat ngasih damage. Salah atau kehabisan waktu = nyawa kamu berkurang.',
    pages: ['mesin-gergaji', 'mesin-bubut', 'kerja-bangku', 'mesin-frais', 'mesin-drill', 'mesin-gerinda', 'finishing', 'mesin-cnc', 'printer-3d'],
    hp: 12, time: 25, xp: 300, badge: 'uts', next: ['laser-cutting.html', 'Misi 11: Laser ▶'],
  },
  uas: {
    name: 'Mecha Overlord', ico: '👹', title: 'Boss UAS · Mecha Overlord', eyebrow: 'Pertemuan 16 · Ujian Akhir Semester',
    lead: 'Final boss. Robot pabrik yang menguasai CNC milling & turning, 3D printing, laser cutting, injection molding, wire cut & EDM. Lebih tebal, lebih cepat. Kalahkan untuk tamat semester.',
    pages: ['mesin-cnc', 'printer-3d', 'laser-cutting', 'injection-molding', 'mesin-edm'],
    hp: 15, time: 22, xp: 400, badge: 'uas', next: ['arena.html', 'Lanjut farming di Arena ⚔️'],
  },
};
const id = new URLSearchParams(location.search).get('b') === 'uas' ? 'uas' : 'uts';
const B = BOSSES[id];
document.getElementById('boss-title').textContent = B.title;
document.getElementById('boss-eyebrow').textContent = B.eyebrow;
document.getElementById('boss-lead').textContent = B.lead;
document.title = `${B.title} · Bengkel Quest`;
const nav = document.querySelector('.site-header nav a[href="index.html"]');
if (nav) nav.setAttribute('aria-current', 'page');

const root = document.getElementById('game');
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let bank = [], pool = [], hp, lives, correct, asked, streak, timer, tStart, locked, q;

function intro() {
  root.innerHTML = `
    <div class="center">
      <div class="big-ico">${B.ico}</div>
      <h2>${B.name}</h2>
      <p>HP boss <b>${B.hp}</b> · Nyawa kamu <b>❤️❤️❤️</b> · <b>${B.time} detik</b> per soal</p>
      <p class="muted small">Jawab cepat (sisa waktu ≥ 60%) = <b>critical hit</b> 2 damage. Streak 3+ juga bikin damage ekstra. Menang tanpa kehilangan nyawa = badge 💎 Flawless.</p>
      <button type="button" class="btn primary big" id="go">⚔️ Mulai battle</button>
    </div>`;
  root.querySelector('#go').addEventListener('click', start);
}
function start() {
  pool = shuffle(bank); hp = B.hp; lives = 3; correct = 0; asked = 0; streak = 0;
  root.innerHTML = `
    <div class="boss-bar"><span class="boss-face" id="face">${B.ico}</span><div><div class="hp"><i id="hp" style="width:100%"></i></div><small class="muted" id="hp-t">${B.name} · HP ${hp}/${B.hp}</small></div><span class="hearts" id="lives"></span></div>
    <div class="timer"><i id="timer"></i></div>
    <div id="qbox"></div>`;
  next();
}
function hud() {
  root.querySelector('#hp').style.width = `${(hp / B.hp) * 100}%`;
  root.querySelector('#hp-t').textContent = `${B.name} · HP ${Math.max(0, hp)}/${B.hp}${streak >= 3 ? ` · 🔥 streak ${streak}` : ''}`;
  root.querySelector('#lives').textContent = '❤️'.repeat(lives) + '🖤'.repeat(3 - lives);
}
function next() {
  hud();
  if (hp <= 0) return end(true);
  if (lives <= 0) return end(false);
  if (!pool.length) pool = shuffle(bank);
  q = prep(pool.pop());
  asked++; locked = false;
  const box = root.querySelector('#qbox');
  box.innerHTML = `
    <p class="game-src">Soal ${asked} · ${esc(q.src)}</p>
    <p class="game-q">${esc(q.q)}</p>
    <div class="game-opts options">${q.options.map((o, j) => `<button type="button" class="option" data-j="${j}"><b>${'ABCD'[j]}.</b> ${esc(o)}</button>`).join('')}</div>
    <div class="game-feedback" id="fb" aria-live="polite"></div>`;
  box.querySelector('.game-opts').addEventListener('click', (e) => { const b = e.target.closest('[data-j]'); if (b) pick(+b.dataset.j); });
  tStart = performance.now();
  cancelAnimationFrame(timer);
  const bar = root.querySelector('#timer');
  const tick = (now) => {
    const left = 1 - (now - tStart) / (B.time * 1000);
    bar.style.transform = `scaleX(${Math.max(0, left)})`;
    if (left <= 0) pick(-1); else if (!locked) timer = requestAnimationFrame(tick);
  };
  timer = requestAnimationFrame(tick);
}
function pick(j) {
  if (locked) return;
  locked = true;
  cancelAnimationFrame(timer);
  const ok = j === q.answer;
  const frac = 1 - (performance.now() - tStart) / (B.time * 1000);
  root.querySelectorAll('.option').forEach((o) => {
    o.disabled = true;
    if (+o.dataset.j === q.answer) o.classList.add('correct');
    else if (+o.dataset.j === j) o.classList.add('wrong');
  });
  let msg;
  if (ok) {
    correct++; streak++;
    const crit = frac >= 0.6, dmg = 1 + (crit ? 1 : 0) + (streak >= 3 ? 1 : 0);
    hp -= dmg;
    const face = root.querySelector('#face');
    face.classList.remove('hit'); void face.offsetWidth; face.classList.add('hit');
    msg = `<p class="good-text"><b>${crit ? '💥 CRITICAL! ' : '⚔️ Kena! '}−${dmg} HP</b> ${esc(q.explain || '')}</p>`;
  } else {
    lives--; streak = 0;
    root.classList.add('shake');
    if (navigator.vibrate) navigator.vibrate(120);
    msg = `<p class="bad-text"><b>${j < 0 ? '⏰ Waktu habis!' : '🩸 Kena serangan balik!'} −1 nyawa.</b> ${esc(q.explain || '')}</p>`;
  }
  hud();
  const fb = root.querySelector('#fb');
  fb.innerHTML = `${msg}<button type="button" class="btn primary" id="nx" style="margin-top:10px">${hp <= 0 ? 'Lihat hasil 🏆' : lives <= 0 ? 'Lihat hasil' : 'Lanjut ▶'}</button>`;
  const nx = fb.querySelector('#nx');
  nx.focus({ preventScroll: true });
  nx.addEventListener('click', () => { root.classList.remove('shake'); next(); });
}
function end(win) {
  cancelAnimationFrame(timer);
  const acc = Math.round((correct / asked) * 100);
  gain(correct * 5, `${B.ico} ${correct} jawaban benar`);
  if (win) {
    award(`boss-${id}`, B.xp, `${B.ico} ${B.name} dikalahkan!`);
    badge(B.badge);
    if (lives === 3) badge('flawless');
    best(`boss-${id}`, lives);
    confetti(140);
  }
  root.innerHTML = `
    <div class="center">
      <div class="big-ico">${win ? '🏆' : '💀'}</div>
      <h2>${win ? `${B.name} tumbang!` : 'Kamu tumbang…'}</h2>
      <p>${win ? `GG! Sisa nyawa ${'❤️'.repeat(lives)}. ${lives === 3 ? 'Flawless victory 💎' : ''}` : `HP ${B.name} tinggal ${hp}/${B.hp}. Pelajari lagi misi yang belum tuntas, lalu revenge.`}</p>
      <p class="muted">${correct} benar dari ${asked} soal · akurasi ${acc}% · +${correct * 5 + (win ? B.xp : 0)} XP</p>
      <div class="hero-cta" style="justify-content:center"><button type="button" class="btn primary big" id="again">${win ? '↻ Main lagi' : '⚔️ Revenge'}</button>${win ? `<a class="btn big" href="${B.next[0]}">${B.next[1]}</a>` : '<a class="btn big" href="index.html#peta">🗺️ Peta Misi</a>'}</div>
    </div>`;
  root.querySelector('#again').addEventListener('click', start);
}

root.innerHTML = '<p class="muted center">Memanggil boss…</p>';
loadBank(B.pages, { components: true }).then((b) => { bank = b; intro(); })
  .catch((e) => { console.error(e); root.innerHTML = '<p>Bank soal gagal dimuat. Buka halaman ini lewat web server, lalu muat ulang.</p>'; });
document.addEventListener('keydown', (e) => {
  if (locked || !q || !root.querySelector('.option')) return;
  const k = { 1: 0, 2: 1, 3: 2, 4: 3, a: 0, b: 1, c: 2, d: 3 }[e.key.toLowerCase()];
  if (k !== undefined) pick(k);
});
