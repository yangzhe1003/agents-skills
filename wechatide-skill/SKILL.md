---
name: wechatide-skill
description: >-
  在微信小程序或小游戏项目中使用微信开发者工具（wechatide）。适用于新建或导入项目、修改 project.config.json、
  登录与开窗、编译和构建 npm、手机预览与上传体验版、模拟器自动化和日志调试、云开发，以及开发者工具安装更新。
metadata:
  short-description: 微信小程序与小游戏开发工具
  version: "0.3.11"
---

# 微信小程序与小游戏开发

按用户当前要做的事查阅对应指南。一个任务涉及多个步骤时，沿用已确认的项目绝对路径、AppID、项目类型、云环境、当前页面和窗口状态。

| 要做的事 | 包内指南 |
| --- | --- |
| 从零创建小程序或小游戏，选择 AppID，准备入口文件并导入 | [创建项目](references/create-project-guide.md) |
| 查项目列表、导入或分享代码片段、扫码登录、开关项目窗口或退出工具 | [项目管理与登录](references/projects.md) |
| 修改域名校验、热重载、基础库、源码目录或编译设置 | [项目配置](references/project-config-fields.md) |
| 编译页面或文件、构建 npm、刷新模拟器、手机预览、出二维码或上传体验版 | [编译、预览与上传](references/build-preview.md) |
| 点击、输入、断言、录制脚本、操作小游戏画布，或查 console、network、截图和缓存 | [模拟器自动化与调试](references/simulator.md) |
| 操作云环境、云函数、云数据库、云存储或消息推送 | [云开发](references/cloudbase.md) |
| 下载安装开发者工具、更新版本或修复 CLI 路径 | [安装与更新](references/installation.md) |

## 调用开发者工具

只改本地配置时直接编辑 JSON。新建项目时可以先准备本地文件。需要调用 `wechatide` 时，在能访问本机桌面的非沙箱终端执行。

1. 首次安装或导入本技能、明确检查安装状态，或 CLI 无法执行时，从技能根目录运行 `node scripts/check-installation.mjs`。日常开发从会话状态检查开始。
2. 本会话首次调用业务工具前，执行下方状态检查。`<skillVersion>` 取本文件的 `metadata.version`，`<clientName>` 取实际客户端名（如 `Codex`），会话内保持一致。版本关系为 `equal` 或 `agent_ahead` 且登录有效后，按当前入口处理令牌。安装、版本、登录与 CLI/MCP 令牌的返回分支见[运行前检查](references/environment-readiness.md)。
3. 编译、调试或自动化需要项目窗口时复用已有窗口。手机预览、二维码和上传可直接传项目路径。带 `--project` 的工具返回路径、配置或 AppID 错误时，按[项目错误处理](references/project-tool-error-guide.md)修复。
4. 工具返回 `pending` 和 `taskId` 时，提醒用户在开发者工具内完成交互。登录和客户端授权要主动轮询，其他操作保留任务 ID，恢复时先查原任务。轮询间隔、终态及重试条件见[异步任务与轮询](references/async-task-polling.md)。

```bash
wechatide -c <clientName> check_wechatide_status --skill-version <skillVersion>
wechatide -c <clientName> <toolName> [flags...] [--token <cliAccessToken>]
```

`--project` 和文件参数使用本地绝对路径。对象或数组可传 JSON，也可用工具支持的 `--<field>-file` 参数。按[工具索引](references/tool-index.md)查工具名，参数查 `wechatide <toolName> -h` 或[工具注册表](references/tools.yaml)中的对应条目。交互和授权约定见[操作权限](references/approval-policy.md)。

涉及小程序地图组件、定位或腾讯位置服务 API 的开发用法时，见[地图技能索引](references/map-skill-index.md)。编译和预览含地图的页面沿用本包流程。
