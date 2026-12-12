// Klasemen dosen: verifikasi kode skor TM-… terhadap nama, urutkan, ekspor CSV.
import { verifyCode, rankOf } from './xp.js';

const $ = (s) => document.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const LS = 'bq-klasemen';
const ta = $('#codes');
let rows = [];
try { ta.value = localStorage.getItem(LS) || ''; } catch (e) { /* */ }

function parse() {
  const seen = new Map();
  ta.value.split('\n').map((l) => l.trim()).filter(Boolean).forEach((line) => {
    const m = line.match(/^(.*?)[,;\t]\s*(TM-[0-9A-Z-]+)\s*$/i) || line.match(/^(.*?)\s+(TM-[0-9A-Z-]+)\s*$/i);
    if (!m) { seen.set(`?${line}`, { name: line, code: '', v: { ok: false, why: 'Baris tidak berisi kode TM-…' } }); return; }
    const name = m[1].trim(), code = m[2].trim().toUpperCase();
    const v = verifyCode(name, code);
    const key = name.toLowerCase().replace(/\s+/g, ' ');
    const prev = seen.get(key);
    // simpan kode valid dengan XP tertinggi per nama
    if (!prev || (v.ok && (!prev.v.ok || v.xp > prev.v.xp))) seen.set(key, { name, code, v });
  });
  rows = [...seen.values()].sort((a, b) => (b.v.ok - a.v.ok) || ((b.v.xp || 0) - (a.v.xp || 0)) || ((b.v.badges || 0) - (a.v.badges || 0)));
}
function render() {
  try { localStorage.setItem(LS, ta.value); } catch (e) { /* */ }
  parse();
  $('#csv').disabled = !rows.some((r) => r.v.ok);
  if (!rows.length) { $('#out').innerHTML = ''; return; }
  let n = 0;
  $('#out').innerHTML = `
    <div style="overflow-x:auto;margin-top:16px"><table class="rank-table">
      <thead><tr><th>#</th><th>Nama</th><th>XP</th><th>Pangkat</th><th>Badge</th><th>Tanggal kode</th><th>Status</th></tr></thead>
      <tbody>${rows.map((r) => {
        const ok = r.v.ok;
        const rank = ok ? rankOf(r.v.xp) : null;
        return `<tr><td>${ok ? ++n : '–'}</td><td>${esc(r.name)}</td><td>${ok ? r.v.xp : '–'}</td><td>${ok ? `${rank.ico} ${rank.title}` : '–'}</td><td>${ok ? r.v.badges : '–'}</td><td>${ok ? r.v.date.toLocaleDateString('id-ID') : '–'}</td><td class="${ok ? 'ok' : 'no'}">${ok ? '✓ valid' : `✗ ${esc(r.v.why)}`}</td></tr>`;
      }).join('')}</tbody>
    </table></div>
    <p class="muted small">${n} kode valid dari ${rows.length} baris. Nama ganda: dipakai kode valid dengan XP tertinggi.</p>`;
}
$('#go').addEventListener('click', render);
$('#clear').addEventListener('click', () => { ta.value = ''; render(); });
$('#csv').addEventListener('click', () => {
  const q = (s) => `"${String(s).replace(/"/g, '""')}"`;
  const lines = [['Peringkat', 'Nama', 'XP', 'Pangkat', 'Badge', 'Tanggal kode', 'Kode'].join(',')];
  let n = 0;
  rows.filter((r) => r.v.ok).forEach((r) => lines.push([++n, q(r.name), r.v.xp, q(rankOf(r.v.xp).title), r.v.badges, r.v.date.toISOString().slice(0, 10), r.code].join(',')));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + lines.join('\n')], { type: 'text/csv' }));
  a.download = 'klasemen-teknologi-manufaktur.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
if (ta.value.trim()) render();
