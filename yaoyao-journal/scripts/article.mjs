import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { catalog, byId, assetFile, dataDir, json, read, record, write } from './library.mjs';
const esc = (s) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll('\n', '<br>');
function component(a, fields) {
  let i = 0;
  if (!Array.isArray(fields) || fields.some((s) => typeof s !== 'string'))
    throw Error(`请提供 ${a.id} 的 fields；用 search-assets.mjs ${a.id} 查询槽位`);
  const html = a.html.replace(/>[^<>]+</g, (m) =>
    m.slice(1, -1).trim() ? `>${esc(fields[i++] ?? '')}<` : m,
  );
  if (i !== fields.length) throw Error(`${a.id} 需要 ${i} 个字段，收到 ${fields.length} 个`);
  return html;
}
export function run(preview) {
  const { positionals, values: v } = parseArgs({
    allowPositionals: true,
    options: { out: { type: 'string' }, template: { type: 'string' }, record: { type: 'string' } },
  });
  const sample = v.template !== undefined;
  if (
    (sample && (!preview || positionals.length)) ||
    (!sample && positionals.length !== 1) ||
    (preview && v.record)
  )
    throw Error(
      '用法：preview.mjs --template 1 或 preview.mjs / render.mjs 文章.json [--out 新目录]',
    );
  const doc = sample ? catalog.templates[Number(v.template) - 1] : JSON.parse(read(positionals[0]));
  if (
    !doc ||
    typeof doc.title !== 'string' ||
    !doc.title.trim() ||
    !Array.isArray(doc.blocks) ||
    !doc.blocks.length
  )
    throw Error('检查母版编号 1–5，或提供含 title 和 blocks 的 JSON');
  if (v.record && !/^[a-z0-9_-]{1,80}$/i.test(v.record))
    throw Error('记录编号只允许英数、横线和下划线');
  const images = {},
    used = [];
  function bind(a) {
    images[a.id] = assetFile(a.wechat || a.file);
    return `asset:${a.id}`;
  }
  const body = doc.blocks
    .map((raw) => {
      const b = typeof raw === 'string' ? { id: raw } : raw;
      if (sample && b.html) return b.html;
      if (typeof b.text === 'string') return component(byId.get('C02'), [b.text]);
      const a = byId.get(b.id);
      if (!a) throw Error('无效区块或素材编号：' + b.id);
      used.push(a.id);
      if (a.html) return sample ? a.html : component(a, b.fields);
      const size = b.size ?? a.size;
      if (!Number.isInteger(size) || size < 10 || size > 100)
        throw Error('图片宽度应为 10–100 的整数');
      return `<p style="margin:0 0 16px;text-align:center;"><img src="${bind(a)}" alt="${esc(a.name)}" style="width:${size}%;height:auto;"></p>`;
    })
    .join('\n');
  const content = `<section style="font-family:-apple-system,BlinkMacSystemFont,'PingFang SC',sans-serif;line-height:1.9;font-size:16px;overflow-wrap:anywhere;">${body}</section>`;
  const html = content.replace(
    /src="asset:([A-Z]\d+)"/g,
    (_, id) =>
      `src="data:image/${images[id].endsWith('.jpg') ? 'jpeg' : 'png'};base64,${fs.readFileSync(images[id]).toString('base64')}"`,
  );
  const page = `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(doc.title)}</title><style>body{margin:0;background:#f3f0f7}main{background:white;margin:0 auto;max-width:380px;padding:22px 16px}h1{font:700 21px/1.5 sans-serif;margin:0 0 18px}</style><main><h1>${esc(doc.title)}</h1>${html}</main></html>`;
  const packet = {
    title: doc.title,
    author: doc.author ?? '凌瑶瑶',
    digest: doc.digest ?? '',
    content,
    images: {},
  };
  if (doc.cover) {
    const a = byId.get(doc.cover);
    if (!a || a.html) throw Error('封面应为图片编号');
    packet.cover = 'cover.png';
  }
  const parent = path.join(dataDir, preview ? 'previews' : 'drafts');
  if (!v.out) fs.mkdirSync(parent, { recursive: true, mode: 0o700 });
  const dest = v.out ? path.resolve(v.out) : fs.mkdtempSync(path.join(parent, '011-'));
  if (v.out) fs.mkdirSync(dest, { mode: 0o700 }); // never replace an existing output directory
  const save = (file, body) => write(path.join(dest, file), body);
  save('preview.html', page);
  if (!preview) {
    for (const [id, src] of Object.entries(images)) {
      const file = id + path.extname(src);
      packet.images[id] = file;
      save(file, fs.readFileSync(src));
    }
    if (doc.cover) save(packet.cover, fs.readFileSync(assetFile(byId.get(doc.cover).file)));
    save('source.json', json(doc));
    save('draft.json', json(packet));
    save('article.html', content);
    if (v.record) record(v.record, used);
  }
  console.log(
    json({
      preview: path.join(dest, 'preview.html'),
      draft: preview ? undefined : path.join(dest, 'draft.json'),
      assets: used,
      recorded: v.record || false,
      remote: false,
    }),
  );
}
