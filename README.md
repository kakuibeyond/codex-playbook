# 城市漫游 · 地点清单

一个用于体验 Codex 开发协作的轻量网页示例项目，按名称查找城市中的公园、书店和小店。

页面使用本地样例数据，无账号、外部 API、数据库和 npm 依赖；可选 MCP 工具在 `mcp/` 单独安装依赖。

## 当前功能

- 展示杭州、南京、苏州的 6 个虚构地点
- 按名称即时搜索，自动忽略首尾空白与英文大小写
- 按城市筛选，城市与名称同时满足才显示对应地点
- 显示匹配数量，无匹配时展示空提示
- 切回全部城市保留名称搜索，清除全部筛选后恢复全部地点
- 支持窄屏布局
- 点击“导出 CSV”下载当时全部匹配结果，保持列表顺序，字段为 name、city、category
- 文件建议名 places.csv，UTF-8 带 BOM，记录使用 CRLF；逗号、引号和字段内换行按 CSV 规则转义
- 零结果禁用导出；生成期间防重复，筛选与清除仍可用，当前下载保持点击快照
- 可检测失败提示“导出失败，请重试”；修改或清除筛选保留提示，下次有效导出开始清除并读取新结果
- 必需字段缺失、null 或非文本时整次失败；空字符串合法。页面只能确认下载发起，不能确认用户最终保存

## 启动与停止

需要 Bash、Python 3.9+；运行测试另需 Node.js 22+，脚本适用于 macOS 与 Linux。

```bash
bash scripts/dev.sh start
bash scripts/dev.sh status
bash scripts/dev.sh restart
bash scripts/dev.sh stop
```

启动后打开 <http://127.0.0.1:8764/>，脚本后台运行服务，关闭启动终端后仍可访问。

默认端口为 8764，端口占用时不会停止其他服务，可改用 `PORT=8765 bash scripts/dev.sh start`，后续 status、restart、stop 使用同一个 PORT。

重复 start 不创建第二个服务；stop 在未运行时也可执行，服务日志与运行状态保存在 `artifacts/runtime/<端口>/`，不提交到 Git。

脚本依据自身位置定位项目，也可在其他目录通过脚本的绝对路径执行。

## 代码与资料索引

| 路径 | 内容 |
|---|---|
| `src/index.html` | 页面结构、搜索与城市控件 |
| `src/styles.css` | 页面样式与窄屏布局 |
| `src/places.mjs` | 本地地点样例 |
| `src/filter.mjs` | 条件筛选规则 |
| `src/view.mjs` | 控件事件、卡片、数量与空状态 |
| `src/app.mjs` | 页面入口 |
| `src/csv.mjs`、`src/export-controller.mjs`、`src/download.mjs` | CSV 转换、导出状态与浏览器下载 |
| `docs/tasks/csv-export/` | CSV 实现、验证与交接记录 |
| `scripts/dev.sh` | 启动、停止、重启和状态查询入口 |
| `scripts/dev_server.py` | 本地静态服务、进程身份校验与运行记录 |
| `tests/` | 筛选规则与服务生命周期检查 |
| `docs/tasks/city-filter/` | 城市筛选需求、计划、验证与交接记录 |
| `docs/handoff.template.md` | 工作交接模板 |
| `AGENTS.md` | 开发协作约定 |
| `.agents/skills/check-place-list/` | 项目页面检查 Skill |
| `examples/user-skills/check-handoff/` | 个人 Skill 演示源文件 |
| `mcp/` | 本地只读 MCP 服务、演示客户端与协议测试 |
| `examples/codex-mcp.example.toml` | 本地与高德 MCP 脱敏配置模板 |
| `docs/tasks/extensions/` | 扩展能力计划、用法与验证 |

## 检查

```bash
node --test --test-reporter=spec tests/*.test.mjs
```

当前共 27 项：10 项筛选测试、4 项服务脚本集成测试、2 项启动 Hook 脚本测试和 11 项 CSV 转换、导出状态与下载测试，脚本测试使用临时目录和独立端口，不占用正在使用的项目服务。

页面另有 8 项状态检查，记录见 [城市筛选检查结果](docs/tasks/city-filter/verification.md)。

## 开发协作

- 开始前阅读 README、AGENTS.md 与当前任务文档，确认分支和已有改动
- 先明确目标、约束和完成条件，再保存实现与测试计划
- 完成修改后运行测试，并打开页面核对关键交互
- 将实际结果、未验证事项和待办记录到任务文档
- 在任务分支提交，切换分支前保存已有工作

`main` 保存名称搜索基础版本，城市筛选在 `codex/city-filter` 分支开发，两个分支共用同一网址，切换后刷新页面。

## 可选扩展能力

Node.js 22+ 环境，在仓库根目录执行：

```bash
npm --prefix mcp ci
npm --prefix mcp test
npm --prefix mcp run demo
```

`query_places` 复用页面筛选函数，只读取固定虚构样例。接入 Codex、个人 Skill 安装与高德配置见 [扩展能力说明](docs/tasks/extensions/usage.md)。

`codex/lesson-5-extensions` 从城市筛选分支创建，维护 Skill、MCP 和配置示例；切回其他分支前先保存新增工作。


## 本地任务协作练习

`codex/lesson-6-practice` 基于扩展能力分支，保存类别筛选的起始任务和配套检查资源，类别功能待实现。

| 路径 | 用途 |
|---|---|
| `docs/tasks/category-filter/task.md` | 类别筛选规则、验收与影响范围 |
| `docs/tasks/category-filter/check-prompt.md` | 非交互规则检查的固定输入 |
| `.codex/hooks.json` | SessionStart 事件配置 |
| `.codex/hooks/session_context.py` | 只读 Git 环境上下文脚本 |
| `scripts/check-with-codex.sh` | 固定输入执行入口与独立报告目录 |
| `tests/session-context.test.mjs` | Hook 输出与错误输入检查 |

新建工作树以此分支为起点，确认任务与脚本齐全；原目录与新目录启动服务时使用不同 PORT，例如新目录使用 8766，停止时沿用相同端口。本地 MCP 的启动路径也须对应实际要检查的目录。

Hook 要求 Python 3.9+ 与 Git。项目层受信任后，在 Codex Hooks 设置或 CLI `/hooks` 中审阅并信任定义，然后启动匹配的新会话。配置仅匹配 startup、resume、fork，单独运行脚本不能证明 Codex 已触发 Hook。

非交互检查需要已认证、模型可用的 Codex CLI，在仓库根目录执行：

```bash
bash scripts/check-with-codex.sh
```

脚本以只读权限运行筛选测试与源码检查，每次将事件、报告、诊断和退出状态保存到 `artifacts/codex-check.*`。这些文件不提交，用完清理。退出码反映进程状态，业务是否满足要求以报告与实际验证为准；浏览器未运行时页面行为属于未验证。

## 提示词工程练习

`prompt-engineering/` 包含消息列表、工具调用循环和提示词对照三个独立 Python 示例，详见 [运行说明](prompt-engineering/README.md)。

- `demo_messages.py`：展示 system、developer、user、assistant 消息与最终回复
- `demo_tools.py`：终端交互输入问题，展示工具定义、参数校验、tool 消息回填与循环终止，支持追问和清空历史
- `compare_prompts.py`：固定输入和验收规则，对照两种提示词结构
- `prompts/v1.txt`、`prompts/v2.txt`：随 Git 保存的提示词版本
- 配置统一读取仓库根目录 `.env`，该文件已被 `.gitignore` 排除；`.env.example` 仅提供空密钥模板
- 独立虚拟环境在 `prompt-engineering/.venv/`，不会影响地点清单与 MCP 的依赖

## 执行反馈与修复练习

`loop-engineering/` 提供 CSV 转义缺陷起点、修复参考及 6 项独立验收，用同一组测试对照失败与修复结果，不改变页面代码，命令与 Codex 任务输入见 [练习说明](loop-engineering/README.md)。

## Harness 局部修复练习

`harness-engineering/` 提供独立的 CSV 双引号转义缺陷起点，复用 `loop-engineering/csv.test.mjs` 的 6 项验收，保留原练习已完成的修改，详见 [练习说明](harness-engineering/README.md)。

- `starter.mjs`：待修复的 `toCsv(records)`，初始预期 5 项通过、1 项失败
- 固定检查：`CSV_MODULE=../harness-engineering/starter.mjs node --test --test-reporter=spec loop-engineering/csv.test.mjs`
- 仅修改该练习模块，验收规则与页面代码保持原用途，修复后运行已有项目回归
