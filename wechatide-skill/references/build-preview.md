# 编译、预览与上传

## 在模拟器中验证

在已打开的[项目窗口](projects.md)中，根据要验证的结果选工具。

| 目标 | 工具 | 如何判断结果 |
| --- | --- | --- |
| 编译并打开指定小程序页面 | `simulator_open_page --project <project> --page pages/index/index`，可加 `--query id=1` | 核对当前页或页面元素 |
| 刷新小程序或小游戏 | `simulator_refresh --project <project>` | 成功返回表示已触发刷新。查看实际画面或日志确认编译效果 |
| 校验单文件编译结果 | `compile_wxml`、`compile_wxss` | 仅覆盖小程序的页面模板或样式 |
| 构建 npm | `build_npm --project <project>`，需要时按项目传 `--compile-type` | 会写入本地构建产物，保留工具返回的构建结果 |

小游戏使用刷新或构建 npm。页面异常时查看[模拟器日志或截图](simulator.md)。

## 真机预览与体验版

可直接从项目目录发起以下操作，无需先打开项目窗口。

| 用户意图 | 调用方式 |
| --- | --- |
| 发到手机预览 | 默认用 `auto_preview`，可按要求传 `--page-path`、`--query`、`--scene` |
| 生成扫码预览二维码 | 用 `create_preview_qrcode`，优先 `--qr-format window`。需要二维码文件或信息文件时按工具帮助指定输出 |
| 明确要求上传代码或发布体验版 | 用 `upload`，传上传版本，按需传版本说明 |

```bash
wechatide -c <clientName> auto_preview --project <project> --page-path pages/index/index --query id=1
wechatide -c <clientName> create_preview_qrcode --project <project> --qr-format window
wechatide -c <clientName> upload --project <project> --upload-version 1.0.0 --desc "本次体验版说明"
```

账号权限或登录错误按返回信息处理。确认被取消或超时时保留原结果，尤其是上传有 `taskId` 时先[查询原任务](async-task-polling.md)。
