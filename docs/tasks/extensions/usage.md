# 扩展能力使用说明

## 本地 MCP

环境：Node.js 22+、npm，依赖限定在 mcp/，页面无需 npm 依赖。

在仓库根目录执行：

```bash
npm --prefix mcp ci
npm --prefix mcp test
npm --prefix mcp run demo
```

`demo` 使用官方客户端创建 STDIO 子进程、发现工具并调用三个输入，finally 中关闭连接。它不调用模型。

服务入口为 `mcp/server.mjs`，工具为 `query_places`，可选参数 city、keyword 均为字符串。城市精确匹配，关键词去首尾空白并忽略大小写；空条件查全部，未知城市是正常空结果。返回 source、count、places。样例为虚构地点，不是高德数据。

## 接入 Codex

打开 Codex 的 MCP 设置，新增 STDIO 服务，名称使用 place-list。

- command：当前机器 Node 可执行文件的绝对路径
- args：本仓库 mcp/server.mjs 的绝对路径，作为一个参数传入
- 环境：先安装 mcp/ 依赖，不需要地图 Key
- 保存后重启该服务，核对工具列表中的 query_places

`examples/codex-mcp.example.toml` 给出结构示例。路径使用绝对路径，便于切换工作目录；迁移仓库后需要更新。

可将替换后的本地部分合并至个人 `~/.codex/config.toml`，或放入已信任项目的 `.codex/config.toml`。不要用整份示例覆盖已有配置，也不要启用仍带占位符的高德段落。

输入：调用 place-list 的 query_places，查询南京名称含公园的样例，给出工具结果中的数量与名称。

## 高德远程 MCP

1. 在高德开放平台创建应用并取得 MCP 服务所需 Key，按平台当前账号要求开通
2. 在本机 Codex MCP 设置新增 Streamable HTTP 服务
3. 地址使用 `https://mcp.amap.com/mcp?key=<实际Key>`，凭据仅留在本机私有配置
4. 保存并重启服务，检查已发现工具的真实名称、输入结构和描述
5. 查询指定城市的公开地点，核对输入城市与返回的名称、地址、位置字段
6. 结果作为候选资料，不替换 src/places.mjs 中用于回归的固定虚构样例

禁止把真实 Key、完整私有 URL、含凭据截图或连接日志提交到仓库。模板中的占位符不会自动变成环境变量。

未发现工具时先查连接和认证；工具已发现但调用失败时查参数及服务限制；成功返回零条结果按正常空结果处理。

## 项目与个人 Skill

项目 Skill 位于 `.agents/skills/check-place-list/`。在当前仓库打开新会话，明确要求使用 check-place-list 检查页面。默认允许按描述自动匹配，显式调用可用于验证发现与执行。

个人 Skill 演示源文件位于 `examples/user-skills/check-handoff/`。需要跨项目使用时，将整个目录安装至 `~/.agents/skills/check-handoff/`；目标已经存在时先比较，不能直接覆盖。仓库中保留源文件，个人安装属于单独操作。

个人示例侧重通用交接检查；项目 Skill 使用地点清单固定检查场景，二者不要混淆作用范围。

## 插件能力核对

在支持插件的 Codex 桌面端打开插件入口，查看插件包含的 Skills、MCP 和连接要求。安装后按提示启用、授权，并在新会话检查可用能力；CLI 可以使用插件浏览入口，IDE 扩展的支持范围以当前官方文档为准。

GitHub 可用一个只读请求检查：查找 modelcontextprotocol/typescript-sdk 公开仓库，返回仓库名称和地址。读取公开仓库成功不能证明其他私有仓库权限或写权限可用。

## 常见问题

- 启动文件不存在：检查 args 中的绝对路径和当前分支
- 找不到 Node：改用当前机器 Node 的绝对路径
- 模块缺失：在仓库根目录重新执行 npm --prefix mcp ci
- STDIO 协议解析失败：检查服务是否往 stdout 打印了普通日志，诊断使用 stderr
- 工具返回 isError：查看具体字段，按工具定义修正输入，不能写成零条结果
- Skill 没被发现：核对工作目录、目录名与 SKILL.md 的 name、description，必要时开启新会话或重启客户端
- 插件已安装但工具不可见：核对启用状态、连接授权、客户端支持范围与新会话加载情况
