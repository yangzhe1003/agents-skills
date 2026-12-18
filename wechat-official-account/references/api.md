# 接口与草稿包

脚本路径相对于技能目录。适用单篇 news 图文创建、或按索引替换多图文里的一篇普通图文。不是原生模板接口。请先核对账号有对应能力。仅从环境取 `WECHAT_MP_APPID` 和现成的 `WECHAT_MP_ACCESS_TOKEN`，不请求用户把密钥贴在聊天里。两者由同一可信来源注入，脚本只能比对声明的 AppID，不能鉴别令牌实际归属。

## 本地格式

`draft.json` 与对应 PNG/JPEG 放在同一个目录，不要放其他待上传内容。仅接受可信来源的简单内联 HTML，脚本做格式检查而非全面的 HTML 消毒。正文图按如下精确形式映射，封面可改用 `thumb_media_id`（同账号永久图片素材 ID）。

```json
{
  "title":"示例标题",
  "author":"作者",
  "digest":"摘要",
  "content":"<p>正文</p><p><img src=\"asset:pic1\" style=\"width:100%;\"></p>",
  "images":{"pic1":"photo.png"},
  "cover":"cover.jpg"
}
```

预检限制：标题 32 字、作者 16 字、摘要 120 字，正文少于 2 万字符且小于 1 MB；替换图片 URL 后复检。正文文件严格小于 1,000,000 字节，封面小于 10,000,000 字节。正文使用 media/uploadimg 返回 URL，封面使用 material/add_material 的 image，新增永久素材。更新按整篇普通图文替换，不是字段合并。涉及评论、来源、商品等额外设置，不用该简化脚本覆盖，改走人工核对。

## 指令

```sh
node scripts/upload-image.mjs /路径/photo.png --role body
node scripts/upload-image.mjs /路径/cover.jpg --role cover
node scripts/create-draft.mjs /路径/draft.json
node scripts/list-drafts.mjs --offset 0 --count 10
node scripts/update-draft.mjs /路径/draft.json --media-id 原稿ID --index 0 --expected-title '当前标题'
```

以上均离线。完成必要授权且账号无误后，才可在对应命令末尾附加 `--execute --account "$WECHAT_MP_APPID"`。创建与更新已自动包含上传，通常不用单独调用上传命令。更新会先读回旧标题，并比对上传期间有无变化，不提供原子锁；避免多人并发编辑。列表仅摘要。写入后回读标题、非空正文和图片数，不代表排版正确；退出码 2 表示收到回执但回读不全，不重新提交。

缓存默认在 `~/.local/share/wechat-official-account/wechat-cache.json`，可在凌瑶瑶专属流程指定 `WECHAT_MP_DATA_DIR="$HOME/.local/share/yaoyao"`。按 AppID、用途、文件 SHA-256 分开，串行使用。上传缓存失效时只为具体失效图片单独执行带 `--refresh` 的上传，须重新确认；不要重复创建草稿。缓存不含访问令牌，仍应保留在本地。

官方接口参考（账号权限和字段变更以平台为准）：
- https://developers.weixin.qq.com/doc/subscription/api/draftbox/draftmanage/api_draft_add.html
- https://developers.weixin.qq.com/doc/subscription/api/draftbox/draftmanage/api_draft_update.html
- https://developers.weixin.qq.com/doc/subscription/api/draftbox/draftmanage/api_draft_batchget.html
- https://developers.weixin.qq.com/doc/subscription/api/draftbox/draftmanage/api_getdraft.html
- https://developers.weixin.qq.com/doc/subscription/api/material/permanent/api_uploadimage.html
- https://developers.weixin.qq.com/doc/subscription/api/material/permanent/api_addmaterial.html
