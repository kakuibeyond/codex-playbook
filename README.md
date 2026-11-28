# Codex 课程练习仓库

本仓库承载第 3—6 课 Codex 工具实践及后续工程方法的独立练习，所有练习从本目录启动 Codex。

Hue Vault 完整业务项目在相邻的 `../hue-vault/` 仓库维护。

## 当前内容

- `README.md`：练习入口、目录约定与准备状态
- `AGENTS.md`：练习仓库的协作与验证规则
- `.gitignore`：本地密钥、运行产物和依赖的忽略规则

第 3 课资源已准备：

- `docs/lesson-03/connection-check.md`：从仓库根目录交给 Codex 执行的固定只读检查任务
- `docs/lesson-03/environment-record.template.md`：记录配置 A、B 与恢复 A 的脱敏检查结果
- `examples/lesson-03/provider.config.example.toml`：自定义服务商字段模板，需替换占位值并放入个人配置层

第 3 课模板不包含有效凭据，不能直接连接服务。

第 4 课资源已准备，入口见 [地点清单练习](docs/lesson-04/README.md)：

- `exercises/place-list/`：唯一页面，`main` 为名称搜索基线，城市筛选在功能分支完成
- `tests/lesson-04/`：当前分支功能对应的自动化检查
- `docs/lesson-04/`：任务输入、启动说明、计划与验收记录、交接模板
- `codex/lesson-04-city-filter`：备课完成分支，课堂重演从 `main` 新建练习分支

在仓库根目录启动 `python3 -m http.server 8764 --bind 127.0.0.1 --directory exercises/place-list`，打开 <http://127.0.0.1:8764/>。

运行 `node --test --test-reporter=spec tests/lesson-04/*.test.mjs` 检查当前分支；本功能分支的 10 项逻辑测试、8 项页面状态检查已通过，详见 [检查结果](docs/lesson-04/verification.md)。

## 后续目录约定

以下包含已创建与后续计划位置，具体实现以本页“当前内容”为准。

| 目录 | 用途 |
|---|---|
| `exercises/` | 基础任务与后续工程方法练习 |
| `.agents/skills/` | 随仓库共享的项目级 Skills |
| `examples/user-skills/` | 个人级 Skill 演示源文件与安装说明 |
| `.codex/` | 无密钥的项目配置与项目 Hook 资源 |
| `mcp/` | 本地开发的 MCP 服务 |
| `scripts/` | 检查与非交互执行脚本 |
| `tests/` | 自动检查与固定样例 |
| `docs/` | 练习要求、接入说明、检查清单和脱敏记录 |
| `artifacts/` | 本机执行事件、临时报告等运行产物，默认不提交 |

## 使用与准备状态

- 在 Codex 中直接打开本仓库，核对工作目录后开始练习
- 工具安装与模型接入对应第 3 课，基础操作对应第 4 课，Skills 和 MCP 对应第 5 课，项目协作对应第 6 课
- 外部高德 MCP 使用单独准备的 Key，配置通过环境变量或本机私有配置注入，示例与记录完成脱敏
- GitHub 插件练习需要另行准备练习远端仓库与授权，当前未设置远端
- Worktree 演示前先准备并提交可运行的练习基线，再从该基线创建工作树
- 第 4 课已具备启动与检查入口，MCP 服务、Skills、Hooks 和 GitHub 远端在后续课次准备
