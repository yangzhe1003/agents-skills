import fs from 'node:fs';
import path from 'node:path';
import { args, request, image, summary, upload } from './api.mjs';
const textLimit = (s, max, label) => {
  if (typeof s !== 'string' || Array.from(s).length > max)
    throw Error(`${label} 应为不超过 ${max} 字的文本`);
};
function checkContent(content) {
  textLimit(content, 19999, '正文');
  if (
    !content.trim() ||
    Buffer.byteLength(content) >= 1000000 ||
    /<\s*(script|iframe|form|object|link|svg|style)\b|\son\w+\s*=|javascript:|file:\/\/|data:image|〔插图|url\s*\(|\bsrcset\s*=/i.test(
      content,
    )
  )
    throw Error('正文有不支持的标记、图片占位或超限');
}
function packet(file) {
  const base = path.dirname(fs.realpathSync(file));
  const p = JSON.parse(fs.readFileSync(file, 'utf8'));
  const { title, author = '', digest = '', content, images = {}, cover, thumb_media_id } = p;
  textLimit(title, 32, '标题');
  textLimit(author, 16, '作者');
  textLimit(digest, 120, '摘要');
  checkContent(content);
  if (
    !title.trim() ||
    !!cover === !!thumb_media_id ||
    (thumb_media_id && !/^[\w-]+$/.test(thumb_media_id))
  )
    throw Error('需标题，并且 cover 本地封面与 thumb_media_id 永久素材 ID 二选一');
  function local(name, role) {
    if (typeof name !== 'string' || name !== path.basename(name) || !name)
      throw Error('图片只允许草稿包内的文件名');
    const src = fs.realpathSync(path.join(base, name));
    if (path.dirname(src) !== base) throw Error('拒绝引用包外图片');
    return image(src, role);
  }
  const ids = [];
  for (const tag of content.match(/<img\b[^>]*>/gi) || []) {
    const m = tag.match(/\ssrc="asset:([\w-]+)"/);
    if (!m || (tag.match(/\ssrc\s*=/gi) || []).length !== 1)
      throw Error('正文图须使用 src="asset:编号" 并在 images 中映射');
    if (!ids.includes(m[1])) ids.push(m[1]);
  }
  if (
    !images ||
    Array.isArray(images) ||
    typeof images !== 'object' ||
    Object.keys(images).length !== ids.length ||
    ids.some((k) => !Object.hasOwn(images, k))
  )
    throw Error('images 必须与正文图片一一对应，拒绝额外附件');
  const body = ids.map((id) => [id, local(images[id], 'body')]);
  const thumb = cover ? local(cover, 'cover') : null;
  return { article: { title, author, digest, content, thumb_media_id }, body, thumb };
}
export async function draft(update) {
  const opt = args({
    refresh: { type: 'boolean' },
    ...(update
      ? {
          'media-id': { type: 'string' },
          index: { type: 'string' },
          'expected-title': { type: 'string' },
        }
      : {}),
  });
  const id = opt['media-id'],
    index = update ? Number(opt.index) : 0;
  if (
    update &&
    (!id || !/^\d+$/.test(opt.index) || !Number.isSafeInteger(index) || !opt['expected-title'])
  )
    throw Error('更新需提供 --media-id、--index 和 --expected-title');
  const { article, body, thumb } = packet(opt.file);
  const plan = {
    action: update ? 'update' : 'create',
    title: article.title,
    media_id: id,
    index,
    expectedTitle: opt['expected-title'],
    body: body.map(([, img]) => summary(img)),
    cover: thumb ? summary(thumb) : '已有永久素材',
  };
  if (!opt.execute) return { dryRun: true, ...plan };
  const lookup = async (media_id) => (await request('draft/get', { media_id })).news_item?.[index];
  async function checkExisting() {
    const item = await lookup(id);
    if (
      !item ||
      item.title !== opt['expected-title'] ||
      (item.article_type && item.article_type !== 'news')
    )
      throw Error('草稿标题、类型或索引不匹配，停止更新');
    return item;
  }
  const before = update ? await checkExisting() : null;
  for (const [key, img] of body) {
    const url = await upload(img, opt);
    article.content = article.content.replaceAll(
      `src="asset:${key}"`,
      () => `src="${url.replaceAll('&', '&amp;')}"`,
    );
  }
  checkContent(article.content);
  if (thumb) article.thumb_media_id = await upload(thumb, opt);
  if (update && JSON.stringify(await checkExisting()) !== JSON.stringify(before))
    throw Error('草稿在上传期间已改变，停止覆盖');
  const response = update
    ? await request('draft/update', { media_id: id, index, articles: article })
    : await request('draft/add', { articles: [article] });
  const media_id = update ? id : response.media_id;
  if (!media_id || (update && response.errcode !== 0))
    throw Error('写入结果不明，核查后台，不自动重试');
  let verified = false;
  try {
    const saved = await lookup(media_id);
    verified =
      saved?.title === article.title &&
      !!saved.content &&
      (saved.content.match(/<img\b/gi) || []).length ===
        (article.content.match(/<img\b/gi) || []).length;
  } catch {}
  if (!verified) process.exitCode = 2;
  return {
    action: plan.action,
    media_id,
    index,
    title: article.title,
    verified,
    message: verified
      ? '已回读标题及正文图片数量，请预览样式'
      : '有写入回执，回读未确认。请核查后台，不要重复提交',
  };
}
