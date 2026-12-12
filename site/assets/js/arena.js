// Arena: time attack 60 detik, soal acak dari semua mesin. XP berulang.
import { gain, badge, best, getState, confetti } from './xp.js';
import { loadBank, prep, shuffle, SOURCES } from './bank.js';

const DUR = 60;
const root = document.getElementById('game');
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let bank = [], pool, q, score, wrong, streak, top, endAt, raf, locked;

function intro() {
  const b = getState().best;
  root.innerHTML = `
    <div class="center">
      <div class="big-ico">⚔️</div>
      <h2>Siap? 60 detik.</h2>
      <p>${bank.length} soal di bank. Benar = +1 poin. Salah = −3 detik. Rekor kamu: <b>${b.arena || 0}</b> benar · streak terbaik <b>${b.arenaStreak || 0}</b>.</p>
      <p class="muted small">Pintasan keyboard: 1–4 atau A–D.</p>
      <button type="button" class="btn primary big" id="go">▶ Gas!</button>
    </div>`;
  root.querySelector('#go').addEventListener('click', start);
}
function start() {
  pool = shuffle(bank); score = 0; wrong = 0; streak = 0; top = 0;
  endAt = performance.now() + DUR * 1000;
  root.innerHTML = `
    <div class="game-hud"><span>⏱️ <b id="t">${DUR}</b> s</span><span class="combo" id="streak"></span><span class="sp">✅ <b id="sc">0</b> · ❌ <b id="wr">0</b></span></div>
    <div class="timer"><i id="bar"></i></div>
    <div id="qbox"></div>`;
  const loop = (now) => {
    const left = (endAt - now) / 1000;
    root.querySelector('#t').textContent = Math.max(0, Math.ceil(left));
    root.querySelector('#bar').style.transform = `scaleX(${Math.max(0, left / DUR)})`;
    if (left <= 0) end(); else raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  next();
}
function next() {
  if (!pool.length) pool = shuffle(bank);
  q = prep(pool.pop());
  locked = false;
  root.querySelector('#qbox').innerHTML = `
    <p class="game-src">${esc(q.src)}</p>
    <p class="game-q">${esc(q.q)}</p>
    <div class="game-opts options">${q.options.map((o, j) => `<button type="button" class="option" data-j="${j}"><b>${'ABCD'[j]}.</b> ${esc(o)}</button>`).join('')}</div>`;
  root.querySelector('.game-opts').addEventListener('click', (e) => { const b = e.target.closest('[data-j]'); if (b) pick(+b.dataset.j); });
}
function pick(j) {
  if (locked) return;
  locked = true;
  const ok = j === q.answer;
  root.querySelectorAll('.option').forEach((o) => {
    o.disabled = true;
    if (+o.dataset.j === q.answer) o.classList.add('correct');
    else if (+o.dataset.j === j) o.classList.add('wrong');
  });
  if (ok) { score++; streak++; top = Math.max(top, streak); if (streak === 10) badge('streak'); }
  else { wrong++; streak = 0; endAt -= 3000; root.classList.add('shake'); }
  root.querySelector('#sc').textContent = score;
  root.querySelector('#wr').textContent = wrong;
  root.querySelector('#streak').textContent = streak >= 3 ? `🔥 ×${streak}` : '';
  setTimeout(() => { root.classList.remove('shake'); if (performance.now() < endAt) next(); }, ok ? 350 : 1100);
}
function end() {
  cancelAnimationFrame(raf);
  locked = true;
  const xp = score * 4 + top * 2;
  const rec = best('arena', score);
  best('arenaStreak', top);
  if (xp > 0) gain(xp, `⚔️ Arena: ${score} benar`);
  if (score >= 20) badge('arenapro');
  if (rec) confetti();
  const acc = score + wrong ? Math.round((score / (score + wrong)) * 100) : 0;
  root.innerHTML = `
    <div class="center">
      <div class="big-ico">${score >= 20 ? '🏆' : score >= 10 ? '🔥' : '⏱️'}</div>
      <h2>${score} benar · akurasi ${acc}%</h2>
      <p>Streak terbaik ×${top} · +${xp} XP${rec ? ' · <b>🏆 REKOR BARU!</b>' : ''}</p>
      <p class="muted small">Rekor pribadi: ${getState().best.arena || score} benar.</p>
      <div class="hero-cta" style="justify-content:center"><button type="button" class="btn primary big" id="again">↻ Main lagi</button><a class="btn big" href="index.html#peta">🗺️ Peta Misi</a></div>
    </div>`;
  root.querySelector('#again').addEventListener('click', start);
}
root.innerHTML = '<p class="muted center">Memuat bank soal…</p>';
loadBank(Object.keys(SOURCES), { components: true }).then((b) => { bank = b; intro(); })
  .catch((e) => { console.error(e); root.innerHTML = '<p>Bank soal gagal dimuat. Buka halaman ini lewat web server, lalu muat ulang.</p>'; });
document.addEventListener('keydown', (e) => {
  if (locked || !q || !root.querySelector('.option')) return;
  const k = { 1: 0, 2: 1, 3: 2, 4: 3, a: 0, b: 1, c: 2, d: 3 }[e.key.toLowerCase()];
  if (k !== undefined) pick(k);
});
