# CSV 导出需求质量 Checklist: 地点清单

**Purpose**: 检查导出范围、数据格式、空结果和失败恢复的定义质量，不验证实现。
**Created**: 2026-12-12
**Feature**: [spec.md](../spec.md)
**Note**: 由 speckit-checklist 生成，深度为标准，供作者与审阅者在任务拆分及实施前使用。
**Review Ownership**: 审阅者持有勾选权；生成阶段所有项目保持未勾选。
**Marker Semantics**: `[x]` 仅表示需求质量经审阅满足，不代表实现或测试通过。

## Requirement Completeness（导出范围）

- [ ] CHK001 导出范围是否明确为每次点击时的全部匹配结果，而非可见卡片或其他时间点的数据？ [Completeness, Spec §FR-002, §SC-001]
- [ ] CHK002 列表排序、固定快照和生成期间筛选继续可用的要求是否同时定义？ [Completeness, Spec §FR-002–003, §Clarifications]
- [ ] CHK003 导出的三列、列顺序、表头及排除字段是否明确且不存在额外字段歧义？ [Clarity, Spec §FR-004]
- [ ] CHK004 不新增分页、账号、后端、类别筛选及保持原有功能的边界是否明确？ [Completeness, Spec §FR-010–011]

## Requirement Clarity（数据格式）

- [ ] CHK005 编码、BOM、记录分隔符、建议文件名与重名处理责任是否定义清楚？ [Clarity, Spec §FR-012, §Assumptions]
- [ ] CHK006 逗号、双引号、CR/LF 的引用与还原要求是否明确，且区分记录分隔符和字段内部换行？ [Clarity, Spec §FR-005, Plan §Field Conversion and Download]
- [ ] CHK007 中文与字段原文保留要求是否排除不必要的去空白、大小写转换或内容替换？ [Clarity, Spec §FR-005, Contracts §文件]
- [ ] CHK008 空字符串、缺失字段、null 与非字符串的处理要求是否从设计决定追溯到规格及验收条件？ [Completeness, Gap, Spec §FR-005, Plan §Field Conversion and Download]
- [ ] CHK009 文件结尾 CRLF 与 BOM 不属于表头文本的约定，是否与文件内容验收口径一致？ [Consistency, Spec §FR-012, §Assumptions, Contracts §文件]

## Scenario Coverage（空结果与恢复）

- [ ] CHK010 零结果时禁用且不生成文件（包括仅表头文件）的规则是否明确？ [Coverage, Spec §FR-006, §User Story 2 场景 1]
- [ ] CHK011 零结果恢复非空后的可用条件是否同时考虑生成中状态？ [Coverage, Spec §FR-006–007, §User Story 2 场景 2]
- [ ] CHK012 生成期间结果变空时，当前文件内容与结束后的按钮状态是否分别定义？ [Coverage, Spec §FR-003, §FR-008, §User Story 3 场景 3]
- [ ] CHK013 失败时结果为空与恢复非空后重试的要求是否连贯，无永久禁用或强制刷新歧义？ [Coverage, Spec §User Story 3 场景 3, §FR-009]

## Requirement Consistency（失败与重复触发）

- [ ] CHK014 “生成中”的起止边界、重复触发忽略与不排队要求是否明确？ [Clarity, Spec §FR-007–008, §SC-003]
- [ ] CHK015 可检测失败的范围是否与用户取消保存、下载发起后系统错误等不可可靠检测情形明确区分？ [Clarity, Spec §FR-008–009, §Edge Cases]
- [ ] CHK016 失败提示、释放生成状态、保留当前筛选和列表及使用新快照重试的要求是否一致？ [Consistency, Spec §FR-003, §FR-009, §User Story 3]
- [ ] CHK017 “原筛选不受影响”是否明确指不撤销用户在生成期间做出的筛选变更，而非恢复点击时的筛选？ [Clarity, Ambiguity, Spec §SC-004, §FR-003, §User Story 3 场景 2]
- [ ] CHK018 错误提示在仅改变筛选、清除条件和开始下一次导出时的保留或清除规则是否均有规格依据？ [Completeness, Gap, Spec §FR-009, Plan §Error Handling and Page State]
- [ ] CHK019 连续失败的恢复要求是否覆盖每次释放状态且不累积任务，并明确需要用户主动重试？ [Coverage, Spec §Edge Cases, §FR-009, Plan §Error Handling and Page State]

## Acceptance Criteria Quality（验收可判定性）

- [ ] CHK020 记录数、字段内容和排序的一致性标准是否可客观判定，且表头不计入数据条数？ [Measurability, Spec §SC-001, §Edge Cases]
- [ ] CHK021 特殊字符的验收是否以还原后的字段与记录为准，避免把字段内换行误当新记录？ [Measurability, Spec §SC-005, §User Story 1 场景 4]
- [ ] CHK022 导出完成的验收是否只要求发起下载而不声称已保存，同时区分逻辑验证与真实页面交付证据？ [Consistency, Spec §FR-008, §SC-006]
- [ ] CHK023 空结果、忙碌与失败提示是否都有键盘和窄屏可操作性的需求依据？ [Coverage, Spec §FR-001, §SC-006]

## Dependencies & Assumptions（确认状态）

- [ ] CHK024 已确认的 UTF-8 带 BOM 和快照/重试规则，是否与文件名默认建议清楚区分？ [Assumption, Spec §Clarifications, §Assumptions, Plan §Summary]
- [ ] CHK025 接收方表格软件及版本的兼容承诺是否有明确边界，未验证环境是否避免被表述为已支持？ [Clarity, Assumption, Spec §Assumptions, Plan §Technical Context]

## Notes

- 本次静态审阅发现：范围、固定三列、空结果不出文件、防重复及新快照重试已有明确要求；不等同于功能验收通过。
- 数据格式：UTF-8 带 BOM 是已有默认值，尚未单独确认；文件名同样保留默认建议，当前不构成规则缺失。
- 建议补齐规格追溯：非法字段报错及空字符串合法已在计划/契约明确，但规格尚无直接规则和异常验收场景。
- 建议细化提示生命周期：下一次导出清除错误已写入 FR-009；仅筛选/清除时保留提示目前主要在计划说明，应同步到规格避免不同理解。
- 建议措辞收敛：SC-004 的“原筛选”改为“当前筛选，含生成期间用户的变更”，与 FR-003 保持同一口径。
- 本次只生成清单和审阅备注，不代替用户作新的行为选择，不修改规格或实现。
- 所有未勾选条目均待审阅者判定，不表示全部存在缺陷。speckit-implement 读取清单状态作为门槛，不得自行修改标记；requirements.md 是独立维护的内置质量清单。

### 用户确认后的更新

此前审阅备注为历史发现。用户已接受三项推荐：编码 UTF-8 带 BOM；空字符串合法，异常字段整次失败无部分下载；筛选和清除保留错误提示至下一次有效导出开始。已同步 FR-009/013、故事 3 和 SC-004/007，消除上述规则缺口及措辞歧义。原勾选状态保留，不将三项选择视为全部清单签核。
