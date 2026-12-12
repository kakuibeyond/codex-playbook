# 提示词工程练习

三个独立 Python 示例，不改变地点清单页面；统一读取上一级 `test-codex/.env`。

## 安装与配置

工作目录为 `code/test-codex/`，使用 Python 3.12 和 uv：

```bash
uv venv --python 3.12 prompt-engineering/.venv
uv pip install --python prompt-engineering/.venv/bin/python -r prompt-engineering/requirements.txt
```

本机已有环境时直接执行安装依赖命令，无需重新创建虚拟环境。

仓库根目录 `.env` 配置 `OPENAI_BASE_URL`、`OPENAI_MODEL`、`OPENAI_API_KEY`，参考 `.env.example`；实际凭据只存放在 `.env`，已被 Git 忽略。脚本按自身路径定位 `.env`，不依赖启动时的当前目录，`.env` 是这些示例的配置来源。

## 运行

```bash
prompt-engineering/.venv/bin/python prompt-engineering/demo_messages.py
prompt-engineering/.venv/bin/python prompt-engineering/demo_tools.py
prompt-engineering/.venv/bin/python prompt-engineering/compare_prompts.py
```

- `demo_messages.py`：打印消息列表、结束原因和最终回复；assistant 历史条目由示例显式提供
- `demo_tools.py`：默认进入终端交互，输入问题后显示每轮消息角色、工具调用、执行结果和最终回复；每个问题最多请求 4 轮
- `compare_prompts.py`：v1 与 v2 的业务规则一致，差别为连续文字与分段标签；按 4 个固定样例检查 JSON 输出和顺序，报告通过数、耗时和服务返回的 token 用量
- `compare_prompts.py --repeats N`：重复对照，N 为 1–10；不同重复轮次交替版本顺序，默认 1 轮，共 8 次模型请求
- `demo_tools.py --task TEXT`：保留单次运行方式，执行完成后退出

交互模式下可先输入 `A=2、B=null、C=0，按分数降序，只返回 ID 列表`，再输入 `把刚才的 A 改成 -1，重新排序，只返回 ID 列表`，观察第二个问题携带上一轮成功对话的消息列表。

- `/reset` 清空历史，只保留系统指令
- `/exit` 或 Ctrl+D 退出，Ctrl+C 中断并退出
- 空行不会请求模型；请求失败时保留此前成功对话，不保存失败请求与不完整工具消息
- 历史保存在当前进程内，重新启动后清空；长对话可以使用 `/reset`

Chat Completions 调用使用官方 SDK 的 `client.chat.completions.create`，兼容服务需要支持消息角色与工具调用；这组脚本演示通用消息机制，不代表 Codex 客户端内部只使用此接口。

## 文件与检查

| 文件 | 职责 |
|---|---|
| `common.py` | 读取 .env、初始化 SDK、限制超时并输出脱敏错误 |
| `demo_messages.py` | 最小消息列表请求 |
| `demo_tools.py` | 工具 schema、运行时参数校验与执行循环 |
| `compare_prompts.py` | 固定样例、独立期望和两组提示词比较 |
| `prompts/` | 可编辑并随 Git 维护的提示词 |
| `tests/test_demos.py` | 工具边界、消息配对、循环上限、评分规则的离线检查 |

```bash
prompt-engineering/.venv/bin/python -m pytest -q -c prompt-engineering/pytest.ini prompt-engineering/tests
```

离线测试用模拟 HTTP 响应检查 SDK 消息协议，不要求密钥，也不能证明远端模型可用。实际调用失败时检查网络、认证、模型名与服务兼容性，示例不会将网络错误记成有效模型回答。

## 实现与验收范围

先检查工具参数和调用—结果配对，再运行消息与工具循环的联网示例，最后在同一模型上比较本地提示词。工具只执行固定排序函数，不执行模型生成的任意代码，不修改输入或项目文件。Langfuse 仅在课件介绍版本管理方法，本目录不依赖 Langfuse 服务。
