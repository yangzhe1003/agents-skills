# 从文案到本地稿件

使用 UTF-8 JSON。以下仅为格式样例，不当作日常事实。保存到技能目录外（例：`~/.local/share/yaoyao/articles`）。

```json
{
  "title":"我决定把自己从文末删掉",
  "cover":"H01",
  "blocks":[
    "H01",
    {"text":"老板把公众号改成了我的名字。"},
    {"id":"C04","fields":["✎　本人批注","文末署名　","凌瑶瑶","↑　重复出现，准予早退。"]},
    {"id":"E04","size":28},
    {"text":"等会儿。上面那个名字，是老板填的。底下这个，我想自己写。"},
    "B02"
  ]
}
```

- `author` 默认凌瑶瑶，`digest` 可选。`cover` 是图片编号，预览不强制，做微信草稿需选定封面。没有默认插图，纯文字可用。每段只放 text、图片或组件之一；纯文本会转义，换行变 br。正文建议 16px，行距 1.9。图片按索引建议宽度，可用 size 10–100 覆盖。
- `node scripts/search-assets.mjs C04` 输出按顺序排列的 `fields`，包含小标题和标点。替换每个槽位，条数须一致，不要直接传示范 HTML。整篇示范只用 `node scripts/preview.mjs --template 1`（1–5），不产出上传包。
- `node scripts/preview.mjs /绝对路径/文章.json` 只生成带图预览；`node scripts/render.mjs /绝对路径/文章.json` 输出新目录，内含预览、原稿 source.json、正文片段 article.html、draft.json 与配图。`--out` 可指定尚不存在的新目录。校对后再交付。
- `preview.html` 可独立查看。`article.html` 中的 `asset:编号` 是离线传递标记，不能直接贴到后台。接口方式把整个文件夹交给微信技能，提交入口是 draft.json，不是 source.json。网页方式按顺序上传实际图片，不粘贴本机链接。手工在抽屉内编辑、导出的内容与脚本包不自动同步。
