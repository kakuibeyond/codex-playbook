# CSV 修复循环练习

在独立模块中定位并修复 CSV 字段内双引号转义，页面仍使用 `src/csv.mjs`，本练习不改变页面功能。

## 文件与验收

- `starter.mjs`：有意保留缺陷的起点，字段已有包裹引号，但没有将内部双引号加倍
- `solution.mjs`：修复参考，仅修改内部双引号转义
- `csv.test.mjs`：6 项验收，覆盖普通文本、逗号、双引号、换行、非法字段、顺序和输入保护

计划：先运行起点并定位失败断言，再修复内部转义，最后运行相同检查与项目回归；不得通过修改期望值消除失败。

## 运行

使用 Node.js 22+，在 `code/test-codex/` 执行，不需要额外依赖。

```bash
CSV_MODULE=./starter.mjs node --test --test-reporter=spec loop-engineering/csv.test.mjs
node --test --test-reporter=spec loop-engineering/csv.test.mjs
node --test --test-reporter=spec tests/*.test.mjs
```

第一条选择起点，预置版本应有 1 项断言失败且退出码为 1；第二条默认选择修复参考，应有 6 项通过；第三条运行已有页面模块与脚本测试。

`CSV_MODULE` 的相对路径相对于 `csv.test.mjs`，不是当前终端目录；仅用于指定本地可信练习模块。

## Codex 任务输入

```text
修复 loop-engineering/starter.mjs 的 CSV 转义问题。
先读取 loop-engineering/README.md 和 csv.test.mjs，运行起点检查定位缺陷。
本次只修改 starter.mjs，不读取 solution.mjs，不修改测试、期望值或页面 src/。
保留三列、UTF-8 BOM、CRLF、记录顺序、空字段和非法字段校验。
修改后继续运行相同起点检查，检查失败则根据证据定位并修正。
通过后运行项目原有测试，核对修改范围与验收依据再结束。
若连续两次修正出现相同失败且没有新证据，停止重复修改，说明阻塞与下一步调查。
该次数是本练习约定，不是 Codex 内置的强制运行上限。
报告变更、检查结果和未验证事项，不将模块测试通过表述为浏览器下载已验证。
```

练习会修改起点，重复练习前通过 Git 差异确认是否需要恢复；不要覆盖尚需保留的修改。
