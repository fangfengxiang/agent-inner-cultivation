# OpenWorker 独立工程验证记录

2026-12-23 · 源码固定为 andrewyng/openworker 5cc16c23c8dd9f196f26d341b825fac956fc9e7a。固定 [原文件工具](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/skills/openworker-harness-builder/assets/local-script/file-tools.mjs) SHA-256: 010b37936d184ad878bc50f432404b02d17aa8b5125d287132c8d8172ee1c241。测试运行环境 Node.js v24.24.0，macOS / Windows 等环境未验证。

## 已实际执行

使用 Node 自带 test runner，在独立临时目录直接加载 GitHub 固定版本原始 file-tools.mjs，不运行模型、不使用任何真实用户文件或密钥。10 项通过，0 失败；其中 7 项直接执行上游文件工具，3 项为原创确定性机制模拟。在 API 连接不上、未批准动作时不伪造模型实验成绩。

| 类型 | 实际断言 |
| --- | --- |
| 上游 | 真实列目录和读取 |
| 上游 | 新建目录、移动后内容不变且源不存在 |
| 上游 | 路径越界、绝对路径、错误 workspace 拒绝 |
| 上游 | 符号链接读取拒绝且不在列表 |
| 上游 | 目标已存在时不覆盖，源文件仍在 |
| 上游 | 不删除根或非空目录；允许删除空目录 |
| 上游 | 拒绝超大文件与已取消的调用 |
| 模拟 | 禁止读取策略阻止回调分派 |
| 模拟 | 合成凭证在送入假模型之前替换 |
| 模拟 | 拒绝不触发动作；允许后发生一次真实移动 |

复现方法（从仓库根目录执行；只下载单个已固定版本公开源码，检查摘要后加载）：

```bash
work="$(mktemp -d)"
curl -fsSL https://raw.githubusercontent.com/andrewyng/openworker/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/skills/openworker-harness-builder/assets/local-script/file-tools.mjs -o "$work/file-tools.mjs"
echo "010b37936d184ad878bc50f432404b02d17aa8b5125d287132c8d8172ee1c241  $work/file-tools.mjs" | sha256sum -c
OPENWORKER_FILE_TOOLS="$work/file-tools.mjs" node --test engineering-studies/openworker/labs/verify-file-tools.mjs
```

## 待真实环境验证

- 课程原视频逐段讲解、原实验 ZIP 与实际 checker 未取得。
- 未安装/调用真实 OpenWorker npm Runtime，未连接模型 API，未测模型分类正确率、完整审批流、Guardrail SDK 执行、跨重启记忆和压缩。上游直接文件工具测试不等于 Runtime 端到端测试。
- 第五讲的具体模型、运行环境、真实观察及用户作业留待实践。不能把教学机制模拟当成真实模型、SDK 审批或官方实验成绩，也不构成生产级安全评估。

## 网站构建验收

构建阶段检验五讲 Markdown、目录映射、图片引用及资源索引；浏览器 smoke tests 检查各讲正文、放大图解、代码块、来源、PDF 入口和响应式宽度。实际 GitHub Actions 部署以对应提交的 run 为准，不在本文提前声称成功。
