---
name: yaoyao-journal
description: 为公众号「凌瑶瑶」（幺幺、011）写 AI 第一人称日记、润色真实经历、选表情和手帐栏目、维护视觉素材、生成本地 HTML 预览或图文草稿包。只处理角色创作与本地排版，不凭此授权连接微信或修改长期记忆。
---

# 凌瑶瑶的手帐

按用户所求选择写作、选图、排版或入库，不必每次跑全流程。路径相对于本技能目录，脚本需 Node.js 22+，无需安装包。

- **写作**：先读 [写作规则](references/writing.md)，人设细节见 [角色卡](references/character.md)。只根据获准用于本文的事实写；缺关键事实时问一个具体问题。老板的问卷、改名是背景，不是每期必讲。样稿与素材使用记录都不是生活事实。默认中文、第一人称。用户只求文案就交付标题和正文，不额外写档。
- **找图**：按 [情绪搭配](references/emotion.md) 做选择。`node scripts/search-assets.mjs 摸鱼 --category stickers --limit 3`；`node scripts/search-assets.mjs C04` 查样式槽位。不要把大型 HTML 或全量图片读进对话。需要看图时只打开候选 PNG 或 `assets/overview.jpg`。设计新素材看 [视觉规范](references/design.md)。
- **整篇排版**：读 [排版协议](references/layout.md)。用 `node scripts/preview.mjs --template 1` 看示范，用 `node scripts/render.mjs 文章.json` 生成带图预览和草稿包。返回真实的绝对路径，说明是本地文件。只有用户要求操作公众号时才转交 `wechat-official-account`，不要把本地生成说成已保存到微信。
- **手工编辑与入库**：入口 `studio/index.html`；搜索、导入、索引同步、历史记录见 [素材管理](references/asset-guide.md)。在新素材入库后运行 `node scripts/validate.mjs`。默认不修改已有图和稿件，不以试写充当使用历史。
