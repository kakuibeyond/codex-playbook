# Codex 练习协作约定

- 本目录是独立练习仓库，所有 Codex 工具和后续独立练习以本目录为工作起点
- 开始任务前阅读 `README.md` 及当前练习说明，确认允许修改的文件和验收条件
- 项目级 Skills 放在 `.agents/skills/`，本地 MCP 服务放在 `mcp/`，配置和脚本随本仓库维护
- 个人级 Skill 的源文件与安装说明留在 `examples/user-skills/`，安装时核对个人级与项目级作用范围
- 不在练习中修改相邻的 Hue Vault 业务项目，不在子目录创建嵌套 Git 仓库
- 不提交 API Key、访问令牌、认证文件或包含凭据的服务 URL
- 修改代码后运行与变更相关的检查，以实际结果说明完成状态，无法运行时记录原因
- 新增模块、Skill、服务或脚本后同步更新 `README.md` 的用途、运行方式和准备状态
- 并行写入任务明确文件范围，使用 Worktree 时确认基线、依赖和最终集成结果

## 第 4 课地点清单

- 先阅读 `docs/lesson-04/README.md` 与 `task.md`，唯一页面位于 `exercises/place-list/`
- `main` 是可重演基线，开发任务在独立分支完成，切换前保存已有工作
- 先记录实现与自动化测试计划，再执行变更、逻辑检查与页面验证
- 本机启动：`python3 -m http.server 8764 --bind 127.0.0.1 --directory exercises/place-list`
- 自动检查：`node --test --test-reporter=spec tests/lesson-04/*.test.mjs`
- 页面验收对应当前分支，核对组合、空状态、保留搜索词和清除恢复
- 以文档和可操作页面报告成果，保存实际检查、未验证项与用户反馈
