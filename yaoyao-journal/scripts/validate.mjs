import fs from 'node:fs';
import path from 'node:path';
import { byId, catalog, assetFile, png, read, studioFile, makeStudio, write } from './library.mjs';
import assert from 'node:assert/strict';
assert.equal(byId.size, catalog.assets.length, '重复编号');
let images = 0,
  small = 0;
for (const a of catalog.assets) {
  assert.match(a.id, /^[A-Z][0-9]{2,}$/);
  assert.equal(a.category, path.dirname(a.file));
  const file = assetFile(a.file);
  if (a.html) {
    assert.ok(read(file).includes(a.html), a.id + ' 组件与索引不一致');
    continue;
  }
  images++;
  assert.deepEqual(png(fs.readFileSync(file)), { w: a.w, h: a.h }, a.id);
  assert(a.size > 0 && a.size <= 100);
  const upload = assetFile(a.wechat || a.file);
  if (a.wechat) {
    small++;
    assert.equal(fs.readFileSync(upload).readUInt16BE(), 0xffd8);
  }
  assert(fs.statSync(upload).size < 1000000, `${a.id} 需要提供小于 1 MB 的正文副本`);
}
for (const t of catalog.templates) {
  const file = assetFile(t.file);
  const html = read(file);
  for (const b of t.blocks) assert(b.id ? byId.has(b.id) : b.html, t.theme + ' 引用了无效区块');
  for (const m of html.matchAll(/<img [^>]*src="([^"]+)"/g))
    assert(fs.existsSync(path.resolve(path.dirname(file), m[1])), m[1]);
}
const expected = makeStudio(catalog);
if (process.argv.includes('--sync-studio')) write(studioFile, expected, 0o644);
assert(read(studioFile) === expected, '素材抽屉需运行 validate.mjs --sync-studio');
console.log(
  `通过：${images} 图、${small} 轻量副本、${byId.size - images} 组件、${catalog.templates.length} 套母版，抽屉与索引一致`,
);
