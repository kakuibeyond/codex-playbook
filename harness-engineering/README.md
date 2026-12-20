# Harness 局部修复练习

本目录保存独立 CSV 缺陷起点，复用 `../loop-engineering/csv.test.mjs` 的 6 项验收，保留原练习的已有修改，页面继续使用 `src/csv.mjs`。

## 与第 11 课机制的对应

- 按需提供信息：从说明、目标模块与固定测试三个入口开始，出现新证据后再扩展读取范围
- 程序承担确定操作：一次命令运行全部 6 项检查，分析失败后再决定修改
- 控制反馈增长：通过项汇总，失败项保留用例、输入和实际差异

观察实际读取、检查命令和失败反馈；效率比较需要另有用量与耗时记录，测试结果用于验证修复质量。

## 执行链路

```mermaid
flowchart LR
  A[任务与验收规则] --> B[Codex 读取并修改 starter.mjs]
  B --> C[运行固定测试]
  C --> D[读取失败差异或通过结果]
  D -->|失败且可继续| B
  D -->|检查通过| E[通过后运行项目回归并报告范围]
```

## 运行

环境为 Node.js 22+，在 `code/test-codex/` 根目录运行，无需新增依赖。

```bash
CSV_MODULE=../harness-engineering/starter.mjs node --test --test-reporter=spec loop-engineering/csv.test.mjs
```

初始文件有意遗漏内部双引号加倍，预期 5 项通过、1 项失败，退出码为 1；修复后同一命令应为 6 项通过，退出码为 0。

`CSV_MODULE` 的相对路径按测试文件所在的 `loop-engineering/` 解析，只用于选择可信的本地练习模块。

通过后运行项目回归：

```bash
node --test --test-reporter=spec tests/*.test.mjs
```

## 接口与修改范围

- `toCsv(records)`：接收由 name、city、category 文本字段组成的记录数组，返回带 BOM、CRLF 的 CSV 字符串
- 保留字段顺序、记录顺序、空字符串与输入数据；非法字段抛出 TypeError
- 仅修复本目录 `starter.mjs`，不修改验收断言、`loop-engineering/` 或页面 `src/`
- 修复参考已有于 `../loop-engineering/solution.mjs`，自主练习期间不读取
- 模块与项目测试不能代替实际浏览器下载验收

## 任务输入

```text
修复 harness-engineering/starter.mjs 中 CSV 字段内双引号的转义。
先核对当前分支与已有差异，再读取 harness-engineering/README.md、
目标模块和 loop-engineering/csv.test.mjs；需要补充信息时再沿失败位置展开。
只修改目标模块，不读取修复参考，不修改固定断言、原练习或页面代码。
使用说明中的 CSV_MODULE 命令一次运行全部 6 项检查。
通过项保留汇总，失败项保留用例、输入、期望与实际差异，再据此定位修复。
修复后重跑同一检查，通过后运行项目回归。
报告变更范围、检查命令与结果；环境阻塞时说明具体失败位置。
```

重复练习前先检查已有差异并保留成果，再准备独立缺陷起点，避免覆盖仍需使用的修改。
