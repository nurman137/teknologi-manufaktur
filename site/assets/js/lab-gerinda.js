// Lab Gerinda Datar: pilih roda dari kodenya, cek batas putaran (K3), gerinda ke
// ukuran pakai downfeed + spark out, dan rencana pemakanan (pass + cross feed).
import { $, $$, shuffle, pick, f, num, winBox, initLab } from './lab-core.js';

export function initGerindaLab(root) {
  initLab(root, {
    page: 'mesin-gerinda',
    title: '✨ Lab Gerinda Datar: Precision Grinder',
    intro: 'Gerinda datar = finishing presisi sampai seperseribu milimeter. Tuntaskan 4 tantangan untuk badge <b>✨ Precision Grinder</b>.',
    badge: 'grindpro',
    stages: [
      { id: 'roda', ico: '🛞', name: 'Pilih Roda', xp: 40, sub: 'Baca kode A 46 K 5 V', run: stageRoda },
      { id: 'k3', ico: '🦺', name: 'Cek Roda (K3)', xp: 40, sub: 'Kecepatan keliling vs label roda', run: stageK3 },
      { id: 'ukuran', ico: '🎯', name: 'Gerinda ke Ukuran', xp: 60, sub: 'Downfeed, spark out, mikrometer', run: stageUkuran },
      { id: 'rencana', ico: '🗒️', name: 'Rencana Pemakanan', xp: 50, sub: 'Jumlah pass & langkah cross feed', run: stageRencana },
    ],
  });
}

// ======================================================================
// 1. Pilih Roda. Kode: abrasif · grit · grade · struktur · bond
const JOBS = [
  { t: '<b>Baja perkakas yang sudah dikeraskan</b> (±60 HRC), finishing halus.', w: ['A', 60, 'H', 8, 'V'] },
  { t: '<b>HSS yang dikeraskan</b>, pemakanan kasar.', w: ['A', 46, 'H', 8, 'V'] },
  { t: '<b>Baja lunak (mild steel)</b>, pemakanan kasar.', w: ['A', 46, 'K', 5, 'V'] },
  { t: '<b>Baja lunak (mild steel)</b>, finishing halus.', w: ['A', 80, 'K', 5, 'V'] },
  { t: '<b>Besi tuang</b>, pemakanan kasar.', w: ['C', 46, 'J', 8, 'V'] },
  { t: '<b>Kuningan</b>, finishing halus.', w: ['C', 80, 'J', 8, 'V'] },
  { t: 'Mengasah <b>sisipan carbide</b> (bukan pakai roda intan).', w: ['C', 80, 'H', 8, 'V'] },
];
const code = (w) => w.join(' ');
const fine = (g) => g >= 60;
const soft = (g) => g <= 'H';
function rodaWhy(j) {
  const [ab, gr, gd] = j.w;
  return [
    ab === 'A' ? '<b>A</b> (aluminium oksida) untuk baja.' : '<b>C</b> (silikon karbida) untuk besi tuang, non-ferro, dan carbide.',
    fine(gr) ? `Grit <b>${gr}</b> halus untuk finishing.` : `Grit <b>${gr}</b> sedang-kasar untuk buang material.`,
    soft(gd) ? `Grade <b>${gd}</b> lunak karena bahannya keras: butir tumpul cepat lepas, roda tetap tajam dan nggak bikin burn.` : `Grade <b>${gd}</b> sedang karena bahannya lunak.`,
  ].join(' ');
}
function distractors(w) {
  const [ab, gr, gd, st, bd] = w;
  return [
    [ab === 'A' ? 'C' : 'A', gr, gd, st, bd],
    [ab, fine(gr) ? 36 : 100, gd, st, bd],
    [ab, gr, soft(gd) ? 'R' : 'E', st, bd],
  ];
}
function stageRoda(body, onWin) {
  const N = 6, NEED = 5;
  let qs, i, ok;
  const start = () => { qs = shuffle(JOBS).slice(0, N); i = 0; ok = 0; q(); };
  const q = () => {
    if (i >= N) return end();
    const j = qs[i], ans = code(j.w);
    const opts = shuffle([ans, ...distractors(j.w).map(code)]);
    body.innerHTML = `
      <div class="lab-meta"><span>Job ${i + 1}/${N}</span><span>Benar: <b>${ok}</b> · target ${NEED}</span></div>
      <p class="eyebrow">🛞 Rak roda gerinda</p>
      <p class="lab-q">${j.t} Roda mana yang dipasang?</p>
      <div class="lab-opts wheel-opts">${opts.map((c) => `<button class="btn" data-v="${c}">${c}</button>`).join('')}</div>
      <p class="lab-fb" aria-live="polite"></p>
      <details class="lab-hint"><summary>💡 Clue</summary><p>Urutan kode: <b>abrasif · grit · grade · struktur · bond</b>. A buat baja, C buat besi tuang/non-ferro/carbide. Grit kecil = kasar. Bahan keras → roda lunak (A–H), bahan lunak → roda lebih keras.</p></details>`;
    body.onclick = (e) => {
      const b = e.target.closest('[data-v]');
      if (!b || body.dataset.lock) return;
      body.dataset.lock = 1;
      const right = b.dataset.v === ans;
      if (right) ok++;
      $$('[data-v]', body).forEach((x) => { x.disabled = true; if (x.dataset.v === ans) x.classList.add('right'); });
      if (!right) b.classList.add('wrong');
      $('.lab-fb', body).innerHTML = `<span class="${right ? 'good-text' : 'bad-text'}"><b>${right ? 'Bener!' : `Yang pas: ${ans}.`}</b></span> ${rodaWhy(j)}
        <br><button class="btn small primary" data-go>${i + 1 < N ? 'Job berikutnya →' : 'Lihat hasil'}</button>`;
      $('[data-go]', body).onclick = () => { delete body.dataset.lock; i++; q(); };
    };
  };
  const end = () => {
    body.onclick = null;
    const pass = ok >= NEED;
    if (pass) onWin();
    body.innerHTML = pass ? winBox(`${ok}/${N} benar. Kebalikan yang sering bikin bingung: <b>bahan keras pakai roda lunak</b>, supaya butir yang tumpul cepat rontok dan diganti butir baru yang tajam.`)
      : `<div class="lab-win"><p class="lw-big">🧐</p><p>${ok}/${N} benar. Butuh minimal ${NEED}. Baca lagi <a href="#roda">Kode Roda Gerinda</a>, lalu coba lagi.</p><button class="btn primary" data-again>Coba lagi</button></div>`;
    $('[data-again]', body).onclick = start;
  };
  start();
}

// ======================================================================
// 2. Cek Roda (K3): v = π·D·n / 60.000 (m/s), n_maks = 60.000·v_maks / (π·D)
function stageK3(body, onWin) {
  const NEED = 3;
  let ok = 0, round = 0, safeSeen = false, badSeen = false;
  const gen = () => {
    for (;;) {
      const D = pick([150, 175, 200, 250, 300, 350]), n = pick([1450, 1800, 2200, 2800, 3000, 3600]), vmax = pick([33, 35, 40, 50]);
      const v = Math.PI * D * n / 60000;
      if (v < 15 || v > 75 || Math.abs(v - vmax) / vmax < 0.04) continue;
      const safe = v <= vmax;
      // pastikan mahasiswa ketemu kasus aman dan bahaya
      if (round >= 1 && !badSeen && safe) continue;
      if (round >= 1 && !safeSeen && !safe) continue;
      return { D, n, vmax, v, safe, nmax: 60000 * vmax / (Math.PI * D) };
    }
  };
  const q = () => {
    const P = gen();
    if (P.safe) safeSeen = true; else badSeen = true;
    body.innerHTML = `
      <div class="lab-meta"><span>Roda ${round + 1}</span><span>Benar: <b>${ok}</b>/${NEED}</span></div>
      <div class="lab-split">
        <div>
          <p class="eyebrow">🦺 Sebelum pasang roda</p>
          <p class="lab-q">Roda baru Ø<b>${P.D} mm</b> sudah lolos ring test. Labelnya: <b>maks. ${P.vmax} m/s</b>. Spindle mesin berputar <b>${P.n.toLocaleString('id-ID')} rpm</b>. Boleh dipasang?</p>
          <form class="lab-form stack">
            <label><span>1. Kecepatan keliling v (m/s)</span> <input name="v" inputmode="decimal" autocomplete="off" required placeholder="m/s"></label>
            <label><span>2. Putaran maksimum aman roda ini (rpm)</span> <input name="nm" inputmode="decimal" autocomplete="off" required placeholder="rpm"></label>
            <fieldset class="rpm-plate"><legend>3. Keputusan</legend>
              <div class="rpm-grid"><label><input type="radio" name="s" value="1" required> ✅ Aman, pasang</label><label><input type="radio" name="s" value="0" required> ⛔ Bahaya, jangan</label></div>
            </fieldset>
            <button class="btn primary">Cek</button>
          </form>
          <p class="lab-fb" aria-live="polite"></p>
          <details class="lab-hint"><summary>💡 Clue</summary><p>v = π × D × n / 60.000 (D dalam mm → m/s). n<sub>maks</sub> = 60.000 × v<sub>maks</sub> / (π × D). Roda aman kalau v ≤ batas label.</p></details>
        </div>
        <div class="lab-fig">${labelSvg(P)}</div>
      </div>`;
    const form = $('form', body);
    form.onsubmit = (e) => {
      e.preventDefault();
      const v = num(form.v.value), nm = num(form.nm.value), s = form.s.value === '1';
      const r1 = Math.abs(v - P.v) / P.v < 0.015, r2 = Math.abs(nm - P.nmax) / P.nmax < 0.01, r3 = s === P.safe;
      const right = r1 && r2 && r3;
      round++;
      if (right) ok++;
      const notes = [];
      if (!r1) notes.push(`v = π × ${P.D} × ${P.n} / 60.000 = <b>${f(P.v, 1)} m/s</b>.${Math.abs(v - P.v * 60) / (P.v * 60) < 0.015 ? ' Kamu belum bagi 60 (menit → detik).' : ''}`);
      if (!r2) notes.push(`n<sub>maks</sub> = 60.000 × ${P.vmax} / (π × ${P.D}) = <b>${f(P.nmax, 0)} rpm</b>.`);
      if (!r3) notes.push(P.safe ? `${f(P.v, 1)} m/s masih di bawah ${P.vmax} m/s, jadi <b>aman</b>.` : `${f(P.v, 1)} m/s <b>melebihi</b> ${P.vmax} m/s. Gaya sentrifugal bisa bikin roda pecah dan pecahannya terlempar. Jangan dipasang!`);
      $('.lab-fb', body).innerHTML = `<span class="${right ? 'good-text' : 'bad-text'}"><b>${right ? (P.safe ? 'Aman, keputusan tepat ✅' : 'Keputusan tepat, roda ditolak ⛔') : 'Ada yang belum pas.'}</b></span> ${notes.join(' ')}
        <br><button class="btn small primary" data-go>${ok >= NEED ? 'Selesai' : 'Roda berikutnya →'}</button>`;
      $$('input,button', form).forEach((x) => { x.disabled = true; });
      $('[data-go]', body).onclick = () => (ok >= NEED ? end() : q());
    };
  };
  const end = () => {
    onWin();
    body.innerHTML = winBox(`${ok} roda dicek benar dalam ${round} percobaan. Di bengkel: <b>ring test, cek label, baru pasang</b>, lalu berdiri di samping roda saat pertama kali dinyalakan.`);
    $('[data-again]', body).onclick = () => { ok = 0; round = 0; safeSeen = badSeen = false; q(); };
  };
  q();
}
function labelSvg(P) {
  return `<svg viewBox="0 0 220 220" class="lab-svg wheel-svg" role="img" aria-label="Roda gerinda dengan label">
    <circle cx="110" cy="110" r="100" class="wheel"/>
    <circle cx="110" cy="110" r="60" class="wlabel"/>
    <circle cx="110" cy="110" r="12" class="hole"/>
    <text x="110" y="82" class="lbl wl" text-anchor="middle">A 46 K 5 V</text>
    <text x="110" y="141" class="lbl wl" text-anchor="middle">Ø${P.D} mm</text>
    <text x="110" y="156" class="lbl wl r" text-anchor="middle">MAX ${P.vmax} m/s</text>
  </svg>`;
}

// ======================================================================
// 3. Gerinda ke Ukuran. Semua tebal dalam µm (integer).
// Tiap pass roda & mesin sedikit "melendut": 10 % downfeed belum terbuang (tertahan).
// Spark out (pass tanpa downfeed) membuang sisa yang tertahan itu sampai bunga api hilang.
function grindSvg(t, target, sparks, burned) {
  const ex = Math.max(-30, Math.min(60, (t - target) / 5)); // kelebihan dibesarkan
  const top = 120 - ex;
  const sp = sparks ? Array.from({ length: Math.min(14, 3 + sparks) }, (_, k) => {
    const a = (200 + k * 9) * Math.PI / 180, L = 18 + (k * 7) % 22;
    return `<line x1="160" y1="${top}" x2="${160 + L * Math.cos(a) * -1}" y2="${top + L * Math.sin(a)}" class="spark"/>`;
  }).join('') : '';
  return `<svg viewBox="0 -70 280 270" class="lab-svg" role="img" aria-label="Benda kerja di magnetic chuck di bawah roda gerinda">
    <rect x="10" y="160" width="260" height="30" class="chuck"/>
    <text x="16" y="180" class="lbl">magnetic chuck</text>
    <rect x="60" y="${top}" width="170" height="${160 - top}" class="keep ${burned ? 'burnt' : ''}"/>
    <line x1="50" y1="${120}" x2="240" y2="${120}" class="tol"/>
    <text x="236" y="116" class="lbl g" text-anchor="end">target</text>
    <circle cx="160" cy="${top - 60}" r="60" class="wheel"/>
    <circle cx="160" cy="${top - 60}" r="10" class="hole"/>
    ${sp}
  </svg>`;
}
function stageUkuran(body, onWin) {
  const NEED = 2, TOL = 5, AMAX = 40;
  let ok = 0;
  const piece = () => {
    const target = pick([10, 12, 15, 20, 25]) * 1000;
    let t = target + 120 + Math.floor(Math.random() * 25) * 10; // kelebihan 0,12 – 0,36 mm
    let held = 0, a = 20, passes = 0, lastCut = 0, burned = false, measured = null;
    body.innerHTML = `
      <div class="lab-meta"><span>Benda kerja ${ok + 1}/${NEED}</span><span>Target <b>${f(target / 1000, 3)} ± 0,005</b> · permukaan halus</span></div>
      <div class="lab-split">
        <div>
          <p class="eyebrow">🎯 Gerinda datar · roda sudah di-touch off di titik tertinggi</p>
          <p class="lab-q">Tebal blok hasil frais kira-kira <b>${f(Math.round((t + 3) / 10) / 100, 2)} mm</b>. Gerinda sampai <b>${f(target / 1000, 3)} mm ± 0,005</b>. Syarat finishing: pass terakhir yang makan <b>≤ 0,010 mm</b>, lalu <b>spark out</b> sampai bunga api hilang.</p>
          <div class="dro"><span>🔩</span><b data-mic>–,–––</b></div>
          <div class="dial-row">
            <div>
              <p class="dial-read">Downfeed pass berikutnya: <b data-a></b></p>
              <div class="jog" role="group" aria-label="Downfeed handwheel">
                ${[-10, -5, 5, 10].map((v) => `<button class="btn small" data-j="${v}">${v > 0 ? '+' : '−'}${f(Math.abs(v) / 1000, 3)}</button>`).join('')}
              </div>
              <div class="row"><button class="btn primary" data-cut>Gerinda 1 pass ▶</button> <button class="btn" data-spark>✨ Spark out</button> <button class="btn" data-meas>📏 Ukur</button></div>
            </div>
          </div>
          <p class="ef-status" aria-live="polite"></p>
          <div class="row"><button class="btn small primary" data-done>Serahkan ke QC</button></div>
          <ol class="pass-log"></ol>
          <details class="lab-hint"><summary>💡 Clue</summary><p>Roughing 0,02–0,03 mm per pass, finishing 0,005–0,01. Lebih dari 0,04 bikin benda kerja <b>terbakar</b> (burn). Roda dan mesin sedikit melendut, jadi hasil ukur selalu sedikit lebih tebal dari total downfeed. Sisanya dibuang lewat <b>spark out</b>. Ukur sebelum pass terakhir!</p></details>
        </div>
        <div class="lab-fig"><div data-fig></div><p class="lab-legend">Tampak samping · kelebihan tebal dibesarkan</p></div>
      </div>`;
    const st = $('.ef-status', body), log = [];
    const draw = (sp = 0) => {
      $('[data-a]', body).textContent = `${f(a / 1000, 3)} mm`;
      $('[data-fig]', body).innerHTML = grindSvg(t, target, sp, burned);
      const pl = $('.pass-log', body);
      pl.start = Math.max(1, log.length - 5);
      pl.innerHTML = log.slice(-6).join('');
      $('[data-mic]', body).textContent = measured == null ? '–,–––' : f(measured / 1000, 3);
    };
    const lock = () => $$('[data-j],[data-cut],[data-spark],[data-meas],[data-done]', body).forEach((x) => { x.disabled = true; });
    const fail = (msg) => {
      lock();
      st.className = 'ef-status over'; st.innerHTML = msg;
      st.insertAdjacentHTML('afterend', '<p class="lab-fb"><button class="btn small primary" data-retry>Ambil blok baru</button></p>');
      $('[data-retry]', body).onclick = piece;
    };
    $$('[data-j]', body).forEach((b) => { b.onclick = () => { a = Math.max(5, a + +b.dataset.j); draw(); }; });
    $('[data-cut]', body).onclick = () => {
      passes++; measured = null;
      if (a > AMAX) { burned = true; draw(); return fail(`🔥 Downfeed ${f(a / 1000, 3)} mm terlalu dalam! Permukaan <b>terbakar</b> (kebiruan) dan bisa retak. Blok ditolak.`); }
      const hold = Math.round(a * 0.1);
      t -= a - hold; held += hold; lastCut = a;
      log.push(`<li>downfeed ${f(a / 1000, 3)} mm</li>`);
      st.className = 'ef-status near'; st.textContent = `Bunga api banyak. Downfeed ${f(a / 1000, 3)} mm masuk.`;
      draw(Math.round(a / 3));
    };
    $('[data-spark]', body).onclick = () => {
      passes++; measured = null;
      const r = Math.min(held, Math.max(2, Math.ceil(held / 2)));
      t -= r; held -= r;
      log.push('<li>spark out</li>');
      if (held > 0) { st.className = 'ef-status near'; st.textContent = '✨ Masih ada bunga api tipis. Spark out lagi.'; draw(2); }
      else { st.className = 'ef-status kick'; st.textContent = '✅ Bunga api hilang. Spark out selesai.'; draw(0); }
    };
    $('[data-meas]', body).onclick = () => {
      measured = t; draw();
      st.className = 'ef-status'; st.textContent = `Mikrometer: ${f(t / 1000, 3)} mm (target ${f(target / 1000, 3)}, sisa ${f((t - target) / 1000, 3)}).`;
    };
    $('[data-done]', body).onclick = () => {
      if (t < target - TOL) return fail(`💀 Tebal ${f(t / 1000, 3)} mm, <b>kekecilan</b> (di bawah ${f((target - TOL) / 1000, 3)}). Blok scrap.`);
      if (t > target + TOL) { st.className = 'ef-status near'; st.innerHTML = `QC: tebal ${f(t / 1000, 3)} mm, masih <b>kebesaran</b>. Lanjutkan gerinda.`; return; }
      if (lastCut > 10) {
        if (t - 5 < target - TOL) return fail(`QC: ukuran masuk, tapi pass terakhir ${f(lastCut / 1000, 3)} mm terlalu kasar dan nggak ada sisa tebal untuk finishing. Blok ditolak. Lain kali sisakan ±0,02 mm untuk finishing.`);
        st.className = 'ef-status near';
        st.innerHTML = `QC: ukuran masuk, tapi pass terakhir ${f(lastCut / 1000, 3)} mm terlalu kasar, permukaan belum halus. Masih ada ruang: 1 pass ≤ 0,010 lalu spark out.`;
        return;
      }
      if (held > 0) { st.className = 'ef-status near'; st.textContent = 'QC: ukuran masuk, tapi belum spark out. Masih ada material yang tertahan, permukaan belum rata sempurna.'; return; }
      lock();
      ok++;
      st.className = 'ef-status kick'; st.innerHTML = `🎉 Lolos QC: <b>${f(t / 1000, 3)} mm</b>, permukaan halus, dalam ${passes} pass.`;
      st.insertAdjacentHTML('afterend', `<p class="lab-fb"><button class="btn small primary" data-go>${ok >= NEED ? 'Selesai' : 'Blok berikutnya →'}</button></p>`);
      $('[data-go]', body).onclick = () => (ok >= NEED ? end() : piece());
    };
    draw();
  };
  const end = () => {
    onWin();
    body.innerHTML = winBox('Dua blok lolos QC dengan toleransi ±0,005 mm, lebih tipis dari rambut (±0,07 mm). Pola juru gerinda: <b>roughing → ukur → finishing tipis → spark out → ukur</b>.');
    $('[data-again]', body).onclick = () => { ok = 0; piece(); };
  };
  piece();
}

// ======================================================================
// 4. Rencana Pemakanan: pass roughing, pass finishing, langkah cross feed per lapisan
function stageRencana(body, onWin) {
  const NEED = 3;
  let ok = 0, round = 0;
  const q = () => {
    let P;
    for (;;) {
      const allow = pick([20, 25, 30, 35, 40]) / 100, fa = pick([0.02, 0.03]), ar = pick([0.02, 0.025, 0.03]), af = pick([0.005, 0.01]);
      const nr = (allow - fa) / ar, nf = fa / af;
      if (Math.abs(nr - Math.round(nr)) > 1e-6 || Math.abs(nf - Math.round(nf)) > 1e-6) continue;
      const b = pick([13, 19, 25]), frac = pick([3, 2]), B = pick([40, 50, 60, 75, 100]);
      const fc = Math.floor(b / frac * 10) / 10; // dibulatkan ke bawah 0,1 mm
      const ns = Math.ceil(B / fc) + 1;
      P = { allow, fa, ar, af, nr: Math.round(nr), nf: Math.round(nf), b, frac, B, fc, ns };
      break;
    }
    body.innerHTML = `
      <div class="lab-meta"><span>Rencana ${round + 1}</span><span>Benar: <b>${ok}</b>/${NEED}</span></div>
      <p class="eyebrow">🗒️ Rencana kerja gerinda datar</p>
      <p class="lab-q">Kelebihan tebal <b>${f(P.allow, 2)} mm</b>. Sisakan <b>${f(P.fa, 2)} mm</b> untuk finishing. Roughing <b>${f(P.ar, 3)} mm/pass</b>, finishing <b>${f(P.af, 3)} mm/pass</b>. Lebar roda <b>${P.b} mm</b>, cross feed <b>1/${P.frac} lebar roda</b> (bulatkan ke bawah 0,1 mm). Lebar benda kerja <b>${P.B} mm</b>.</p>
      <form class="lab-form stack">
        <label><span>1. Jumlah pass roughing</span> <input name="nr" inputmode="numeric" autocomplete="off" required></label>
        <label><span>2. Jumlah pass finishing</span> <input name="nf" inputmode="numeric" autocomplete="off" required></label>
        <label><span>3. Cross feed per langkah (mm)</span> <input name="fc" inputmode="decimal" autocomplete="off" required></label>
        <label><span>4. Langkah cross feed untuk menyapu 1 lapisan</span> <input name="ns" inputmode="numeric" autocomplete="off" required></label>
        <button class="btn primary">Cek rencana</button>
      </form>
      <p class="lab-fb" aria-live="polite"></p>
      <details class="lab-hint"><summary>💡 Clue</summary><p>Pass roughing = (kelebihan − sisa finishing) / roughing per pass. Pass finishing = sisa finishing / finishing per pass. Langkah per lapisan = (lebar benda / cross feed, dibulatkan ke atas) + 1, karena roda mulai dari tepi dan harus melewati tepi seberang.</p></details>`;
    const form = $('form', body);
    form.onsubmit = (e) => {
      e.preventDefault();
      const nr = num(form.nr.value), nf = num(form.nf.value), fc = num(form.fc.value), ns = num(form.ns.value);
      const r1 = nr === P.nr, r2 = nf === P.nf, r3 = Math.abs(fc - P.fc) < 0.01, r4 = ns === P.ns;
      const right = r1 && r2 && r3 && r4;
      round++;
      if (right) ok++;
      const notes = [];
      if (!r1) notes.push(`Roughing: (${f(P.allow, 2)} − ${f(P.fa, 2)}) / ${f(P.ar, 3)} = <b>${P.nr} pass</b>.${nr === Math.round(P.allow / P.ar) ? ' Sisa finishing belum dikurangi.' : ''}`);
      if (!r2) notes.push(`Finishing: ${f(P.fa, 2)} / ${f(P.af, 3)} = <b>${P.nf} pass</b>.`);
      if (!r3) notes.push(`Cross feed: ${P.b} / ${P.frac} = ${f(P.b / P.frac, 2)} → <b>${f(P.fc, 1)} mm</b>.`);
      if (!r4) notes.push(`Langkah: ${P.B} / ${f(P.fc, 1)} = ${f(P.B / P.fc, 2)} → ${Math.ceil(P.B / P.fc)} + 1 = <b>${P.ns}</b>.`);
      $('.lab-fb', body).innerHTML = `<span class="${right ? 'good-text' : 'bad-text'}"><b>${right ? `Rencana oke! Total ${P.nr + P.nf} pass + spark out 🗒️` : 'Ada yang belum pas.'}</b></span> ${notes.join(' ')}
        <br><button class="btn small primary" data-go>${ok >= NEED ? 'Selesai' : 'Rencana berikutnya →'}</button>`;
      $$('input,button', form).forEach((x) => { x.disabled = true; });
      $('[data-go]', body).onclick = () => (ok >= NEED ? end() : q());
    };
  };
  const end = () => {
    onWin();
    body.innerHTML = winBox(`${ok} rencana benar dalam ${round} soal. Rencana di atas kertas bikin kamu tahu kapan harus <b>ganti ke finishing</b>, bukan nebak-nebak di depan mesin.`);
    $('[data-again]', body).onclick = () => { ok = 0; round = 0; q(); };
  };
  q();
}
