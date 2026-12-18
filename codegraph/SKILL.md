---
name: codegraph
description: 代码搜索与项目分析优先使用 CodeGraph MCP 的 codegraph_explore，先于全库 grep/Glob/Read/Explore/Task。适用于查找符号/函数/类/组件、了解项目结构、理解实现、追踪调用链、分析改动影响与相关测试。通过 query、projectPath、maxFiles 获取相关源码与关系；CLI 仅用于索引维护或 MCP 不可用时回退。字面量字符串搜索、单个已知文件读写可直接使用常规工具。
---

# CodeGraph MCP

代码搜索与项目分析时，**先调用 CodeGraph MCP 的 `codegraph_explore`**，不要先执行 CLI 查询或大范围爬仓库。CodeGraph 使用本地索引提供相关符号、源码及调用关系。

## 优先顺序

1. MCP `codegraph_explore`：查找、理解实现、追踪流程、修改前分析。
2. CLI：仅用于索引初始化/维护，或 MCP 不可用、确实未覆盖所需能力时补充。
3. Read / Grep / Glob：读取尚未返回的具体源码、交叉验证索引遗漏，或在 CodeGraph 不可用时降级。

例外：单个已知文件的读写、字面量字符串搜索不必先调用 CodeGraph。不要为了读配置或修改本技能而索引整个仓库。

## 1. 发现 MCP 工具

会话首次需要代码分析时，检查已暴露的工具；支持动态发现的宿主先搜索 `codegraph`。**不要把 `which codegraph` 或 `codegraph status` 作为调用 MCP 的前置条件**：MCP 服务可能运行在独立进程、容器或其他机器上。

当前通过 MCPHub 暴露的工具名：

```text
mcp__mcphub__codegraph_codegraph_explore
```

其他客户端的前缀可能不同，以实际发现的工具及其 schema 为准。不要假设存在 `codegraph_search`、`codegraph_callers` 等未暴露的 MCP 工具，也不要把 CLI 子命令当作 MCP 工具。

工具未出现时，检查宿主是否需要刷新 MCP 工具列表；不能仅凭本地 CLI 已安装或 MCPHub 显示 connected 就认定当前助手能调用它。

## 2. 调用 codegraph_explore

| 参数 | 必需 | 用途 |
| --- | --- | --- |
| `query` | 是 | 自然语言问题，或一组相关符号名、文件名、简短代码术语 |
| `projectPath` | 否 | **MCP 服务所在机器上**的目标项目绝对路径；从此目录向上寻找最近的 `.codegraph/` 索引 |
| `maxFiles` | 否 | 返回源码的最大文件数，默认 `12`；问题明确时可降低 |

推荐显式传入当前目标项目的 `projectPath`，避免误查 MCP 服务的默认项目。仅在确认默认项目就是目标项目时省略。跨项目查询时更换此参数；单仓多项目且只有子项目有索引时，传入对应子项目路径。远程服务无法直接读取客户端本地路径，不要将两台机器的路径混用。

参数示例（将路径替换为目标项目路径）：

```json
{
  "query": "登录请求如何校验用户并创建会话？ AuthService loginUser session",
  "projectPath": "/absolute/path/to/project",
  "maxFiles": 6
}
```

查询策略：

- 找符号或理解实现：直接给出名字、文件名或问题，不需要先跑 CLI `query`。
- 追踪调用链：把流程涉及的符号一起放入 `query`，例如 `loginUser validatePassword createSession`。
- 修改前分析：查询待改符号及相关调用者、依赖、测试，检查结果中的影响范围。
- 结果不完整：缩小问题、补充结果里的真实符号名，或适度提高 `maxFiles`；不要反复提交同样的宽泛查询。

## 3. 使用返回结果

- 工具返回的**原样源码视为已经 Read**，直接用于分析或精确编辑，不要再次打开同一段源码。
- 只有确实缺少实现、返回内容截断、或文件在调用后发生变化时，才补读具体文件/行范围。
- 空结果先核对项目路径、索引状态和查询用词，不代表代码不存在。
- 图谱关系和测试关联可能不完整；“未发现调用者/测试”不能作为“没有调用者/测试”的证明。必要时用精确搜索交叉验证，特别是 JSX、动态调用、re-export 等情况。
- 不要提交 `.codegraph/`，也不要因使用本技能而自动改动项目的 `.gitignore`。

## 4. 索引维护与 CLI 回退

仅在 MCP 明确报告索引缺失/过期、确有维护需要，或 MCP 不可用时使用 CLI。先说明回退原因；维护后优先重试 MCP。

CLI 必须在**服务所在机器和正确项目目录**运行；本地 CLI 无法维护远程服务的索引。以下命令在目标项目根目录执行：

```sh
command -v codegraph
codegraph --version
codegraph status
```

- 不在 PATH：先检查现有安装位置，例如 `~/.local/bin/codegraph`，不要直接重复安装。
- 多版本并存：检查版本与可执行路径，尽量使用 MCP 服务配置中的同一版本。
- 未初始化：`codegraph init`。
- 索引过期：`codegraph sync`。
- 锁冲突：先确认没有正在运行的索引任务；确认是遗留锁后才用 `codegraph unlock`，不要强行解除活动锁。
- 确需全量重建：先看当前版本 `codegraph index --help`，再执行相应命令。

MCP 不可用或缺少专项分析能力时，可使用当前 CLI 支持的命令（不确定参数时先看 `--help`）：

```sh
codegraph query "<partial-symbol>"
codegraph callers "<resolved-symbol>"
codegraph callees "<resolved-symbol>"
codegraph impact "<resolved-symbol>"
codegraph affected <files...>
codegraph files
```

CLI 关系查询先用 `query` 解析真实符号名；这不是 MCP `codegraph_explore` 的前置步骤。CLI 仍不可用时，说明原因并使用常规工具继续，不要无限重试。

## 安装与接入（仅确有需要时）

已能调用 MCP 时，无需为了使用本技能再装 CLI。首次安装或修改宿主配置时，先确认用户授权与目标客户端，不要默认修改 Cursor、Pi 或 MCPHub 配置。

上游项目：`https://github.com/colbymchenry/codegraph`。按当前上游安装说明选择安装方式，安装后核对版本。

MCP 服务采用 stdio 启动：

```sh
/absolute/path/to/codegraph serve --mcp --path /absolute/path/to/project
```

配置时使用真实可执行路径；`--path` 是服务默认项目，查询其他已索引项目使用工具参数 `projectPath`。接入完成后，在目标助手中发现工具并做一次实际调用，区分“服务已连接”和“助手可用”。

## 避免

- MCP 可用时仍把 CLI `query → callers` 当作默认流程。
- 每次 MCP 调用前都运行 `which`、`status`、`sync`。
- 忽略 `projectPath`，把默认项目的结果用于另一个仓库。
- 工具已返回原样源码，仍重复 Read 相同内容。
- 图谱没有返回调用者，就断言符号未被使用。
- MCP 工具未暴露，就宣称当前助手已经可以使用它。
