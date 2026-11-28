# 扩展能力验证与交接

## 代码范围

- 分支：codex/lesson-5-extensions，起点为干净的 codex/city-filter
- 新增项目检查 Skill、个人 Skill 源文件、本地 MCP、配置示例与使用说明
- src/ 页面、筛选函数与数据文件没有改动
- MCP 使用官方 TypeScript SDK v2.4.0 的 JavaScript ESM 接口，依赖锁定在 mcp/package-lock.json

## 已完成检查

- 基线与完成后原有测试均为 14 项通过
- MCP 测试先因缺少服务而连接失败，加入服务后 6 个子场景及父测试通过
- 协议测试从临时工作目录启动真实 STDIO 子进程，覆盖默认查询、交集、无结果、非法参数、未知工具和错误后继续调用
- npm --prefix mcp run demo 输出南京公园 1 条、苏州公园 0 条，以及 city 数值类型的参数错误
- Codex CLI 实际调用 place-list/query_places，返回 count=1、江边公园
- 两个 Skill 通过 skill-creator 的结构验证
- 在独立 Codex CLI 会话中显式使用 check-place-list：成功读取 Skill 并执行检查；只读沙箱阻止服务锁文件与临时目录操作，浏览器实例冲突，最终正确报告页面未验证，没有把受限检查写成全部通过
- 在当前具备浏览器能力的会话补充验证：8 项 DOM 状态检查通过；真实 Enter 按键不刷新或丢失条件；390px 视口无横向溢出，组合筛选可操作
- 高德 Streamable HTTP 完成工具发现与 maps_text_search 调用，输入南京、玄武湖公园、citylimit=true，返回玄武湖景区等候选地点
- 高德已写入本机 Codex 私有配置；补测 Codex CLI 调用时返回 user cancelled MCP tool call，未取得该调用结果，因此 CLI 内高德查询尚未确认通过，前述成功结果来自 SDK 客户端
- GitHub 插件实际查询公开的 modelcontextprotocol/typescript-sdk 仓库成功
- npm 官方 registry audit 报告 0 个已知漏洞
- 独立代码审查通过，无安全或逻辑阻断项；锁文件已按建议改用官方 npm registry，并重新安装及通过 MCP 测试

## 运行环境说明

- 本次终端 Node.js 为 26.6.0，项目约定 Node.js 22+
- 本机 Codex CLI 0.134.0 无法直接读取个人模型目录中的 max 枚举；CLI 验证使用临时兼容目录副本，结束后自动删除，个人模型配置未改动
- 高德凭据仅保存在本机私有 Codex 配置，仓库不保存 Key 或私有连接 URL
- 插件查询使用已安装连接，未重复安装；个人 Skill 提供源文件与安装步骤，未自动安装到个人目录

## 继续使用

- 先阅读 README 与 usage.md，按锁文件安装 mcp/ 依赖
- MCP 配置参考 examples/codex-mcp.example.toml，替换本机路径，不要整体覆盖其他配置
- Codex 新会话中核对 Skill 与工具发现情况；改变本地服务代码后重启 MCP 服务
- Skill 隐式匹配结果可能变化，未匹配时通过显式调用检查目录与描述
- 外部地点结果会更新，不作为固定页面样例的回归答案
