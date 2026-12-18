# 素材与运行目录

`assets/manifest.json` 是主索引。类别 `brand headers stickers decorations components footers illustrations`；B/H/E/D/C/F/A 编号永久保留。`assets/templates` 为五篇示例，`assets/wechat` 只保存偏大原图的轻量正文副本。`studio/index.html` 是已嵌入图片的独立抽屉，可直接双击。抽屉暂存在对应浏览器，换位置前先导出。概览 JPG 是首版快照，不是动态清单。

`node scripts/search-assets.mjs 破防 委屈 --category stickers --limit 4` 按名称、标签和最近使用情况排序，并非向量搜索。`node scripts/import-asset.mjs 路径.png --id E13 --name 新表情名 --tags '心情 场景' --size 30` 默认只预检，获准后加 `--apply` 才新增，已有编号不可覆盖。大图带 `--wechat 路径.jpg`（小于 1 MB）。只接收本人确认过的成图。新图片不会自动改变旧母版。勿并发修改索引。

`node scripts/validate.mjs` 检查原图尺寸、组件、轻量版、示范引用及内嵌数据。手工维护后如需更新抽屉，加 `--sync-studio`。修改组件文案时同时维护 manifest 的 html、components 原文件和受影响的 templates 示例。

运行目录默认为 `~/.local/share/yaoyao`，可通过 `YAOYAO_DATA_DIR` 指定。渲染与预览按需新建 drafts、previews。定稿获准记录后用 `render.mjs 文章.json --record 文章编号` 记入 asset-usage.json，同编号替换历史，编号仅英数、下划线和横线。这表示选用，不表示发表；预览不会计数。不要把历次稿件、账号缓存、凭证放进技能目录。
