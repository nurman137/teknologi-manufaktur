// Bank soal gabungan untuk Boss Battle & Arena, diambil dari data tiap halaman mesin.
export const SOURCES = {
  'mesin-gergaji': ['band-saw', '🪚 Gergaji'],
  'mesin-bubut': ['mesin-bubut', '🌀 Bubut'],
  'kerja-bangku': ['kerja-bangku', '🔨 Kerja Bangku'],
  'mesin-frais': ['mesin-frais', '🌪️ Frais'],
  'mesin-drill': ['mesin-drill', '🕳️ Drill'],
  'mesin-gerinda': ['mesin-gerinda', '✨ Gerinda'],
  finishing: ['finishing', '📏 Finishing'],
  'mesin-cnc': ['mesin-cnc', '🖥️ CNC'],
  'printer-3d': ['printer-3d', '🧱 3D Print'],
  'laser-cutting': ['laser-cutting', '🔦 Laser'],
  'injection-molding': ['injection-molding', '🧴 Injeksi'],
  'mesin-edm': ['mesin-edm', '⚡ EDM'],
};
export const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// Soal pilihan ganda dari kuis tiap mesin (+ opsional soal "fungsi komponen")
export async function loadBank(pages, { components = false } = {}) {
  const mods = await Promise.all(pages.map((p) => import(`./data/${SOURCES[p][0]}.js`).then((m) => [p, m])));
  const out = [];
  for (const [p, m] of mods) {
    const src = SOURCES[p][1];
    (m.quiz || []).forEach((q) => out.push({ q: q.q, options: q.options, answer: q.answer, explain: q.explain, src }));
    if (components) {
      const comps = {};
      (m.variants || [m]).forEach((v) => Object.values(v.components || {}).forEach((c) => { if (c.desc && !comps[c.name]) comps[c.name] = c; }));
      const names = Object.keys(comps);
      if (names.length >= 4) {
        names.forEach((n) => {
          const c = comps[n];
          const first = c.desc.split('. ')[0].replace(/\.$/, '');
          if (first.length < 25 || first.length > 170 || first.toLowerCase().includes(n.toLowerCase())) return;
          const opts = shuffle([n, ...shuffle(names.filter((x) => x !== n)).slice(0, 3)]);
          out.push({ q: `Komponen mana yang dijelaskan berikut? “${first}.”`, options: opts, answer: opts.indexOf(n), explain: `${n} (${c.alias}). ${c.desc}`, src: `${src} · komponen` });
        });
      }
    }
  }
  return out;
}
// Acak urutan opsi satu soal
export function prep(q) {
  const order = shuffle(q.options.map((_, i) => i));
  return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
}
