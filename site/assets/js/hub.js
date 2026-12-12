// Peta misi (beranda): kartu pemain, jalur pangkat, dan kartu misi per babak.
import { MISSIONS, ACTS, RANKS, onChange, rankOf, hasBadge, count } from './xp.js';

const $ = (s) => document.querySelector(s);
const THUMB = new Set(['mesin-gergaji', 'mesin-bubut', 'kerja-bangku', 'mesin-frais', 'mesin-drill', 'mesin-gerinda', 'finishing', 'mesin-cnc', 'printer-3d', 'laser-cutting', 'injection-molding', 'mesin-edm']);
const CNC_LEVELS = 6;

function progressOf(m, s) {
  if (hasBadge(m.badge)) return 1;
  if (m.page === 'cnc-lab') return count('cnc-lvl-') / CNC_LEVELS;
  if (m.page === 'safety') return Math.min(0.9, (s.best.safety || 0) / 100);
  if (m.boss) return 0;
  const p = s.prog[m.page];
  return p ? p[0] / p[1] : 0;
}

onChange((s) => {
  const nextM = MISSIONS.find((m) => !hasBadge(m.badge));
  const href = (m) => m.page + '.html' + (m.q || '');

  // kartu pemain
  const r = rankOf(s.xp);
  const pct = r.next ? Math.round(((s.xp - r.min) / (r.next - r.min)) * 100) : 100;
  const doneMissions = MISSIONS.filter((m) => hasBadge(m.badge)).length;
  $('#player-card').innerHTML = `
    <div class="pc-top"><span class="pc-ico">${r.ico}</span><div><p class="eyebrow">${s.name ? s.name : 'Pangkat kamu'}</p><div class="pc-rank">${r.title}</div></div></div>
    <div><span class="pc-xp">${s.xp}</span> <span class="muted">XP</span></div>
    <div class="rank-track"><i style="width:${pct}%"></i></div>
    <p class="muted small" style="margin:0">${r.next ? `${r.next - s.xp} XP lagi menuju <b>${r.nextTitle}</b>` : 'Pangkat tertinggi. Legend!'}</p>
    <div class="pc-stats"><div><b>${doneMissions}/${MISSIONS.length}</b><span>misi tuntas</span></div><div><b>${s.badges.length}</b><span>badge</span></div><div><b>${count('c-')}</b><span>komponen</span></div></div>
    ${nextM ? `<p class="pc-next">Next: <a href="${href(nextM)}">${nextM.ico} ${nextM.title}</a></p>` : '<p class="pc-next">Semua misi tuntas. 👑</p>'}`;
  const cta = $('#cta-next');
  if (nextM) { cta.href = href(nextM); cta.textContent = s.xp > 0 ? `▶ Lanjut: ${nextM.title}` : `▶ Mulai Misi ${nextM.no}`; }
  else { cta.href = 'arena.html'; cta.textContent = '⚔️ Main di Arena'; }

  // jalur pangkat
  const lp = $('#level-path');
  lp.innerHTML = RANKS.map((x, i) => `<div class="lvl ${i < r.i ? 'done' : i === r.i ? 'now' : ''}"><div class="dot">${x[2]}</div><b>${x[1]}</b><small>${x[0]} XP</small></div>`).join('')
    + `<div class="lp-fill" style="width:${Math.min(84, (84 * (r.i + pct / 100)) / (RANKS.length - 1))}%"></div>`;

  // misi per babak
  $('#peta').innerHTML = Object.entries(ACTS).map(([a, act]) => `
    <section class="wrap act" aria-labelledby="act-${a}">
      <div class="act-head"><h2 id="act-${a}">${act.title}</h2><p>${act.sub}</p></div>
      <div class="missions">${MISSIONS.filter((m) => String(m.act) === a).map((m) => {
        const p = progressOf(m, s);
        const st = p >= 1 ? ['done', 'Tuntas ✓'] : p > 0 ? ['run', `Jalan ${Math.round(p * 100)}%`] : ['new', m.boss ? 'Boss' : 'Baru'];
        return `<a class="mission ${m.boss ? 'boss' : ''} ${p >= 1 ? 'done' : ''} ${m === nextM ? 'next' : ''}" href="${href(m)}">
          <div class="m-thumb">${THUMB.has(m.page) ? `<img src="assets/img/${m.page}.webp" alt="" loading="lazy">` : m.ico}</div>
          <span class="m-num">${m.no}</span>
          <div class="m-prog"><i style="width:${Math.round(p * 100)}%"></i></div>
          <div class="m-body">
            <h3>${m.ico} ${m.title}<small>${m.en}</small></h3>
            <p>${m.tldr}</p>
            <div class="m-meta"><span class="status ${st[0]}">${st[1]}</span><span class="chip">${m.meet}</span>${hasBadge(m.badge) ? '<span class="chip">🏅 badge</span>' : ''}</div>
          </div>
        </a>`;
      }).join('')}</div>
    </section>`).join('');
});
