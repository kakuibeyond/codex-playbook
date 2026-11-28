# 第 4 课：地点清单练习

从本仓库打开 Codex，按下面说明启动页面，再使用 [任务输入](task.md)。

## 环境与启动

- Node.js 22+：运行自动化检查
- Python 3：本机静态服务器
- 现代浏览器；无 npm 依赖、外部 API 或密钥

在仓库根目录运行：

```bash
python3 -m http.server 8764 --bind 127.0.0.1 --directory exercises/place-list
```

打开 <http://127.0.0.1:8764/>，终端 Ctrl+C 停止服务。

## 分支与重演

- `main` 保存只有名称搜索的基础页面
- 每次练习从 `main` 新建独立分支，在新分支完成任务和提交
- 备课完成分支使用 `codex/lesson-04-city-filter`
- 两个分支使用同一个页面目录与网址，切换后刷新浏览器
- 切换前检查工作区状态，先保存未提交内容，不使用强制切换或清理命令

重新演练时，先确认工作区干净，再切换 `main` 并从它创建名称未使用过的练习分支。

## 检查

```bash
node --test --test-reporter=spec tests/lesson-04/*.test.mjs
```

`main` 包含 4 项名称搜索检查，功能分支应补充城市与组合筛选检查，并操作页面验证结果数、空状态、条件保留和清除恢复。

## 项目资料

- `task.md`：自然语言任务与可观察的完成条件
- `handoff.template.md`：会话延续、交接时的记录模板
- `exercises/place-list/`：当前分支的唯一页面
- `tests/lesson-04/`：与当前分支功能对应的检查
- 实施时新增 `plan.md` 和 `verification.md`，保存任务计划与实际检查结果

第 5 课可将稳定的页面检查步骤整理为 Skill。
