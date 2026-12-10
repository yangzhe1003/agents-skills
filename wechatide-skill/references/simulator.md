# 模拟器自动化与调试

复用当前[项目窗口](projects.md)。按已知的 `compileType` 选择交互方式，小程序 `miniprogram` 使用页面和选择器，小游戏 `game` / `gamePlugin` 使用画布坐标。

## 小程序页面

| 操作 | 工具 |
| --- | --- |
| 切换页面、读当前页和页栈 | `automation_navigate`、`automation_runtime_info` |
| 点击、输入、长按、读取文本或样式 | `automation_element_action`，指定 `selector` |
| 查询元素、读写 page data、调用页面方法 | `automation_page_action`，可先用 `querySelectorAll` 确认选择器 |
| 页面滚动、真机调试、关闭工具 | `automation_viewport_action` 对应 `pageScrollTo`、`remote`、`close` |
| 生成可复用的自动化脚本 | `automation_generate_script`。检查脚本后，在有 `miniprogram-automator` 依赖的项目中运行 `node <script> [projectPath]`。省略项目路径时使用录制路径 |

用工具自带的 `waitForSelector` 或 `wait` 等待目标出现。超时时核对当前页和选择器。操作后读取文本、页面数据或截图，对照预期结果给出通过或失败的结论。

```bash
wechatide -c <clientName> automation_page_action --project <project> --action querySelectorAll --selector button
wechatide -c <clientName> automation_element_action --project <project> --selector button --action tap --wait-for-selector button
```

## 小游戏画布

先用 `simulator_screenshot` 取得画面与图片宽高。用 `automation_game_action` 执行 tap、swipe 或 touch 系列动作，再截图确认结果。可用 `wait` 指定等待秒数。

默认坐标空间是逻辑画布。按截图像素取点时，传 `--coordinate-space image` 以及这张截图实际返回的 `--image-width` 和 `--image-height`，由工具换算。下例适用于 750 × 1334 的截图。

```bash
wechatide -c <clientName> simulator_screenshot --project <project>
wechatide -c <clientName> automation_game_action --project <project> --action tap --x 240 --y 680 --coordinate-space image --image-width 750 --image-height 1334
wechatide -c <clientName> automation_game_action --project <project> --action swipe --start-x 20 --start-y 400 --end-x 300 --end-y 400 --duration 300
```

页面导航、选择器、page data、页栈和脚本录制仅用于小程序。两类项目均可按任务需要使用 `automation_evaluate` 执行表达式、`automation_wx_api` 调用或模拟 wx API，以及 `automation_testaccount` 管理测试号和 ticket。小游戏表达式使用游戏运行时提供的对象。

## 查日志、请求和画面

1. 记录复现步骤。小程序记下页面和选择器，小游戏记下触摸坐标、坐标空间和截图尺寸。
2. `get_simulator_console` 和 `get_simulator_network` 的 `command` 传 grep 表达式。空结果表示没有匹配行，想看全部记录时使用 `grep -n .`。
3. 截图统一用 `simulator_screenshot`，可用 `--path` 指定输出文件。小程序可用 `--wait-for-selector` 等到目标出现。
4. 报告症状、关键日志或截图、可能原因和恢复步骤。怀疑模拟器卡住时用 `simulator_refresh` 并核实结果。需要清理特定缓存时用 `debug_clear_cache`，记录它对当前调试状态的影响。

```bash
wechatide -c <clientName> get_simulator_console --project <project> --command "grep -i error"
wechatide -c <clientName> get_simulator_network --project <project> --command "grep -n ."
wechatide -c <clientName> simulator_screenshot --project <project> --wait-for-selector .submit-btn
```
