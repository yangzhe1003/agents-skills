import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { parseArgs } from 'node:util';

export function args(options = {}, n = 1) {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { execute: { type: 'boolean' }, account: { type: 'string' }, ...options },
  });
  if (positionals.length !== n) throw Error(`需要 ${n} 个文件参数`);
  if (
    values.execute &&
    (!process.env.WECHAT_MP_ACCESS_TOKEN ||
      !process.env.WECHAT_MP_APPID ||
      values.account !== process.env.WECHAT_MP_APPID)
  )
    throw Error(
      '实调需环境变量 WECHAT_MP_ACCESS_TOKEN 和 WECHAT_MP_APPID，且 --account 必须与该 AppID 一致',
    );
  return { ...values, file: positionals[0] };
}
export async function request(route, data, params = {}) {
  const url = new URL('https://api.weixin.qq.com/cgi-bin/' + route);
  url.searchParams.set('access_token', process.env.WECHAT_MP_ACCESS_TOKEN);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const form = data instanceof FormData;
  let result;
  try {
    const response = await fetch(url, {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(25000),
      headers: form ? {} : { 'content-type': 'application/json; charset=utf-8' },
      body: form ? data : JSON.stringify(data),
    });
    if (!response.ok) throw Error();
    result = await response.json();
  } catch {
    throw Error(`${route} 网络或返回异常，远端状态不确定；先核对，不自动重试`);
  }
  if (!result || typeof result !== 'object') throw Error('微信返回无法识别');
  if (result.errcode !== undefined && Number(result.errcode) !== 0)
    throw Error(`微信 ${route} 错误码 ${Number(result.errcode)}，停止操作`);
  return result;
}
export function image(file, role) {
  if (!['body', 'cover'].includes(role)) throw Error('请选择 body 或 cover');
  const stat = fs.statSync(file);
  if (!stat.isFile() || stat.size >= (role === 'body' ? 1000000 : 10000000))
    throw Error(`${path.basename(file)} 超过限制或不是普通文件`);
  const bytes = fs.readFileSync(file),
    ext =
      bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a'
        ? 'png'
        : bytes.subarray(0, 3).toString('hex') === 'ffd8ff'
          ? 'jpg'
          : null;
  if (!ext || !/\.(png|jpe?g)$/i.test(file)) throw Error('只允许 PNG/JPEG 图片');
  return {
    file: path.basename(file),
    role,
    bytes,
    ext,
    hash: createHash('sha256').update(bytes).digest('hex'),
  };
}
export function summary({ file, role, bytes, hash }) {
  return { file, role, size: bytes.length, sha256: hash };
}
function validResult(value, role) {
  if (typeof value !== 'string' || !value) return false;
  if (role === 'cover') return /^[\w-]+$/.test(value);
  return /^https?:\/\/[\w.-]+\.qpic\.cn\/[^\s"'<>]+$/i.test(value);
}
export async function upload(img, opts) {
  if (!opts.execute) throw Error('未授权联网');
  const dir = path.resolve(
    process.env.WECHAT_MP_DATA_DIR ||
      path.join(os.homedir(), '.local/share/wechat-official-account'),
  );
  const file = path.join(dir, 'wechat-cache.json'),
    key = `${opts.account}:${img.role}:${img.hash}`;
  const cache = () => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {});
  const prev = cache()[key]?.value;
  if (!opts.refresh && validResult(prev, img.role)) return prev;
  const form = new FormData();
  form.append(
    'media',
    new Blob([img.bytes], { type: img.ext === 'jpg' ? 'image/jpeg' : 'image/png' }),
    `${img.hash.slice(0, 12)}.${img.ext}`,
  );
  const cover = img.role === 'cover';
  const reply = cover
    ? await request('material/add_material', form, { type: 'image' })
    : await request('media/uploadimg', form);
  const value = cover ? reply.media_id : reply.url;
  if (!validResult(value, img.role)) throw Error('上传返回值需要核实，请勿直接重复上传');
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const tmp = path.join(dir, randomUUID() + '.tmp');
  fs.writeFileSync(
    tmp,
    JSON.stringify({ ...cache(), [key]: { value, at: new Date().toISOString() } }, null, 2),
    { mode: 0o600, flag: 'wx' },
  );
  fs.renameSync(tmp, file);
  return value;
}
export async function cli(fn) {
  try {
    console.log(JSON.stringify(await fn(), null, 2));
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
