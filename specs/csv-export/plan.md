# Implementation Plan: 地点清单 CSV 导出

**Branch**: `codex/spec` | **Date**: 2026-12-12 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/csv-export/spec.md`

## Summary

沿用 HTML/CSS/JavaScript 与本地样例。点击时调用既有筛选函数，将全部匹配结果投影复制为固定三列快照，生成 CSV 后通过浏览器下载。生成期间禁止再次导出，但筛选与清除仍可用；失败显示提示，恢复后按新点击结果重试。

本阶段仅完成研究、设计与验证计划，不实现功能或创建 tasks.md。用户已确认 UTF-8 带 BOM、空字符串合法且异常字段整次失败、筛选与清除保留错误提示至下次有效导出开始。对应规则和验收已写入规格。

## Technical Context

**Language/Version**: 现有 HTML5、CSS、浏览器原生 JavaScript ES modules；自动化测试使用 Node.js 22+。

**Primary Dependencies**: 无新增包；复用浏览器 Blob、URL、下载链接以及 Node 内置 node:test/assert。现有 MCP 依赖边界不变。

**Storage**: 仅本地样例、每次导出的内存快照与用户下载文件；无数据库或持久导出历史。

**Testing**: Node 内置测试覆盖纯转换、状态与下载适配器资源管理；真实浏览器另验收输入、选择、键盘、下载内容及窄屏。故障流程使用隔离测试页与可控依赖，不给正式页面添加调试开关。

**Target Platform**: 现有现代桌面浏览器；以本机 Chrome 为首轮验收环境，390px 视口检查窄屏。跨浏览器和真实移动设备只在实际执行后声称通过。

**Project Type**: 本地静态网页；现有 Python 静态服务仍仅用于开发和验收，不新增服务端功能。

**Performance Goals**: 六条样例一次点击可发起下载，不人为添加加载延迟；同一生成周期十次重复触发最多发起一次下载。无新增大量数据或吞吐量承诺。

**Constraints**: 不新增分页、账号、后端、外部数据、类别筛选或 npm 依赖；固定三列、顺序和快照；不改变 MCP 接口。

**Scale/Scope**: 当前六条地点；特殊字符用独立测试样例验证，不修改产品样例。全部匹配结果而非屏幕可见卡片。

## Constitution Check

*Phase 0 前检查及 Phase 1 设计后复查均通过；无豁免。*

| 原则 | 计划落实 | 研究前 / 设计后 |
| --- | --- | --- |
| 复用数据与规则 | `places.mjs`、`filterPlaces` 共享，不复制筛选算法，不修改数据 | 通过 / 通过 |
| 轻量与依赖有据 | 全部使用内置能力，新增包数为 0 | 通过 / 通过 |
| 逻辑与页面分别验证 | 下方测试矩阵及 quickstart 分别记录，真实下载检查落盘文件 | 通过 / 通过 |
| 行为、文档、测试同步 | 实施时更新 README、页面检查资料；任务决策与结果保存在 docs/tasks/csv-export | 通过 / 通过 |
| 仓库协作约定 | 保持 codex/spec 分支，保留已有暂存的澄清变更；先保存计划再实现 | 通过 / 通过 |

技术未知已在 research.md 解决；编码已确认，文件名沿用规格默认建议，无技术阻塞。

## Project Structure

### Documentation (this feature)

```text
specs/csv-export/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/export.md
└── checklists/requirements.md
docs/tasks/csv-export/
├── specification.md
└── plan.md
```

`tasks.md` 由后续 speckit-tasks 生成；实施后的验证与交接另存于 docs/tasks/csv-export。

### Source Code (repository root)

以下是拟实施文件，不表示本阶段已创建：

```text
src/
├── places.mjs             # 复用，不改样例
├── filter.mjs             # 复用，不改规则或签名
├── csv.mjs                # 新增：三列校验/复制与纯 CSV 转换
├── export-controller.mjs  # 新增：忙碌、快照与可重试流程
├── download.mjs           # 新增：浏览器下载与资源清理
├── view.mjs               # 接线：共享结果读取、按钮与状态渲染
├── index.html             # 增加 type=button 的导出控件及状态提示
├── styles.css             # 禁用/提示样式及窄屏适配
└── app.mjs                # 保持原入口，必要时仅作依赖接线
tests/
├── csv.test.mjs
├── export-controller.test.mjs
├── download.test.mjs
├── csv-export-browser.html # 隔离验收页，共用生产模块
└── browser-check.js        # 保留原检查，补充新增状态检查
```

**Structure Decision**: 保留平铺模块结构。转换、流程和浏览器副作用三部分分开，能用 Node 内置测试验证，无需 DOM 框架或完整模拟浏览器。

## Implementation Sequence

1. 先编写固定预期的转换测试，再实现三字段校验、投影复制、转义和编码文本生成。
2. 编写状态测试，再实现小型控制器；对结果读取、生成、下载与状态通知采用函数依赖，支持可控延迟/失败的测试替身。
3. 实现下载适配器，覆盖 Blob、临时链接、Object URL 创建与释放及各失败阶段。
4. 接入现有视图：提取唯一的当前结果读取函数供 render 和导出共同使用；增加按钮和独立提示区域，筛选函数签名及本地 MCP 不变。
5. 正常导出阶段即建立隔离页面的合法特殊字符样例，完成真实下载及独立文件解析；后续在同一页面增加挂起和故障场景。处理发现后运行全量逻辑测试，同步 README 和项目检查资料，写验证与交接记录。

## Field Conversion and Download

- 仅复制 name、city、category，每条保存为新的对象；不保存卡片 DOM 或原地点对象引用。
- 三字段必须是字符串；空字符串合法，缺失、null 或其他类型抛出可捕获异常，避免写入 undefined 或对象字符串。这是针对既有字符串数据模型的防御性校验，不扩展产品输入能力。
- 不 trim、不替换大小写、不修改字段内部 CR/LF；以双引号引用含逗号、双引号、CR 或 LF 的字段，内部双引号加倍。
- 固定表头、记录间 CRLF、最后一条后也写 CRLF；开头仅一个 BOM。生成器返回文本，下载适配器构建 `text/csv;charset=utf-8` Blob，建议文件名 `places.csv`。
- 使用 Object URL 和临时下载链接发起下载；链接始终移除，URL 在后续任务释放，异常时释放已创建资源。清理不能覆盖原始错误或让 busy 永远不释放。
- 成功仅代表已发起浏览器下载，不能观测最终保存或用户取消。正常路径不加入人为等待，避免影响用户激活；异步生成是可测试接口能力，不要求生产路径延迟。

## Error Handling and Page State

点击处理首先检查 busy；忙碌时直接忽略，不清除错误、不排队。随后在异常边界内同步读取当前结果；结果为空时直接返回，不接受请求、不置 busy、不清除旧错误，也不调用生成或下载。只有读取成功且非空时，才同步置 busy、清除旧错误并复制快照，之后进入生成与下载；这些步骤之间不得先等待异步操作。结果读取、快照校验、生成和下载的可检测异常统一显示失败提示；已接受的请求必须在 finally 中释放 busy，读取失败也必须保持非忙碌且可恢复。结束后依据当前页面结果更新可用性。

每次筛选渲染与流程状态更新都统一计算 `disabled = busy || currentResults.length === 0`。按钮文案为“导出 CSV”或“生成中…”。只禁用导出按钮，名称、城市和清除保持可用；空结果保留已有数量与空提示。

错误区域使用独立可读提示“导出失败，请重试”，不显示堆栈。错误持续到下次被接受的导出尝试；筛选不会自动重试。状态区域使用适当的 live region；不得覆盖现有地点数量通知。finally 根据当前页面结果刷新按钮，不能使用旧快照数量无条件启用。

## Validation Plan

| 层次 / 文件 | 重点用例 | 对应要求 |
| --- | --- | --- |
| csv.test.mjs | 三列顺序、中文、逗号、双引号、CR/LF、空字符串、非法值、BOM 字节、CRLF、输入不变、复制后源对象变化不影响快照 | FR-002–005、012 |
| export-controller.test.mjs | 默认/筛选结果、零结果无下载、延迟期间十次触发仅一次、筛选变更不改变已取快照、成功/失败后按最新空结果禁用、读取/转换/下载失败与新结果重试 | FR-003、006–010 |
| download.test.mjs | MIME 与文件名、链接移除、URL 延迟释放；Blob/URL/点击异常无资源遗留，清理不掩盖原始失败 | FR-008、009、012 |
| 原 tests/*.test.mjs | 既有筛选、服务生命周期和 Hook 基线继续通过 | FR-010、011 |
| 正式页面真实操作 | 默认六条、南京公园一条、苏州公园零条、清除、键盘、390px、真实文件内容 | FR-001–006、010、012 |
| 隔离验收页 | 可控生成挂起、筛选变化、连续触发、一次失败后重试、结束时结果变空；共享生产控制器和视图 | FR-003、007–009 |

文件预期必须独立于转换实现，不用被测函数生成预期。下载文件用独立 CSV 读取器解析（例如 Python 标准库 csv），不用按换行计数。隔离页不能代替正式页面真实下载检查。

## Complexity Tracking

无章程违反或额外复杂性豁免。三个职责模块用来隔离可测试规则和浏览器副作用，不引入框架、通用任务队列或持久导出服务。

## 已确认规则的验收补充

任一匹配记录的必需字段缺失、null 或非文本时，整次导出失败且下载次数为零，不跳过记录；空字符串合法并保留三列。全部记录校验通过才发起下载。失败后修改或清除筛选，提示仍保留；下一次非空且非忙碌的导出开始时清除旧提示，再次失败则显示新的提示。编码按已确认的 UTF-8 带 BOM 验收。
