---
name: ui-ux-pro-max
description: 为网页、移动端和桌面应用设计或审阅 UI/UX，按产品场景检索布局、配色、字体、图表和交互建议。也用于制作可复用的 UI 模板、设计令牌、品牌视觉、横幅和 HTML 演示稿。
metadata:
  upstream: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
  revision: 95b29e8302d486bb41278b3e0d3602637d7e059a
---

# UI UX Pro Max

按当前交付物选择模块。做页面模板、大屏或应用界面时，先从 UI/UX 模块获取与产品和技术栈匹配的建议。

| 任务 | 模块指南 |
| --- | --- |
| 页面布局、配色、字体、图表、交互或无障碍评审 | [UI/UX 设计与检索](modules/ui-ux-pro-max/guide.md) |
| 用 Tailwind CSS 或 shadcn/ui 实现组件、主题和响应式布局 | [界面样式](modules/ui-styling/guide.md) |
| 定义设计令牌、CSS 变量和组件状态 | [设计系统](modules/design-system/guide.md) |
| 品牌语调、视觉规范和素材一致性 | [品牌规范](modules/brand/guide.md) |
| Logo、图标、企业识别系统和社交媒体配图 | [视觉设计](modules/design/guide.md) |
| 广告横幅、社交封面和网站头图 | [横幅设计](modules/banner-design/guide.md) |
| HTML 演示稿、路演和数据展示 | [演示设计](modules/slides/guide.md) |

指南中的 `scripts/`、`references/` 和 `../<模块名>/` 均以该指南所在目录为基准。处理项目文件时，保持工作目录在用户项目内，通过绝对路径调用模块脚本。

例如，在本机为水务监控大屏生成设计建议，再单独检索 Vue 的实现要点。

```bash
ui_search="$HOME/.agents/skills/ui-ux-pro-max/modules/ui-ux-pro-max/scripts/search.py"
python3 "$ui_search" "water utility monitoring dashboard map alerts" --design-system
python3 "$ui_search" "large reactive lists" --stack vue
```
