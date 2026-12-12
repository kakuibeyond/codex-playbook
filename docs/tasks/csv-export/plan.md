# CSV 导出实施与自动化测试计划索引

- 日期：2026-12-12；分支：codex/spec；基线：9d59c08。
- 工作目录：`/Users/will/Documents/will-obsidian/2-Projects/lector/AI Coding实战/code/test-codex`。
- 本轮开始已有 specification.md 与 spec.md 的暂存澄清修改，已保留；未切分支、提交或修改业务代码。
- 主计划：[plan.md](../../../specs/csv-export/plan.md)。包含实施顺序、字段转换、状态与异常、自动化测试矩阵。
- 研究：[research.md](../../../specs/csv-export/research.md)；模型：[data-model.md](../../../specs/csv-export/data-model.md)；契约：[export.md](../../../specs/csv-export/contracts/export.md)；浏览器验收：[quickstart.md](../../../specs/csv-export/quickstart.md)。
- 已确认行为：点击快照，生成期间筛选继续可用，失败重试取新点击结果。编码问题未回答，用户转入计划，本轮沿用规格 UTF-8 BOM 默认，未伪记为确认；若改变需同步字节验收。
- 不新增 npm 依赖、服务端、分页、账号或类别筛选。直接复用 filterPlaces 和本地样例。
- 技能的 setup-plan 输出 BRANCH=csv-export 是功能定位信息，实际 git branch 为 codex/spec；文档记录实际 Git 分支。
- Phase 0 前和 Phase 1 后章程检查通过，无豁免。按技能调用一次只读研究代理，已将快照、busy、资源清理与真实下载风险纳入计划。
- 本次现有自动化测试：`node --test --test-reporter=spec tests/*.test.mjs`，16/16 通过。
- 页面入口：http://127.0.0.1:8764/；通过 scripts/dev.sh status 确认当前服务运行，刷新确认默认六条地点和名称/城市控件。
- 未验证：尚未实现 CSV，因此新增转换、下载、故障、键盘与窄屏验收均为未来计划；本轮未重跑完整原页面交互或跨浏览器检查。
- 前后置扩展 Hook：配置文件不存在，无 Hook 待执行。
- 下一阶段：speckit-tasks 拆分任务；本轮未创建 tasks.md。
