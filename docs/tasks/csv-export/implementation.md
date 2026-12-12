# 实施边界

csv.mjs：snapshotPlaces(records) 校验并复制三列；toCsv(records) 返回完整带 BOM CSV。
download.mjs：downloadCsv(text, browserDependencies) 使用原生 Blob/URL/链接；可替换浏览器依赖以测试资源清理。
export-controller.mjs：createExportController({getResults, generate, download, onChange}) 返回 run()、getState()；状态通知无业务数据写入。同步拒绝 busy/空结果，再置 busy 清错并快照；同步生成走同步下载，异步生成仅用于可注入扩展和测试。
view.mjs：mountPlaceList(filterPlaces, options) 默认使用本地数据与原生下载；可传独立数据及生成/下载依赖以装配隔离测试页，不添加正式页故障开关。
