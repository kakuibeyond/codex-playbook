# Tasks: 地点清单 CSV 导出

**Input**: `specs/csv-export/` 中已确认的规格与设计。
**Prerequisites**: [plan.md](plan.md)、[spec.md](spec.md)、[research.md](research.md)、[data-model.md](data-model.md)、[contracts/export.md](contracts/export.md)、[quickstart.md](quickstart.md)。
**Tests**: 用户明确要求逻辑测试、页面操作及文件内容验收，三类证据必须分别记录。实施与验收状态见下方勾选；实际证据见 docs/tasks/csv-export/verification.md。
**Organization**: 按用户故事组织；各故事有独立验收标准，共享文件的实施按依赖顺序进行。

## Format: `[ID] [P?] [Story] Description`

[P] 表示在所列前置任务完成后可与同组不同文件任务并行，不要求启动额外代理。US1/US2/US3 对应规格中的三个故事。任务 ID 全局连续；完成后才能勾选。新增业务测试先写并记录有意义的失败，再实现到通过。

## Path Conventions

源码位于 `src/`，测试位于 `tests/`，运行与下载产物放入忽略的 `artifacts/`，验证和交接记录在 `docs/tasks/csv-export/`。保持当前任务分支与其他已有修改，不新增服务端、包依赖或类别筛选。

## Phase 1: Setup (Shared Infrastructure)

- [X] T001 核对 README.md、AGENTS.md、specs/csv-export/spec.md 和现有未提交修改，将工作目录、分支、基线及已确认三项规则记录到 docs/tasks/csv-export/verification.md；不覆盖已有资料。
- [X] T002 通过 scripts/dev.sh 的 status/start 核对当前目录服务和固定 PORT，执行 `node --test --test-reporter=spec tests/*.test.mjs` 保存基线结果到 docs/tasks/csv-export/verification.md；页面入口默认为 http://127.0.0.1:8764/。

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: 固定共享测试边界与验收证据结构，不另建项目或安装依赖。

- [X] T003 在 docs/tasks/csv-export/verification.md 分设逻辑测试、正式页面、故障页面、文件内容、未验证事项五个结果区，附 FR-001–013 与 SC-001–007 到下方任务的映射；未执行项标为待验证。
- [X] T004 在 docs/tasks/csv-export/implementation.md 固定 src/csv.mjs、src/export-controller.mjs、src/download.mjs 的函数边界及 src/view.mjs 可选依赖接线方式，复用 src/filter.mjs 与 src/places.mjs；明确零结果请求不接受且不清除旧错误，遵循 plan.md 已统一的先拒绝忙碌/空结果、后接受请求并清错的顺序，依据 spec.md FR-006/009 与 data-model.md ExportState 状态表。

**Checkpoint**: T001–T004 完成后进入故事实施；现有依赖约束不变。

## Phase 3: User Story 1 - 导出当前匹配地点供他人整理 (Priority: P1) — MVP

**Goal**: 从当前筛选生成三列 CSV 并真实下载，内容保持点击快照。
**Independent Test**: 默认六条与南京公园一条分别真实下载；读取落盘文件，核对顺序、字段、中文编码及特殊字符。

### Tests for User Story 1

- [X] T005 [P] [US1] 在 tests/csv.test.mjs 编写固定预期测试：三列与表头、原排序、中文、逗号、双引号、CR/LF、空字符串、BOM 字节、记录及末尾 CRLF、输入不变及快照不共享对象；补齐缺失/null/非文本的校验失败断言并先观察失败。
- [X] T006 [P] [US1] 在 tests/download.test.mjs 编写正常下载契约测试：建议文件名、MIME、临时链接移除、Object URL 后续任务释放；使用最小替身而非新增 DOM 库，先观察失败。

### Implementation for User Story 1

- [X] T007 [P] [US1] 在 src/csv.mjs 实现三列快照复制及纯 CSV 转换，使 T005 通过；字段约束分别引用 [data-model.md §ExportSnapshot](data-model.md#exportsnapshot) 的 ExportSnapshot.name、ExportSnapshot.city、ExportSnapshot.category，文件内容引用 [contracts/export.md §文件](contracts/export.md#文件)，全部记录合法后才能返回完整导出内容。
- [X] T008 [P] [US1] 在 src/download.mjs 实现原生浏览器下载和资源释放，使 T006 通过；依据 [data-model.md §CsvDocument](data-model.md#csvdocument) 的 CsvDocument.filename、CsvDocument.mime、CsvDocument 内容契约，复用 Blob/Object URL/临时链接，不声称磁盘保存成功。
- [X] T009 [US1] 在 tests/export-controller.test.mjs 编写并运行失败测试：结果读取只用于点击快照、生成期间更改来源不改变本次文件、再次请求读取新结果、下载仅接收完整转换结果；依赖 T007、T008。
- [X] T010 [US1] 在 src/export-controller.mjs 实现结果读取→复制→生成→下载的流程及可注入依赖，使 T009 通过；快照生命周期引用 [data-model.md §ExportState](data-model.md#exportstate) 的 ExportState.snapshot，原数据引用 [data-model.md §Place（既有）](data-model.md#place既有) 的 Place.name、Place.city、Place.category，禁止改动源数据或复制筛选算法。
- [X] T011 [US1] 在 src/view.mjs 共享当前筛选结果读取并接入导出控制器，在 src/index.html 添加 type=button 的导出入口与独立状态区；在 tests/csv-export-browser.html 创建复用同一生产模块的隔离页，提供中文、逗号、双引号、CR/LF、空字符串等合法特殊字符样例；依据 specs/csv-export/quickstart.md 在同源独立页面装配，不改产品数据或服务路由；当前结果引用 [data-model.md §ExportState](data-model.md#exportstate) 的 ExportState.currentResults；保留 src/app.mjs 原入口及原有控件行为，仅在必要时接线。

### Page and File Acceptance for User Story 1

- [X] T012 [US1] 按 specs/csv-export/quickstart.md 在正式页面真实输入、选择、点击完成默认六条和南京公园一条下载，再在 T011 隔离页真实操作并下载合法特殊字符及空字符串样例，将页面操作与下载事件结果记录到 docs/tasks/csv-export/verification.md，下载文件保存在 artifacts/csv-export/。
- [X] T013 [US1] 用 Python 标准库 csv 及 utf-8-sig 独立读取 T012 的落盘文件，核对默认、筛选、特殊字符及空字符串文件的 BOM 原始字节、表头、三列原值、顺序、记录数和记录分隔符，独立解析后须完整还原字段内逗号、双引号及 CR/LF；在 docs/tasks/csv-export/verification.md 单列文件验收证据，不以下载函数调用或物理行数代替文件解析。

**Checkpoint**: T005–T013 构成可演示的正常导出 MVP；尚不能作为完整功能交付，US2/US3 仍是明确要求。

## Phase 4: User Story 2 - 避免空文件和重复导出 (Priority: P2)

**Goal**: 空结果禁止导出，生成中拒绝重复，筛选仍可用。
**Independent Test**: 零结果无下载；挂起一次生成后连续十次触发不排队，释放后仅一份原快照文件，按钮按最新结果恢复。

### Tests for User Story 2

- [X] T014 [P] [US2] 在 tests/export-controller.test.mjs 增加零结果、同步防重入、生成挂起期间十次触发、筛选后保持旧快照、结束时结果为空/非空的状态测试，先记录失败；前置 T010。
- [X] T015 [P] [US2] 扩展 T011 已创建的 tests/csv-export-browser.html，在合法样例基础上复用生产视图和控制器加入可控挂起/释放；在 specs/csv-export/quickstart.md 记录同源独立页面装配步骤，开发服务仅暴露 src/，不得伪造 /tests/ URL、添加正式页开关或修改服务路由；前置 T011。

### Implementation for User Story 2

- [X] T016 [US2] 在 src/export-controller.mjs 实现零结果不接受、同步忙碌标记、重复请求忽略不排队、结束释放状态，使 T014 通过；约束引用 [data-model.md §ExportState](data-model.md#exportstate) 的 ExportState.busy、ExportState.disabled 和状态转换表；在 src/view.mjs 每次筛选及状态变化后按最新结果更新按钮，不锁定筛选/清除。
- [X] T017 [US2] 在 src/styles.css 增加清晰禁用、生成中、状态提示和窄屏样式，必要时调整 src/index.html 语义与 live region；保持原数量通知、可见焦点和布局，不添加生产延迟。

### Page and File Acceptance for User Story 2

- [X] T018 [US2] 在正式页面真实完成苏州公园零结果、切回全部城市保留关键词、清除恢复、键盘 Enter/空格导出及 390px 操作；在 docs/tasks/csv-export/verification.md 分别记录禁用、无下载、焦点、不刷新和无横向溢出结果。
- [X] T019 [US2] 在 T015 隔离页真实挂起生成、连续十次触发、生成期间修改及清除筛选并释放，验证仅一次下载、不排队、本次文件仍是旧快照、结束时按新结果决定按钮状态；独立解析下载文件并记录到 docs/tasks/csv-export/verification.md，同时覆盖结束时当前结果为零的情况。

**Checkpoint**: 空结果与防重复都有独立逻辑证据和浏览器证据，不能仅凭禁用属性或替身次数完成页面任务。

## Phase 5: User Story 3 - 失败后了解原因并重试 (Priority: P2)

**Goal**: 失败可恢复；非法字段整次失败；错误提示按确认的生命周期保留。
**Independent Test**: 可检测失败后状态释放、当前筛选不变；修改/清除保留提示，新导出清错并取新快照；非法值没有部分文件，合法空字符串可交付。

### Tests for User Story 3

- [X] T020 [P] [US3] 在 tests/export-controller.test.mjs 增加结果读取/复制校验/生成/下载异常、连续失败后重试、当前零结果保持禁用、筛选/清除与零结果请求不清错、下次有效导出清错和新快照测试，先记录失败；前置 T016。
- [X] T021 [P] [US3] 在 tests/download.test.mjs 增加 Blob、URL 创建、链接触发失败及清理异常测试，断言已创建资源释放、原始错误不被覆盖；前置 T008。

### Implementation for User Story 3

- [X] T022 [US3] 在 src/export-controller.mjs 建立包含读取与校验的统一异常边界及 finally 释放；在 src/view.mjs 按 [data-model.md §ExportState](data-model.md#exportstate) 的 ExportState.error 展示提示，修改/清除不清错，仅有效导出开始清旧错，不自动重试；使 T020 通过且 FR-013 非法字段整次失败无部分下载。
- [X] T023 [US3] 在 src/download.mjs 完善所有已创建资源的异常清理和原始错误传播，使 T021 通过；不将不可检测的浏览器保存结果伪装成可捕获异常。
- [X] T024 [US3] 扩展 tests/csv-export-browser.html，加入一次生成失败、下载发起失败及缺失/null/非文本字段样例，保留 US1 已验收的合法特殊字符样例用于失败后恢复验证，通过同一生产模块驱动，不改 src/places.mjs 或另写一套导出流程。

### Page and File Acceptance for User Story 3

- [X] T025 [US3] 在隔离页真实操作失败→修改筛选→清除→再次导出，记录错误保留与清除、新快照重试、连续失败可恢复；覆盖生成期间结果变零后失败及恢复非空再试，将结果写入 docs/tasks/csv-export/verification.md。
- [X] T026 [US3] 对隔离页的缺失/null/非文本样例确认整次失败且零下载，在失败后切换为已在 T013 验收的合法样例重试，真实下载并用独立 CSV 读取器确认恢复后的新快照内容；在 docs/tasks/csv-export/verification.md 单列文件内容结果和无部分下载证据，明确故障注入不证明系统磁盘错误可检测。

**Checkpoint**: 三个故事全部完成；FR-013 与错误提示生命周期有逻辑、操作和交付内容的完整证据。

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T027 [P] 按最终实际行为更新 README.md 的导出说明、范围、编码与错误提示规则，并更新 .agents/skills/check-place-list/SKILL.md 的页面检查步骤，不将未完成验收写为通过。
- [X] T028 [P] 更新 tests/browser-check.js 的新增导出状态检查并保留原八个场景；该脚本仅补充真实操作，不能替代下载与键盘验收。
- [X] T029 执行 `node --test --test-reporter=spec tests/*.test.mjs`，并按 specs/csv-export/quickstart.md 重走原页面关键交互与新增正常下载；核对 src/filter.mjs 公共接口和 MCP 复用保持兼容，将实际测试数、浏览器环境和所有结果写入 docs/tasks/csv-export/verification.md；仅因发现或后续变更补跑相关检查。
- [X] T030 在 docs/tasks/csv-export/handoff.md 汇总变更、FR/SC 对应证据、页面入口、失败及未验证项，核对 Git 中无 artifacts 下载/日志或秘密数据；新增下载/故障/文件验收任何未完成项不得标为功能全部完成。

## Dependencies & Execution Order

- Phase 1 → Phase 2 → US1 → US2 → US3 → Phase 6。故事共享控制器和视图，按该顺序实施；每个故事验收有独立判定，不将“可单独验收”误写为无实现依赖。
- T001 → T002 → T003 → T004。
- US1：T005 与 T006 可并行；各自测试失败后 T007 与 T008 可并行；二者完成 → T009 → T010 → T011 → T012 → T013。
- US2：T014 与 T015 可并行；T014 → T016 → T017 → T018；T015、T016、T017 完成后做 T019，与 T018 顺序记录同一验证文件。
- US3：T020 与 T021 可并行；T020 → T022，T021 → T023；二者完成 → T024 → T025 → T026。
- T027 与 T028 可并行；之后 T029 → T030。
- 页面任务依赖实际浏览器工具与下载权限。工具不可用时记录真实阻塞，不勾选任务，也不未经确认安装依赖。

## Parallel Examples

- US1：同时编写 tests/csv.test.mjs（T005）和 tests/download.test.mjs（T006）；测试边界固定后分别实施 src/csv.mjs 与 src/download.mjs。
- US2：T014 的纯控制器测试与 T015 的隔离页面挂起能力扩展操作不同文件，均在 US1 完成后开展。
- US3：T020 的异常状态测试与 T021 的下载资源测试操作不同文件；避免同时编辑共享的 src/view.mjs 或验证记录。

## Requirements Coverage

| 要求 | 主要实施任务 | 逻辑测试 / 页面与文件验收 |
| --- | --- | --- |
| FR-001 | T011、T017、T022 | T018、T025 |
| FR-002–005 | T007、T010、T011 | T005、T009、T012–013、T019、T026 |
| FR-006–007 | T016、T017 | T014、T018–019 |
| FR-008 | T008、T016、T023 | T006、T014、T021、T012、T019 |
| FR-009 | T022、T023 | T020–021、T025 |
| FR-010–011 | T010–011、T016、T027 | T002、T018、T029 |
| FR-012 | T007–008 | T005–006、T013、T026 |
| FR-013 | T007、T022 | T005、T020、T025–026 |
| SC-001–002 | US1 | T012–013 |
| SC-003 | US2 | T014、T018–019 |
| SC-004、SC-007 | US3 | T020、T025–026 |
| SC-005 | US1 | T005、T012–013；T026 仅补充失败后的恢复验证 |
| SC-006 | 全阶段 | T029–030 及三个故事的独立验收 |

## Implementation Strategy

先完成 US1 的正常导出作为可演示 MVP；随后增量补齐 US2 的空结果与忙碌状态、US3 的完整失败恢复。最终交付必须包含三个故事，不能用 MVP 代替已承诺的错误与并发规则。每个增量先验证新增逻辑，再做真实页面操作，最后读取下载文件。

## Notes

本轮实施任务已完成，未自动提交。需求质量清单的勾选与这里的实施任务完成状态不同，不因用户已确认行为而自动改写其审阅状态。已确认规则无需重新询问。
