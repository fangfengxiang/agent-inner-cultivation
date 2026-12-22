# Pi Roam · 证据索引

核验日期：2026-12-23。发布页与文档描述为产品公开 Alpha 阶段，固定版本源码为提交 [a187d38f5f30c7018413163c158da1405d875dab](https://github.com/earendil-works/pi/commit/a187d38f5f30c7018413163c158da1405d875dab)，读取实际文件内容并记录 blob SHA；并非完整源码审计。根 MIT 许可（Earendil Inc.），第三方依赖及官网媒体不据此一并授权。本站文档与图为原创转述，未复制代码文件或官网素材。

## 作者叙事与产品

- [Pi Roam](https://pi.dev/roam)：产品目标、多人协作、跨设备。
- [Pi Goes Roaming](https://earendil.com/posts/pi-roam/)：2026-12-21 正式 Alpha 公告、起源、插件化与尚未提供沙箱等限制。
- [Looking Ahead](https://earendil.com/posts/looking-ahead/)：2026-12-21 产品路线、Radius Roaming 定位。
- [Pi Roam 文档](https://docs.earendil.com/pi/latest/roam)：workspaces、things、roles、ticks、sessions、plugins，页面更新于 2026-12-21。
- [Pi Durable](https://pi.dev/durable)：恢复机制、扩展、审批等示例。
- [下载页](https://pi.dev/download)：平台支持与 Alpha 安装状态。
- [Pi monorepo](https://github.com/earendil-works/pi)：家族组件及开源仓库。

## 固定源码文件清单

| 文件（点击到固定提交） | Git blob SHA |
| --- | --- |
| [apps/roam/docs/README.md](https://github.com/earendil-works/pi/blob/a187d38f5f30c7018413163c158da1405d875dab/apps/roam/docs/README.md) | 426ef3a1449f713278c115a658bf727060a72d1e |
| [apps/roam/package.json](https://github.com/earendil-works/pi/blob/a187d38f5f30c7018413163c158da1405d875dab/apps/roam/package.json) | 3a14b5b62aef5ad58b06d3d4847538d2a881d4f2 |
| [packages/chord/README.md](https://github.com/earendil-works/pi/blob/a187d38f5f30c7018413163c158da1405d875dab/packages/chord/README.md) | f9aec4b1e545b65f5b74b8103027aa422ac08493 |
| [packages/durable/README.md](https://github.com/earendil-works/pi/blob/a187d38f5f30c7018413163c158da1405d875dab/packages/durable/README.md) | 262c842daf20d535a18522801f0f06859646ce9e |
| [apps/roam/docs/recipes/rc-counter/contract.ts](https://github.com/earendil-works/pi/blob/a187d38f5f30c7018413163c158da1405d875dab/apps/roam/docs/recipes/rc-counter/contract.ts) | bce21ad9d63e79148e57ebffe6d3200f15b3bfc7 |
| [apps/roam/docs/recipes/rc-counter/server.ts](https://github.com/earendil-works/pi/blob/a187d38f5f30c7018413163c158da1405d875dab/apps/roam/docs/recipes/rc-counter/server.ts) | 62d0563c6df7d90e9de84c4b561055ba506730b8 |
| [apps/roam/docs/recipes/rc-counter/web.tsx](https://github.com/earendil-works/pi/blob/a187d38f5f30c7018413163c158da1405d875dab/apps/roam/docs/recipes/rc-counter/web.tsx) | 8bfe62f24a7d1cf441fc93e2bcd964e351ba1f9a |
| [apps/roam/plugins/markdown-documents/contract.ts](https://github.com/earendil-works/pi/blob/a187d38f5f30c7018413163c158da1405d875dab/apps/roam/plugins/markdown-documents/contract.ts) | 297d3014e2f7b3200817c9fab8279b9390d2b2d5 |
| [apps/roam/plugins/markdown-documents/server.ts](https://github.com/earendil-works/pi/blob/a187d38f5f30c7018413163c158da1405d875dab/apps/roam/plugins/markdown-documents/server.ts) | d052365ac3f78de6bfa2144e7cfb9a5ada631266 |
| [apps/roam/plugins/markdown-documents/worker.ts](https://github.com/earendil-works/pi/blob/a187d38f5f30c7018413163c158da1405d875dab/apps/roam/plugins/markdown-documents/worker.ts) | a6841961e806b3f2d49940012ad46ea4a6c7873c |
| [apps/roam/plugins/markdown-documents/web.tsx](https://github.com/earendil-works/pi/blob/a187d38f5f30c7018413163c158da1405d875dab/apps/roam/plugins/markdown-documents/web.tsx) | 49ff686905e672be0b8306a51927c803f246b40a |
| [apps/roam/plugins/harness/compose.ts](https://github.com/earendil-works/pi/blob/a187d38f5f30c7018413163c158da1405d875dab/apps/roam/plugins/harness/compose.ts) | fc139093f44262b3f0e86d314d99fb8c7e001f6a |
| [LICENSE](https://github.com/earendil-works/pi/blob/a187d38f5f30c7018413163c158da1405d875dab/LICENSE) | 84a048b9045e3c033b64f816af23a8cfde001e06 |

## 证据边界

已直接读取上述源码及 README；不将未读取的其他文件、上游测试运行状态或未实际安装的体验视为已验证。文档可以解释设计，但并发性能、安全完整性、灾难恢复及热重载兼容属于后续独立实测事项。作者公开资料中的设备与第三方服务支持可能变化。
