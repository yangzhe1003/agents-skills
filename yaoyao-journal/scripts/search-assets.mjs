import { catalog, assetFile, usage, json } from './library.mjs';
import { parseArgs } from 'node:util';
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { category: { type: 'string' }, limit: { type: 'string', default: '10' } },
});
const words = positionals
  .join(' ')
  .toLowerCase()
  .split(/[,，\s]+/)
  .filter(Boolean);
const history = usage(),
  limit = Number(values.limit);
if (!Number.isInteger(limit) || limit < 1) throw Error('limit 必须为正整数');
const results = [];
for (const a of catalog.assets) {
  if (values.category && a.category !== values.category) continue;
  const terms = [a.id, a.name, a.tags, a.category].join(' ').toLowerCase();
  let score = 0;
  for (const w of words)
    score += a.id.toLowerCase() === w ? 30 : a.name.includes(w) ? 10 : terms.includes(w) ? 4 : 0;
  if (words.length && !score) continue;
  const used = history.filter((item) => item.assets.includes(a.id)),
    recent = history.at(-1)?.assets.includes(a.id) || false;
  results.push({
    score: score - (recent && a.category === 'stickers' ? 2 : 0),
    id: a.id,
    name: a.name,
    category: a.category,
    tags: a.tags,
    widthPercent: a.size,
    fields: a.html?.split(/<[^>]+>/).filter((s) => s.trim()),
    file: assetFile(a.file),
    uses: used.length,
    lastUsed: used.at(-1)?.at || null,
    recent,
  });
}
console.log(json(results.sort((a, b) => b.score - a.score || a.uses - b.uses).slice(0, limit)));
