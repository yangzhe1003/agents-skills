import { args, request, cli } from './api.mjs';
await cli(async () => {
  const opts = args(
    { offset: { type: 'string', default: '0' }, count: { type: 'string', default: '10' } },
    0,
  );
  const offset = Number(opts.offset),
    count = Number(opts.count);
  if (
    !Number.isInteger(offset) ||
    offset < 0 ||
    !Number.isInteger(count) ||
    count < 1 ||
    count > 20
  )
    throw Error('offset 从 0 起，count 为 1–20');
  const payload = { offset, count, no_content: 1 };
  if (!opts.execute) return { dryRun: true, ...payload };
  const res = await request('draft/batchget', payload);
  if (!Array.isArray(res.item) && res.item_count !== 0) throw Error('列表返回不完整');
  return {
    total: res.total_count,
    items: (res.item || []).map((a) => ({
      media_id: a.media_id,
      updated: a.update_time,
      titles: a.content?.news_item?.map((i) => i.title),
    })),
  };
});
