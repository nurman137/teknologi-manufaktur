// Kerangka "Lab" per mesin: tab tantangan, XP sekali per tantangan
// (key `lab-<page>:<id>`), bonus + badge saat semua tantangan tuntas.
import { award, badge, has, count, onChange } from './xp.js';

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const f = (n, d = 2) => (+n).toFixed(d).replace('.', ',');
export const num = (s) => parseFloat(String(s).trim().replace(',', '.'));
export const near = (a, b, tol = 0.0015) => Math.abs(a - b) < tol;

// layar menang; tombol [data-next] ditangani oleh initLab
export const winBox = (msg) => `
  <div class="lab-win">
    <p class="lw-big">🎉</p><p>${msg}</p>
    <div class="row"><button class="btn" data-again>Main lagi</button> <button class="btn primary" data-next>Lanjut →</button></div>
  </div>`;

/**
 * cfg: { page, title, intro, badge, stages: [{ id, ico, name, sub, xp, run(body, onWin) }] }
 * run boleh mengembalikan fungsi pembersih (mis. cancelAnimationFrame).
 */
export function initLab(root, cfg) {
  if (!root) return;
  const { page, stages } = cfg;
  const KEY = (id) => `lab-${page}:${id}`;
  root.dataset.lab = stages.length;
  let cur = (stages.find((s) => !has(KEY(s.id))) || stages[0]).id;

  root.innerHTML = `
    <div class="lab-head">
      <div><p class="eyebrow">Lab interaktif · ${stages.length} tantangan</p>
      <h2>${cfg.title}</h2>
      <p class="muted">${cfg.intro}</p></div>
      <div class="lab-score"></div>
    </div>
    <div class="lab-tabs" role="tablist"></div>
    <div class="lab-body game-card"></div>`;
  const tabs = $('.lab-tabs', root);
  const body = $('.lab-body', root);

  function renderTabs() {
    tabs.innerHTML = stages.map((s, i) => `
      <button type="button" role="tab" data-s="${s.id}" aria-selected="${s.id === cur}" class="${has(KEY(s.id)) ? 'done' : ''}">
        <span class="lt-ico">${has(KEY(s.id)) ? '✓' : s.ico}</span>
        <span><b>${i + 1}. ${s.name}</b><small>${s.sub}</small></span>
      </button>`).join('');
    $('.lab-score', root).innerHTML = `<b>${count(`lab-${page}:`)}/${stages.length}</b><small>tantangan beres</small>`;
  }
  let stop = () => {};
  function open() {
    stop(); stop = () => {};
    body.onclick = null; delete body.dataset.lock;
    renderTabs();
    const s = stages.find((x) => x.id === cur);
    const r = s.run(body, () => win(s));
    if (typeof r === 'function') stop = r;
  }
  function win(s) {
    award(KEY(s.id), s.xp, `${s.name} beres!`);
    if (count(`lab-${page}:`) >= stages.length) {
      award(`labdone-${page}`, 50, 'Lab tamat!');
      if (cfg.badge) badge(cfg.badge);
    }
    renderTabs();
  }
  tabs.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-s]');
    if (b) { cur = b.dataset.s; open(); }
  });
  body.addEventListener('click', (e) => {
    if (!e.target.closest('[data-next]')) return;
    const i = stages.findIndex((x) => x.id === cur);
    const nx = stages.find((x) => !has(KEY(x.id))) || stages[i + 1];
    if (nx) { cur = nx.id; open(); root.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    else document.getElementById('kuis')?.scrollIntoView({ behavior: 'smooth' });
  });
  onChange(renderTabs);
  open();
}
