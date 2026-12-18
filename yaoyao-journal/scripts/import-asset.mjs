import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import {
  catalog,
  byId,
  png,
  assets,
  makeStudio,
  studioFile,
  catalogPath,
  read,
  write,
  json,
} from './library.mjs';
const {
  values: o,
  positionals: [file],
} = parseArgs({
  allowPositionals: true,
  options: {
    id: { type: 'string' },
    name: { type: 'string' },
    tags: { type: 'string' },
    size: { type: 'string' },
    wechat: { type: 'string' },
    apply: { type: 'boolean' },
  },
});
const cats = {
  B: ['brand', 1, 24],
  H: ['headers', 2, 100],
  E: ['stickers', 3, 30],
  D: ['decorations', 4, 36],
  F: ['footers', 6, 100],
  A: ['illustrations', 7, 100],
};
if (!file || !o.name || !o.tags || !/^([BHEDFA])\d{2,}$/.test(o.id || ''))
  throw Error('提供 PNG 路径和 --id E13 --name 名称 --tags 标签');
if (byId.has(o.id)) throw Error('已有编号，不覆盖：' + o.id);
if (!/^[\p{L}\p{N} ，。！…·？_-]{1,50}$/u.test(o.name) || /[<>\x00-\x1f]/.test(o.tags))
  throw Error('名称或标签无效');
const [category, type, def] = cats[o.id[0]],
  size = Number(o.size ?? def);
if (!Number.isInteger(size) || size < 10 || size > 100) throw Error('宽度需在 10–100');
const bytes = fs.readFileSync(file),
  a = {
    id: o.id,
    name: o.name,
    tags: o.tags,
    size,
    category,
    type,
    file: `${category}/${o.id}-${o.name}.png`,
    ...png(bytes),
  };
const files = [[a.file, bytes]];
if (o.wechat) {
  const jpg = fs.readFileSync(o.wechat);
  if (jpg.length >= 1000000 || jpg.readUInt16BE() !== 0xffd8) throw Error('副本需为 <1MB JPG');
  a.wechat = `wechat/${o.id}.jpg`;
  files.push([a.wechat, jpg]);
} else if (bytes.length >= 1000000) throw Error('大图需用 --wechat 指定 <1MB JPG 副本');
console.log(json(a));
if (!o.apply) {
  console.log('预检，未入库。确认后加 --apply。');
  process.exit(0);
}
const before = read(catalogPath),
  created = [];
let updated = false;
try {
  for (const [rel, buf] of files) {
    const dest = path.join(assets, rel);
    fs.writeFileSync(dest, buf, { flag: 'wx' });
    created.push(dest);
  }
  catalog.assets.push(a);
  const html = makeStudio(catalog);
  if (read(catalogPath) !== before) throw Error('索引已有其他修改');
  write(catalogPath, json(catalog), 0o644);
  updated = true;
  write(studioFile, html, 0o644);
} catch (e) {
  if (updated) write(catalogPath, before, 0o644);
  for (const p of created) fs.rmSync(p);
  throw e;
}
console.log('已同步索引、图片和素材抽屉');
