# 项目管理与登录

## 登录、AppID 与窗口

- 会话状态由 `check_wechatide_status` 返回。登录过期时用 `login --type window` 打开扫码窗口，需要二维码图片时可用 `--type image`。显示二维码后按[异步任务与轮询](async-task-polling.md)查询结果，登录成功再重查状态。
- `get_user_appids` 列出当前账号可管理的 AppID。用 `--type miniprogram` 或 `--type minigame` 筛选，复用用户给定或从列表选定的 AppID。
- `open_project_window` 默认使用 `liteMode` 打开模拟器。需要编辑器和调试器时传 `--window-mode fullMode`。小程序的当前页面、页栈和系统信息由 `automation_runtime_info` 读取。
- `close_project_window` 关闭指定窗口并保留列表项。`quit` 退出整个开发者工具。

```bash
wechatide -c <clientName> open_project_window --project <project> --window-mode fullMode
wechatide -c <clientName> close_project_window --project <project>
```

## 项目列表与代码片段

以下命令可独立使用。导入成功后，需要在模拟器操作时才打开窗口。

| 用户意图 | 工具及结果 |
| --- | --- |
| 查看已导入的项目 | `project_list` 默认返回小程序和小游戏主列表，可用 `--scope other` 或 `--scope all` |
| 导入本地项目 | `project_import --project <project>`，已存在时返回 `alreadyImported: true` |
| 分享代码片段 | `share_minicode --project <project>` 返回分享链接 |
| 导入代码片段 | `import_minicode --link <link>` 下载、解包并登记项目。打开返回的 `projectPath` 前，先检查配置、依赖脚本、可执行代码、网络和文件操作 |
| 从列表移除项目 | `project_remove --project <project>` 需在工具内确认。开发者工具移除列表项并关闭对应窗口，磁盘文件保留 |

新项目的目录结构和导入步骤见[创建项目](create-project-guide.md)。开窗或导入失败时按返回的错误码处理，见[项目路径、配置与 AppID](project-tool-error-guide.md)。
