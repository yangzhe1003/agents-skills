import { args, cli, image, summary, upload } from './api.mjs';
await cli(async () => {
  const opts = args({ role: { type: 'string' }, refresh: { type: 'boolean' } }),
    img = image(opts.file, opts.role);
  if (!opts.execute) return { dryRun: true, ...summary(img) };
  return { [img.role === 'body' ? 'url' : 'media_id']: await upload(img, opts) };
});
