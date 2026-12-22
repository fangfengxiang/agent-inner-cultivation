# Agent Harness Engineering · 原课研习设计

2026-12-19。专题归属：观澜阁 001。讲师 Andrew Ng、Rohit Prsad（官方公告拼写）；平台 DeepLearning.AI，工程案例 OpenWorker Harness SDK。不是 OpenAI 官方课程，也不是本站三篇教材的第四篇。

## 目标与原课结构

以原作者课程为主，学习它的讲解方法、概念、案例与实践方式。按原课公开目录保留五讲，不扩展为十二或十三章；另将原实验、测验、术语表链接回原平台。全课程标注约 1 小时 3 分钟，视频合计与平台总学时口径不同。原课入口：https://www.deeplearning.ai/courses/agent-harness-engineering。

| 顺序 | 原课标题 | 公开梗概确认的主题 |
| --- | --- | --- |
| 01 | Build an Agent by Wrapping an LLM with a Harness | 通过文件整理案例认识模型调用、工具和循环 |
| 02 | Why Agent Harness Engineering | 对比不同 Agent 的共性与业务差异 |
| 03 | Agent Safety: Implementing Guardrails | 敏感文件读取、凭证脱敏、动作审批 |
| 04 | Agent Memory | 整理偏好、记忆与上下文压缩 |
| 05 | Practice Build with Andrew | 借助 Coding Agent 构建整理器，在 AI 学习指导下实践 |

第五讲之后进入原平台动手实验、Review Questions、可选 Glossary；不复制未取得的题目或检查器。五讲中的详细话语顺序与画面须取得字幕/视频后核实，目前只能根据公开目录和工程文档提供伴读。

## 教学编辑决策

原课的文件整理问题是贯穿案例。首先还原每一讲的问题、例子、术语、解释次序与演示；不在开头加入额外的企业架构体系，不套三轮和费曼教学模板。必要时随文插入图解或少量代码，说明原课所讲机制在 OpenWorker 中如何发生；适当原创补充放在相关段落后并明确标记。

- 第一讲：跟随原课的示例，解释模型请求与观察反馈，关键代码使用真实整理器而不是起名字的示例。
- 第二讲：保留原课比较的 Agent 类型和解释顺序，以 SDK 职责边界作印证。
- 第三讲：区分访问控制、脱敏、审批和沙箱；原课实际敏感文件/机密文件例子等候核对，不能编造。
- 第四讲：根据原课实际演示还原偏好如何跨任务复用；区分专用记忆、会话历史、当前上下文。原课涉及的其他记忆方案待核对。
- 第五讲：学习原课的 Practice Build，而非要求读者从零手写 Runtime；取得原实验 ZIP 后优先复现实验环境。上游本地示例只作为可核实的独立练习，不冒充实验原题。

图的数量由问题决定；源码默认折叠或以链接呈现，必要时对同一事件使用业务流、数据流、控制流和架构视角，而非四张图机械全配。尽量保留作者语境与学习节奏，由浅入深的路径由原课决定。

## 工程证据与版本

仓库：https://github.com/andrewyng/openworker；当前研读基线 5cc16c23c8dd9f196f26d341b825fac956fc9e7a（历史选定版本，不声称等于原课录制版本）。
- [SDK README](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/harness/README.md)
- [文件整理器](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/skills/openworker-harness-builder/assets/local-script/organizer.mjs) 与 [文件工具](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/skills/openworker-harness-builder/assets/local-script/file-tools.mjs)
- [Guardrails](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/docs/harness/guides/guardrails.md)、[审批](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/skills/openworker-harness-builder/references/approvals.md)
- [记忆](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/skills/openworker-harness-builder/references/memory.md)、[会话](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/docs/harness/guides/sessions.md)、[压缩](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/harness/runtime/src/compaction.rs)
- [Builder Skill](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/skills/openworker-harness-builder/SKILL.md)、[本地脚本指南](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/skills/openworker-harness-builder/references/local-script.md)

源码事实应和课程讲授分开：例如上游整理器默认 memory=false；独立扩展记忆是附加练习。工作目录限制不等于 OS 沙箱。官方实验版本与仓库版本差异尚待核实。

## 后续取得原材料后的处理

见 [资料索引](sources.md) 和 [字幕研究记录](transcript-research.md)。先逐讲建立带时间段的讲解要点、原课案例、演示记录和对应工程证据，再用这些记录校正现有中文伴读。文字保持独立原创，原文仅必要短引，不公开未经许可的整份字幕。未获得证据的部分继续保留待核实状态。只有在五讲都完成核对后，才可以标为完整原课研习。实验真实执行与课程阅读分别验收。

五讲完整伴读单独维护于 01/lesson.md 至 05/lesson.md，图解归入各讲 diagrams/；site/openworker-study.js 仅维护目录元数据。构建时从独立 Markdown 加载，不另存缩水的网页正文。PDF 使用相同正文。当前仍是伴读，不是逐段视频转述。一般研读规范参见 [观澜阁研读方法](../methodology.md)。
