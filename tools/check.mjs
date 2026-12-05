// İçerik denetimi: node tools/check.mjs [harita.json ...]
// Argüman verilmezse content/ altındaki bütün haritaları denetler. Şema: content/SCHEMA.md
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const LV = ['pretest', 'recognize', 'cued', 'recall', 'apply', 'why', 'errorhunt', 'explain'];
const TYPES = ['mc', 'tf', 'fill', 'order', 'classify', 'open'];
const VISUALS = [...readFileSync('js/visuals.js', 'utf8').matchAll(/V\['([^']+)'\]\s*=/g)].map((m) => m[1]);

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.json') ? [p] : []; });
const files = process.argv.slice(2).length ? process.argv.slice(2) : walk('content').filter((f) => !f.endsWith('courses.json'));
let errors = 0, warns = 0;

// courses.json: listelenen haritalar var mı, listelenmeyen harita var mı
{
  const idx = JSON.parse(readFileSync('content/courses.json', 'utf8'));
  const listed = new Set(idx.courses.flatMap((c) => c.maps.map((m) => join('content', c.id, m + '.json'))));
  for (const f of listed) try { statSync(f); } catch { errors++; console.log(`HATA  courses.json: harita dosyası yok: ${f}`); }
  for (const f of walk('content').filter((f) => !f.endsWith('courses.json'))) if (!listed.has(f)) { warns++; console.log(`uyarı ${f}: courses.json'da listelenmemiş, menüde görünmez`); }
}

for (const file of files) {
  const E = (m) => { errors++; console.log(`HATA  ${file}: ${m}`); };
  const W = (m) => { warns++; console.log(`uyarı ${file}: ${m}`); };
  let map;
  try { map = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { E('JSON okunamadı: ' + e.message); continue; }
  const ids = new Set(map.nodes.map((n) => n.id));
  const itemIds = new Set();
  if (ids.size !== map.nodes.length) E('düğüm id tekrarı var');
  for (const n of map.nodes) {
    const at = `[${n.id}]`;
    for (const k of ['title', 'short', 'curiosity', 'teach', 'slides']) if (!n[k]) E(`${at} ${k} eksik`);
    if (n.short && n.short.length > 14) W(`${at} short ${n.short.length} karakter (en fazla ~14)`);
    if (!Number.isInteger(n.unlock)) E(`${at} unlock sayı değil`);
    for (const p of n.prereq || []) {
      if (!ids.has(p)) E(`${at} ön koşul yok: ${p}`);
      else if (map.nodes.find((x) => x.id === p).unlock > n.unlock) E(`${at} ön koşulu ${p} daha sonraki grupta açılıyor`);
    }
    if (n.visual && !VISUALS.includes(n.visual.id)) W(`${at} görsel henüz yok: ${n.visual.id}`);
    const lv = (l) => n.items.filter((it) => it.level === l).length;
    if (!lv('pretest')) W(`${at} ön tahmin sorusu yok`);
    if (!lv('recognize')) E(`${at} tanıma sorusu yok (oturum kurulamaz)`);
    if (!lv('cued')) W(`${at} ipuçlu hatırlama sorusu yok`);
    for (const it of n.items) {
      const ia = `${at}/${it.id}`;
      if (itemIds.has(it.id)) E(`${ia} soru id tekrarı`); itemIds.add(it.id);
      if (!LV.includes(it.level)) E(`${ia} bilinmeyen level: ${it.level}`);
      if (!TYPES.includes(it.type)) { E(`${ia} bilinmeyen type: ${it.type}`); continue; }
      if (!it.q) E(`${ia} q eksik`);
      if (!it.why) W(`${ia} why eksik`);
      if (it.src && !['slide', 'book'].includes(it.src)) E(`${ia} src slide ya da book olmalı`);
      if (it.type === 'mc') {
        if (!Array.isArray(it.opts) || it.opts.length < 2) E(`${ia} opts eksik`);
        else if (!(Number.isInteger(it.ans) && it.ans >= 0 && it.ans < it.opts.length)) E(`${ia} ans seçenek aralığında değil`);
        else if (it.opts.some((o) => /yukarıdaki|^(hepsi|hiçbiri)\.?$/i.test(o.trim()))) W(`${ia} seçenekler karıştırılıyor; "hepsi/hiçbiri" gibi sıraya bağlı seçenek kullanma`);
        for (const k of Object.keys(it.miss || {})) if (!(+k >= 0 && +k < it.opts.length) || +k === it.ans) E(`${ia} miss anahtarı geçersiz: ${k}`);
      }
      if (it.type === 'tf' && typeof it.ans !== 'boolean') E(`${ia} ans true/false olmalı`);
      if (it.type === 'fill') {
        if (!Array.isArray(it.ans) || !it.ans.length) E(`${ia} ans dizi olmalı`);
        if (!/___/.test(it.q || '')) E(`${ia} soruda ___ yok`);
      }
      if (it.type === 'order' && (!Array.isArray(it.ans) || new Set(it.ans).size !== it.ans.length)) E(`${ia} order ans tekrarsız dizi olmalı`);
      if (it.type === 'classify') {
        if (!Array.isArray(it.classes)) E(`${ia} classes eksik`);
        else for (const [k, v] of Object.entries(it.ans || {})) if (!it.classes.includes(v)) E(`${ia} "${k}" bilinmeyen sınıfa atanmış: ${v}`);
      }
      if (it.type === 'open' && !(Array.isArray(it.keypoints) && it.keypoints.length)) E(`${ia} keypoints eksik`);
    }
  }
}
console.log(`\n${files.length} harita · ${errors} hata · ${warns} uyarı`);
process.exit(errors ? 1 : 0);
