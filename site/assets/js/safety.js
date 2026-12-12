// Game K3: geser kartu kiri (bahaya) / kanan (aman).
import { award, gain, badge, best, confetti } from './xp.js';
import { shuffle } from './bank.js';

const CARDS = [
  { ico: '🧤', t: 'Pakai sarung tangan kain biar tangan nggak kotor waktu ngebubut.', ok: false, why: 'Sarung tangan bisa ketarik benda kerja yang berputar, tangan ikut kegulung. Di dekat bagian berputar: tanpa sarung tangan.' },
  { ico: '🥽', t: 'Kacamata safety dipakai dari masuk bengkel sampai keluar.', ok: true, why: 'Geram bisa terlempar kapan aja, bahkan dari mesin temanmu.' },
  { ico: '🔑', t: 'Chuck key ditinggal nempel di chuck, biar gampang dicari nanti.', ok: false, why: 'Begitu mesin ON, chuck key bisa terlempar kencang kayak peluru. Cabut setiap selesai dipakai.' },
  { ico: '💇', t: 'Rambut panjang diikat dan dimasukkan ke dalam topi sebelum nyalain mesin.', ok: true, why: 'Rambut yang tergerai bisa tergulung spindle dalam sepersekian detik.' },
  { ico: '🖐️', t: 'Geram di meja frais dibersihin pakai tangan, soalnya cepet.', ok: false, why: 'Geram itu tajam dan panas. Pakai kuas atau pengait geram, saat mesin mati.' },
  { ico: '📏', t: 'Ngukur diameter benda kerja pakai jangka sorong pas mesin masih muter pelan.', ok: false, why: 'Ukur hanya saat mesin berhenti total. Jangka sorong bisa ketarik, dan hasil ukurnya juga nggak akurat.' },
  { ico: '🗜️', t: 'Benda kerja di mesin drill dijepit ragum, ragumnya juga ditahan/diklem.', ok: true, why: 'Mata bor bisa "nyangkut" dan bikin benda kerja ikut muter. Tangan bukan ragum.' },
  { ico: '🛑', t: 'Sebelum mulai, cek dulu letak tombol emergency stop.', ok: true, why: 'Pas panik, nggak ada waktu buat nyari tombol.' },
  { ico: '💨', t: 'Serbuk gram di mesin ditiup pakai mulut biar bersih.', ok: false, why: 'Serbuk bisa masuk mata. Pakai kuas atau vakum.' },
  { ico: '⌚', t: 'Jam tangan dan cincin dilepas sebelum kerja di mesin bubut.', ok: true, why: 'Perhiasan bisa tersangkut bagian berputar.' },
  { ico: '🌀', t: 'Ngerem chuck yang masih muter pakai telapak tangan biar cepet berhenti.', ok: false, why: 'Tunggu berhenti sendiri. Tangan bisa terluka parah atau tertarik.' },
  { ico: '👟', t: 'Pakai sepatu safety, bukan sandal, selama praktik.', ok: true, why: 'Benda kerja atau perkakas berat bisa jatuh ke kaki.' },
  { ico: '🪨', t: 'Roda gerinda yang retak tipis tetap dipakai, yang penting masih muter.', ok: false, why: 'Roda gerinda retak bisa pecah dan terlempar. Cek bunyi (ring test) dan ganti kalau retak.' },
  { ico: '📐', t: 'Tool rest gerinda duduk disetel maks 3 mm dari roda.', ok: true, why: 'Celah besar bikin benda kerja terjepit di antara roda dan tool rest.' },
  { ico: '📱', t: 'Main HP sambil nunggu mesin CNC jalan otomatis.', ok: false, why: 'Operator harus tetap mengawasi dan siap menekan emergency stop.' },
  { ico: '🚪', t: 'Pintu mesin CNC ditutup sebelum Cycle Start.', ok: true, why: 'Pintu pelindung menahan geram dan cairan pendingin yang terlempar.' },
  { ico: '🔦', t: 'Ngintip sinar laser cutting langsung tanpa kacamata khusus, cuma sebentar kok.', ok: false, why: 'Sinar laser (pantulannya juga) bisa merusak retina permanen, bahkan sekejap.' },
  { ico: '🧴', t: 'Nyentuh nozzle mesin injection molding buat ngecek udah panas apa belum.', ok: false, why: 'Nozzle & barrel bisa 200–300 °C. Lihat indikator suhu, pakai sarung tangan tahan panas.' },
  { ico: '🧹', t: 'Lantai di sekitar mesin dibersihin dari oli dan geram tiap selesai praktik.', ok: true, why: 'Lantai licin = jatuh di dekat mesin = bahaya ganda.' },
  { ico: '🙋', t: 'Mesin bunyi aneh? Matikan, lapor instruktur, jangan bongkar sendiri.', ok: true, why: 'Perbaikan mesin hanya oleh orang yang berwenang.' },
  { ico: '👕', t: 'Lengan wearpack digulung longgar dan dibiarkan terbuka biar adem.', ok: false, why: 'Lengan longgar bisa ketarik. Kancingkan atau gulung rapat.' },
  { ico: '⚡', t: 'Mesin EDM disentuh elektrodanya waktu proses jalan, buat ngecek posisi.', ok: false, why: 'Ada tegangan listrik pada elektroda. Cek posisi saat generator mati.' },
];
const ROUND = 14;

const root = document.getElementById('game');
let deck, i, score, streak, bestStreak, busy;

function start() {
  deck = shuffle(CARDS).slice(0, ROUND);
  i = 0; score = 0; streak = 0; bestStreak = 0; busy = false;
  root.innerHTML = `
    <div class="game-hud"><span id="s-n">Kartu 1/${ROUND}</span><span class="combo" id="s-combo"></span><span class="sp">✅ <b id="s-score">0</b></span></div>
    <div class="swipe-zone" id="zone"></div>
    <div class="swipe-btns"><button type="button" class="btn bad" data-a="0">❌ Bahaya</button><button type="button" class="btn good" data-a="1">✅ Aman</button></div>
    <div class="game-feedback" id="fb" aria-live="polite"></div>`;
  root.querySelector('.swipe-btns').addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b) answer(b.dataset.a === '1'); });
  show();
}
function show() {
  const c = deck[i];
  const zone = root.querySelector('#zone');
  zone.innerHTML = `<div class="swipe-card" tabindex="0" aria-label="${c.t}"><span class="stamp l">BAHAYA</span><span class="stamp r">AMAN</span><div class="sc-ico">${c.ico}</div><p>${c.t}</p><small class="muted">geser ← bahaya · aman →</small></div>`;
  const card = zone.firstElementChild;
  card.animate([{ opacity: 0, transform: 'translateY(30px) scale(.95)' }, { opacity: 1, transform: 'none' }], { duration: 250, easing: 'ease-out' });
  drag(card);
  root.querySelector('#s-n').textContent = `Kartu ${i + 1}/${ROUND}`;
}
function drag(card) {
  let x0 = null, dx = 0;
  const sl = card.querySelector('.stamp.l'), sr = card.querySelector('.stamp.r');
  card.addEventListener('pointerdown', (e) => { if (busy) return; x0 = e.clientX; card.setPointerCapture(e.pointerId); card.style.transition = 'none'; });
  card.addEventListener('pointermove', (e) => {
    if (x0 === null) return;
    dx = e.clientX - x0;
    card.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
    sl.style.opacity = Math.max(0, -dx / 90); sr.style.opacity = Math.max(0, dx / 90);
  });
  const up = () => {
    if (x0 === null) return;
    x0 = null;
    if (Math.abs(dx) > 90) answer(dx > 0);
    else { card.style.transition = 'transform .2s'; card.style.transform = ''; sl.style.opacity = 0; sr.style.opacity = 0; }
    dx = 0;
  };
  card.addEventListener('pointerup', up); card.addEventListener('pointercancel', up);
}
function answer(safe) {
  if (busy || i >= deck.length) return;
  busy = true;
  const c = deck[i];
  const ok = safe === c.ok;
  const card = root.querySelector('.swipe-card');
  card.style.transition = 'transform .35s, opacity .35s';
  card.style.transform = `translateX(${safe ? 520 : -520}px) rotate(${safe ? 24 : -24}deg)`;
  card.style.opacity = '0';
  if (ok) { score++; streak++; bestStreak = Math.max(bestStreak, streak); } else { streak = 0; if (navigator.vibrate) navigator.vibrate(80); }
  root.querySelector('#s-score').textContent = score;
  root.querySelector('#s-combo').textContent = streak >= 3 ? `🔥 combo ×${streak}` : '';
  const fb = root.querySelector('#fb');
  fb.innerHTML = `<p class="${ok ? 'good' : 'bad'}-text"><b>${ok ? 'Betul!' : 'Ups.'}</b> Itu <b>${c.ok ? 'AMAN ✅' : 'BAHAYA ❌'}</b>. ${c.why}</p>`;
  if (!ok) root.classList.add('shake');
  setTimeout(() => {
    root.classList.remove('shake');
    i++; busy = false;
    if (i < deck.length) show(); else end();
  }, ok ? 1300 : 2600);
}
function end() {
  const pct = Math.round((score / ROUND) * 100);
  const xp = score * 5 + bestStreak * 3;
  const rec = best('safety', pct);
  gain(xp, `🦺 Safety Briefing (${score}/${ROUND})`);
  award('safety-first-run', 30, 'Selesai briefing pertama', true);
  if (pct >= 90) { badge('k3'); confetti(); }
  root.innerHTML = `
    <div class="center">
      <div class="big-ico">${pct >= 90 ? '🦺' : pct >= 70 ? '👷' : '🚑'}</div>
      <h2>Skor ${score}/${ROUND} · ${pct}%</h2>
      <p>${pct >= 90 ? 'Lulus briefing! Kamu siap masuk bengkel. Lanjut ke misi berikutnya.' : pct >= 70 ? 'Lumayan, tapi di bengkel "lumayan" belum cukup. Butuh ≥ 90% buat badge.' : 'Waduh, instruktur bakal nahan kamu di pintu. Baca cheat sheet di bawah, terus coba lagi.'}</p>
      <p class="muted">Combo terbaik ×${bestStreak} · +${xp} XP${rec ? ' · 🏆 rekor baru!' : ''}</p>
      <div class="hero-cta" style="justify-content:center"><button type="button" class="btn primary big" id="again">↻ Main lagi</button><a class="btn big" href="${pct >= 90 ? 'mesin-gergaji.html' : '#apd-title'}">${pct >= 90 ? 'Misi 01: Gergaji ▶' : 'Baca cheat sheet'}</a></div>
    </div>`;
  root.querySelector('#again').addEventListener('click', start);
}
document.addEventListener('keydown', (e) => {
  if (e.target.matches('input, textarea')) return;
  if (e.key === 'ArrowLeft') answer(false);
  if (e.key === 'ArrowRight') answer(true);
});
start();
