# 第一章 · Agent 的本质

> 认知筑基 · 教学档案
>
> 来源：历史 agent-inner-cultivation-preview.html 内第一章的课程整理稿。保留其全部 13 节正文、13 张原有课堂重绘 SVG、总结与参考资料；不是原始聊天逐字转录。

## 01｜为什么需要 Agent？

普通 LLM 在缺少外部信息时只能提供可能性；经营 Agent 可查询真实数据、发现药品成本异常、进一步读取明细并验证原因。差别在于面向目标的行动与反馈，而不是简单的产品分类。

![课堂图解 1](diagrams/01.svg)

## 02｜Agent 的两个核心公式

Agent = LLM + Context + Tools：模型提供推理与决策，上下文提供事实、知识与规则，工具扩展观测和行动能力。Agent = Model + Harness：模型作为决策核心，Harness 组织信息、执行、约束和反馈。两个视角分别回答能力从何而来、如何可靠运行。

![课堂图解 2](diagrams/02.svg)

![课堂图解 3](diagrams/03.svg)

## 03｜ReAct：最小运行原理

Reasoning（推理）→ Action（行动）→ Observation（观测）→ 更新上下文，直到满足结束条件、预算耗尽或需要人工介入。Coding Agent 示例：读取代码、发现空值问题、修改并测试、发现测试失败、继续修正、验证后交付。该过程为模拟教学案例。

![课堂图解 4](diagrams/04.svg)

## 04｜Agent 如何认识世界？

观测空间表示能够知道什么；动作空间表示能够做什么；Context 表示此刻获得了哪些决策信息；Model 决定下一步；Environment 是外部世界。能看到十年经营数据不意味着当前任务需要全部十年数据。相同模型在不同观测与工具条件下，任务能力范围不同。

![课堂图解 5](diagrams/05.svg)

## 05｜Agent 的核心概念全景

LLM：理解、推理和决策。Context：当前模型调用的信息集合。Prompt：目标、规则、要求。Memory：保存与取回历史。RAG：检索外部知识。Skill：可复用的领域方法、脚本和资源。Tool：感知或操作接口。Tool Calling：请求工具和参数，运行系统执行。MCP：标准化外部能力连接。Planning：任务拆分和调整。Reflection：检查和改进。Harness：运行与控制系统。Guardrails：权限、安全及执行约束。Sandbox：隔离执行。Evaluation：按标准衡量表现。Multi-Agent：多个智能体分工与交换信息。

![课堂图解 6](diagrams/06.svg)

## 06｜吴恩达的四大设计模式

Reflection 反思：检查报告是否缺失证据，仍需外部验证。Tool Use：通过 API 或 SQL 获取真实经营数据。Planning：拆解利润分析并识别依赖。Multi-Agent：取数、分析和审核的专业分工，只有带来实际收益时才引入。

![课堂图解 11](diagrams/11.svg)

## 07｜Workflow 与 Agent 的区别

Workflow 通过预先定义的程序路径编排模型和工具，自主 Agent 在约束下动态决定过程。理疗预约示例：自然语言咨询可用 Agent，排班校验、分配、资源扣减和支付必须通过确定性业务规则实现；不得由模型自行决定超卖、扣减数量或事务状态。

![课堂图解 7](diagrams/07.svg)

![课堂图解 8](diagrams/08.svg)

## 08｜Harness 为什么重要？

原课堂将 Harness 概括为上下文管理、工具接口、约束、验证、纠正五项功能。状态管理、调度、停止条件也是运行系统的实际职责。框架可替代部分实现，不能替代对系统职责的理解。

![课堂图解 9](diagrams/09.svg)

## 09｜Agent 如何学习与进步？

上下文适应：当次任务根据反馈调整。外部产物更新：经验沉淀为 Memory、Skill 或程序。模型参数更新：通过训练内化能力。三者速度、可审计性、泛化与验证成本不同。课程中将工程 Skill 作为可复用外部产物案例。

![课堂图解 10](diagrams/10.svg)

## 10｜五大工程设计模式

提议者—审核者：分离产出与评判；渐进式披露：按需加载详细信息；只增不改：保留历史与追溯（并非所有状态必须只追加）；边界集 + 保留集：验证新问题修复且旧能力不退化；最小 diff + 可回滚：限制改动范围，支持归因和恢复。与吴恩达的行为模式互补。



## 11｜真实产品案例

Cursor：读代码、改代码、执行测试。Deep Research：检索资料、阅读、生成报告。Manus：浏览器、文件、代码执行等跨场景工具。AlphaEvolve：生成与评价候选程序、搜索优化。这里按教学概念分类，不对产品当前版本、功能覆盖或实测效果作保证。



## 12｜思想起源：三颗种子

控制论（维纳）：反馈、纠偏与闭环。有限理性（西蒙）：信息、时间和计算有限。强化学习（Sutton 等）：智能体、环境、动作和奖励。这些属于解释现代 Agent 的理论视角，不意味着现代 LLM Agent 全部技术直接起源于这些理论。



## 13｜由简入繁

Anthropic 强调保持 Agent 设计简单。普通程序足够时不用 Agent；一次 LLM 调用足够时不引入循环；固定工作流足够时不增加自主决策；一个 Agent 足够时不引入多 Agent。复杂度应由实际收益证明。

![课堂图解 12](diagrams/12.svg)

## 本章知识总结

![全章知识关系](diagrams/13.svg)

- Agent 的价值在于完成任务，而不只是生成答案。
- 模型是决策核心，但模型不等于系统。
- 上下文决定当前决策视野，工具扩展行动能力。
- 行动产生反馈，反馈支撑下一次决策。
- 智能负责应对不确定性，工程负责落实确定性。
- 执行不等于成功，结果需要证据验证。
- 从简单方案出发，用实际收益证明复杂度。

## 参考资料

- [李博杰《深入理解 AI Agent：设计原理与工程实践》](https://github.com/bojieli/ai-agent-book)：主教材第一章；本仓库归档课堂教学，不重新分发 EPUB。
- [吴恩达 Agentic AI](https://www.deeplearning.ai/courses/agentic-ai)：课程公开介绍；四大设计模式，未逐节观看完整付费课。
- [Anthropic · Building Effective Agents](https://www.anthropic.com/research/building-effective-agents)：Workflow 与 Agent 的边界、极简设计。
- [ReAct: Synergizing Reasoning and Acting in Language Models](https://arxiv.org/abs/2210.03629)：推理与行动结合；补充参考。

## 课后学习

完成本章费曼题库与独立复述，再阅读公开复盘。题目与学习档案独立维护。
