import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
export const root = fileURLToPath(new URL('../', import.meta.url));
export const assets = path.join(root, 'assets');
export const dataDir = path.resolve(
  process.env.YAOYAO_DATA_DIR || path.join(os.homedir(), '.local/share/yaoyao'),
);
export const read = (file) => fs.readFileSync(file, 'utf8');
export const catalogPath = path.join(assets, 'manifest.json');
export const catalog = JSON.parse(read(catalogPath));
export const byId = new Map(catalog.assets.map((a) => [a.id, a]));
export const usagePath = path.join(dataDir, 'asset-usage.json');
export const usage = () => (fs.existsSync(usagePath) ? JSON.parse(read(usagePath)) : []);
export const json = (obj) => JSON.stringify(obj, null, 2) + '\n';
export function write(file, body, mode = 0o600) {
  const dir = path.dirname(file);
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const tmp = path.join(dir, `.${randomUUID()}.tmp`);
  try {
    fs.writeFileSync(tmp, body, { flag: 'wx', mode });
    fs.renameSync(tmp, file);
  } finally {
    fs.rmSync(tmp, { force: true });
  }
}
export function assetFile(file) {
  const full = fs.realpathSync(path.join(assets, file));
  if (!full.startsWith(fs.realpathSync(assets) + path.sep)) throw Error('素材越界：' + file);
  return full;
}
export function png(buf) {
  if (
    buf.length < 45 ||
    buf.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a' ||
    buf.toString('ascii', 12, 16) !== 'IHDR' ||
    buf.toString('ascii', buf.length - 8, buf.length - 4) !== 'IEND'
  )
    throw Error('不是完整 PNG 文件');
  const w = buf.readUInt32BE(16),
    h = buf.readUInt32BE(20);
  if (!w || !h) throw Error('PNG 尺寸错误');
  return { w, h };
}
export function makeStudio(lib) {
  const file = path.join(root, 'studio/index.html');
  const source = read(file);
  const left = '/*CATALOG*/',
    right = '/*END-CATALOG*/',
    i = source.indexOf(left),
    j = source.indexOf(right);
  if (i < 0 || j < i) throw Error('素材抽屉缺少数据边界');
  const embedded = {
    ...lib,
    assets: lib.assets.map((a) =>
      a.html
        ? a
        : {
            ...a,
            uri: 'data:image/png;base64,' + fs.readFileSync(assetFile(a.file)).toString('base64'),
          },
    ),
  };
  return (
    source.slice(0, i + left.length) +
    JSON.stringify(embedded).replaceAll('<', '\\u003c') +
    source.slice(j)
  );
}
export const studioFile = path.join(root, 'studio/index.html');
export function record(id, ids) {
  if (!/^[a-z0-9_-]{1,80}$/i.test(id)) throw Error('记录编号限英数、横线和下划线');
  const list = usage().filter((u) => u.id !== id);
  list.push({ id, at: new Date().toISOString(), assets: [...new Set(ids)] });
  write(usagePath, json(list));
}
