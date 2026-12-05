检查当前地点清单与 docs/tasks/category-filter/task.md 的符合程度，不修改文件，不修复问题，不创建子 Agent。
先阅读 README.md、AGENTS.md、任务说明、src/filter.mjs、src/view.mjs、src/index.html 与已有测试。
运行 node --test --test-reporter=spec tests/filter.test.mjs tests/combination.test.mjs。
这是只读规则检查，不运行需要写运行状态的服务测试，也不启动浏览器。
报告：当前目录与分支；实际测试结果；逐条验收条件的已满足、未满足或未验证状态；下一步。
已有测试通过不代表新增类别筛选完成；没有操作页面的项目标为未验证，不能推测通过。
