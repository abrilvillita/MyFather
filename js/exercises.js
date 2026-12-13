// Genera ejercicios interactivos a partir del contenido de cada lección (sin texto extra que escribir):
//  · "fill": completa la palabra que falta del versículo
//  · "ref":  ¿a qué pasaje pertenece este versículo?
const STOP = {
  es: new Set('para como pero porque cuando donde aquel aquella estos estas todo todos todas sobre entre desde hasta tiene tienen siendo sido será serán nuestro vuestro vuestros mismo dónde cuál cuales además también aunque mientras antes después'.split(' ')),
  en: new Set('which their there where these those would could should shall unto upon thereof thee thou thine hath have been that this with from they them were will your what when into than then also about every'.split(' ')),
};
const clean = w => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

let _pool = {};
function wordPool(lang) {
  if (_pool[lang]) return _pool[lang];
  const key = lang === 'en' ? 'steps_en' : 'steps_es', stop = STOP[lang === 'en' ? 'en' : 'es'], set = new Set();
  (state.lessons || []).forEach(l => (l[key] || []).forEach(s => { if (s.type === 'verse') s.text.split(/\s+/).forEach(w => { const c = clean(w).toLowerCase(); if (c.length >= 5 && c.length <= 10 && !stop.has(c)) set.add(c); }); }));
  return (_pool[lang] = [...set]);
}
function refPool(lang, exceptSlug) {
  const key = lang === 'en' ? 'steps_en' : 'steps_es', out = new Set();
  (state.lessons || []).forEach(l => { if (l.slug !== exceptSlug) (l[key] || []).forEach(s => { if (s.type === 'verse') out.add(s.ref); }); });
  return [...out];
}
function makeFill(step, lang) {
  const stop = STOP[lang === 'en' ? 'en' : 'es'], words = step.text.split(/\s+/);
  const cand = []; words.forEach((w, i) => { const c = clean(w).toLowerCase(); if (c.length >= 5 && !stop.has(c) && i > 0) cand.push(i); });
  if (!cand.length) return null;
  const mid = cand.filter(i => i >= words.length * 0.25 && i <= words.length * 0.8), idx = (mid.length ? mid : cand)[Math.floor(Math.random() * (mid.length ? mid.length : cand.length))];
  const raw = words[idx], ans = clean(raw), low = ans.toLowerCase();
  const head = raw.slice(0, raw.indexOf(ans)), tail = raw.slice(raw.indexOf(ans) + ans.length);
  const used = new Set(words.map(w => clean(w).toLowerCase()));
  const dis = shuffle(wordPool(lang).filter(w => !used.has(w) && w !== low && Math.abs(w.length - low.length) <= 3)).slice(0, 2);
  if (dis.length < 2) return null;
  const cap = ans[0] !== ans[0].toLowerCase();
  const opts = shuffle([ans, ...dis.map(d => cap ? d[0].toUpperCase() + d.slice(1) : d)]);
  return { type: 'fill', before: words.slice(0, idx).join(' '), head, tail, after: words.slice(idx + 1).join(' '), ref: step.ref, options: opts, answer: opts.indexOf(ans) };
}
function makeRef(step, lang, slug) {
  const others = shuffle(refPool(lang, slug).filter(r => r !== step.ref)).slice(0, 2);
  if (others.length < 2) return null;
  const opts = shuffle([step.ref, ...others]);
  return { type: 'ref', text: step.text, options: opts, answer: opts.indexOf(step.ref) };
}
// Devuelve la lista final de pasos de la lección: texto + ejercicios
function buildSteps(l, lang) {
  const base = (lang === 'en' ? l.steps_en : l.steps_es) || [], out = [];
  const hasCheck = base.some(s => s.type === 'check');
  base.forEach(s => {
    out.push(s);
    if (s.type === 'verse') {
      const f = makeFill(s, lang); if (f) out.push(f);
      if (!hasCheck) { const r = makeRef(s, lang, l.slug); if (r) out.push(r); }
    }
  });
  return out;
}
