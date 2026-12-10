# 第十三章 · 多 Agent 协作

> 认知筑基 · 2026-12-11（UTC+8）实际课堂书面化整理，非逐字转录。保留十三节、案例、公式、原理与心法；课堂图解重绘为 SVG，交互实验以静态示例及参数保存。

独智有所限，群智有所成；合而无序，不如独行。

## 01｜多 Agent 协作的本质

![多 Agent 协作的本质](diagrams/01.svg)

协作不是多个智能主体同时存在，而是多个主体通过分工、信息交换与协调机制，共同实现某个目标。个体智能来自各自认知和行动，组织智能来自合理组织。

组织价值 ≈ 个体贡献 + 协作增益 − 协调损耗。

这是概念模型而非严格数学等式。如果协调损耗超过协作增益，增加 Agent 反而降低整体表现。群体智能不是个体智能的简单叠加，而是个体能力经过合理组织后的系统表现。

## 02｜为什么需要多个 Agent？

![为什么需要多个 Agent？](diagrams/02.svg)

以集团年度经营分析为例，可以由一个 Agent 依次研究财务、医疗业务、行业趋势、经营风险，也可以分给独立上下文的多个主体。

| 价值 | 含义 |
|---|---|
| Context Isolation 认知隔离 | 独立工作上下文减少无关信息干扰 |
| Specialization 专业分工 | 配置领域知识、方法、工具与权限 |
| Parallel Exploration 并行探索 | 独立子问题或不同求解方向 |
| Cross-validation 交叉验证 | 不同证据、策略或独立评价 |

同一模型、同一错误知识及相同偏差可能造成相关错误。多个 Agent 达成一致仍可能是错的；真正的交叉验证需要不同证据或确定性事实检查。意见数量不能替代证据质量。

## 03｜同一个模型，为什么可以构成多个 Agent？

![同一个模型，为什么可以构成多个 Agent？](diagrams/03.svg)

Agent_i ≈ Model_i + Harness_i 是工程抽象。多个主体可共享同一基础模型，但拥有独立使命、上下文、任务状态、工具与权限。Coding 负责代码实现、可编辑代码；Testing 使用测试环境和测试 Skill；Review 审查差异，使用只读权限。

| 需求 | 优先考虑 |
|---|---|
| 新工程方法 | Skill |
| 新执行能力 | Tool |
| 不同阶段采用不同指令 | 工作流、动态 Prompt |
| 独立探索复杂子任务 | Subagent |
| 跨系统委派独立任务 | Remote Agent |
| 固定业务计算 | 确定性程序 |

重剑与灵犀可以由同一 Coding Agent 按需加载，不必分别创建运行主体。专业化不等于多 Agent 化。

## 04｜多 Agent 的五种协作拓扑

![多 Agent 的五种协作拓扑](diagrams/04.svg)

拓扑决定任务流、信息传播、决策及错误扩散方式。

| 拓扑 | 特点 |
|---|---|
| Pipeline 顺序协作 | 阶段明确，逐步交接 |
| Orchestrator–Workers 中心调度 | 动态分解、并行探索、汇总 |
| Hierarchical 层级协作 | 总负责人、领域负责人、执行者 |
| Peer-to-Peer 对等协作 | 直接交换信息，协调与终止更难 |
| Proposer–Reviewer 评审协作 | 提出、独立审查、修正 |

这是课程综合分类，彼此可组合而非互斥。OpenAI Agents SDK 的 Agents as Tools 由主 Agent 保留控制权并收回结果；Handoffs 将后续交互控制权转交另一个 Agent。财务 Agent 临时委派数据分析适合前者，客服转交专业售后可能适合后者。控制权流转影响状态、权限及最终责任。

## 05｜协作的核心不是对话，而是任务契约

![协作的核心不是对话，而是任务契约](diagrams/05.svg)

自然语言群聊不足以保证任务可靠交接。Task Contract 应包含 Goal（目标及验收）、Context（必要背景与输入）、Scope（职责范围及权限）、Budget（时间、计算、资源）、Output（交付格式及证据）、State（任务标识及生命周期）。

企业软件交付中的审查委派示例：

```json
{
  "task_id": "review-001",
  "parent_run_id": "run-123",
  "goal": "审查订单模块本次改动",
  "input": {
    "commit": "abc123",
    "requirements_ref": "requirements.md",
    "diff_ref": "changes.patch"
  },
  "scope": [
    "order-module"
  ],
  "constraints": {
    "write_access": false,
    "timeout_seconds": 300
  },
  "expected_artifact": "review-report.json",
  "acceptance": [
    "findings_include_evidence",
    "severity_is_classified"
  ]
}
```

这是课程设计的内部契约，不是 A2A 标准报文。只读权限必须由实际系统落实。委派类似 RPC，均需要输入、输出及失败处理，但 Agent 任务更具语义不确定性，可能需要动态探索、多轮澄清、异步运行、阶段交付。传递必要信息而非全部对话，返回结果、证据、状态与未解决事项。委派的是任务，不是无限授权；交付的是成果，不是未经验证的承诺。

## 06｜MCP 与 A2A：两种不同的连接思想

![MCP 与 A2A：两种不同的连接思想](diagrams/06.svg)

| 维度 | MCP | A2A |
|---|---|---|
| 主要定位 | 模型应用连接外部能力 | 独立 Agent 互操作 |
| 核心概念 | Tool、Resource、Prompt | Agent Card、Message、Task、Artifact |
| 典型操作 | 工具调用、读取资源 | 委派、状态与成果 |
| 能力发现 | MCP Server 能力目录 | Agent Card 能力描述 |
| 典型场景 | 查询指标、读取文件 | 委派研究、开发、经营分析 |

MCP Server 也能包装 Agent；A2A Agent 内部也能使用 MCP。两者互补，并非互斥。

Agent Card 描述身份、服务入口、技能及认证要求；Message 表达请求、补充信息与交互；Task 跟踪持续工作的状态；Artifact 是任务形成的成果。Card 中的 Skill 是远端能力描述，不等于 SKILL.md。

上层平台通过任务提交、状态、取消及产物契约协作，无需了解远端内部模型、提示词、工具与循环。不同 Coding Agent 可由 CodeBuddy、Trae 或其他 Harness 承载。这与 Kronos 的 Protocol-First 思想相通：协议隔离变化，领域契约承载稳定性。同进程、同 Harness 中直接使用 SDK 或内部接口可能更简单，不为协议而协议。

## 07｜多 Agent 的上下文与记忆如何管理？

![多 Agent 的上下文与记忆如何管理？](diagrams/07.svg)

认知隔离不能演变成信息孤岛。

| 信息类型 | 管理原则 |
|---|---|
| Shared Knowledge | 企业共享事实、口径、业务契约统一治理 |
| Private Context | 各 Agent 按任务独立构建 |
| Memory | 按用户、Agent、业务域等作用域治理 |
| Shared Task Space | 共享任务、状态、证据、产物，工程系统维护事实与授权 |

财务与医疗业务 Agent 应使用一致组织标识，不必共享全部查询过程；共享必要结果、口径版本、证据引用和约束。资产独立治理，视图按需构建。全部消息塞进全局上下文会损失认知隔离优势。共享事实，隔离认知，按需交流。

## 08｜协作成本：为什么 Agent 不是越多越好？

![协作成本：为什么 Agent 不是越多越好？](diagrams/08.svg)

N 个主体完全直接双向连接，潜在无向连接数 C=N(N−1)/2；中心调度者加 N−1 个执行者，星型连接数 C=N−1。

课堂交互：N 从 2 到 15，默认 5；全连接 10 条，星型 4 条。连接数不等于实际消息量、Token 或耗时。中心调度可能产生瓶颈与单点故障；去中心化可能增加一致性、冲突解决及终止检测复杂度。

| 成本 | 产生原因 |
|---|---|
| 计算 | 多次重复推理 |
| 通信 | 委派、消息、上下文传递 |
| 同步 | 等待依赖和状态协调 |
| 认知损耗 | 信息压缩、交接造成语义损失 |
| 验证 | 汇总、冲突发现、事实检查 |
| 治理 | 权限、恢复、审计及运维 |

多 Agent 设计也是组织设计，组织结构应匹配任务结构。

## 09｜业界实践：多 Agent 究竟能提升多少能力？

![业界实践：多 Agent 究竟能提升多少能力？](diagrams/09.svg)

案例一：Anthropic Research 采用主 Agent（Claude Opus 4）与 Sonnet 4 Subagent 分别探索研究方向、搜索取证，最后综合。课堂引用其内部研究任务测评相对于所选单 Agent 基线表现提升 90.2%。这是相对提升，不是百分点；模型组合、任务与计算预算特定，不能单独归因于多 Agent。分工不清会重复探索。

案例二：Google Research 与 MIT 的 Scaling Agent Systems 研究比较单 Agent、独立多 Agent、中心化、去中心化及混合架构。课堂归纳：可并行检索和独立子问题可能受益，强顺序依赖与高度耦合任务可能受损。两项研究并不矛盾；架构优势在于适配问题，不是绝对属性。

上述研究数值与描述沿用课堂引用，本次归档未重新核验。

## 10｜多 Agent 系统的可靠性

![多 Agent 系统的可靠性](diagrams/10.svg)

错误传播示例：需求理解偏差 → Coding 实现错误 → Testing 验证错误假设 → Review 确认成功。验证者必须回到原始需求与独立证据。MAST（2025）研究将多 Agent 失败归纳为系统设计及规范、协作失配、验证及终止问题。

| 失败模式 | 工程防御 |
|---|---|
| 重复执行 | 任务唯一标识、责任人 |
| 同文件并发修改 | 独立工作空间、Git 合并 |
| 子任务无响应 | 超时、取消、恢复 |
| 权限扩大 | 最小权限与独立授权 |
| 无限互调 | 最大深度、预算、停止条件 |
| 错误传播 | 独立验证、原始证据 |
| 状态冲突 | 状态所有者、事件记录 |

课堂模拟：k 个相互独立且全部必要的步骤，每步成功概率 p，总成功率 p^k；默认 k=4、p=95%，约 81.45%，滑块范围 k=1–20、p=70%–100%。重试、冗余、相关性与分工增益会改变真实结果；不能将其视为实际多 Agent 成功率。局部正确不必然全局正确，需端到端验收。

## 11｜企业级实践：AI 端到端软件交付平台

![企业级实践：AI 端到端软件交付平台](diagrams/11.svg)

从责任边界、信息依赖、价值流出发，而不是从创建更多 Agent 出发。

人机协同架构：业务及产品确认需求、原型、验收 → 工作台 Workflow、Run Manager、Approval 管理持久状态、事件、生命周期 → Coding、Testing、Review → Harness/Adapter（CLI、SDK、HTTP、SSE、按需 A2A）→ Git、Workspace、需求设计代码、测试、Trace、Artifact → 独立质量门禁与人工验收 → 交付反馈。

| 工作 | 合适承担者 |
|---|---|
| 业务需求确认 | 人与产品 Agent 辅助 |
| 模板与流程校验 | 确定性程序 |
| 产品原型及设计 | 人与设计 Agent |
| 代码修改 | Coding Agent |
| 测试执行 | 自动化测试程序 |
| 探索性测试设计 | Testing Agent |
| 工程方法检查 | Skill、静态检查、Review Agent |
| 发布门禁 | CI/CD 与授权 |
| 最终验收 | 业务标准、程序验证与人类 |

Testing Agent 的价值是理解需求、发现缺口、生成策略、分析异常，不必重造测试设施。

课堂工作台原型五阶段：需求确认（requirements.md）；产品设计（prototype.html + design.md）；研发实现（Git Commit）；并行验证（Test Report + Review Report，独立引用原始验收）；交付验收（Acceptance Report，失败退回）。此为教学演示，不执行真实任务。

初期核心是持久任务、责任、可靠交接、最终验收，跨系统按需扩展 Adapter/A2A。平台掌握交付秩序，Agent 贡献专业智能。

## 12｜多 Agent 架构的选型心智模型

![多 Agent 架构的选型心智模型](diagrams/12.svg)

先判断单 Agent 能否满足目标；需要独立认知或并行探索才考虑 Subagent；需要独立系统及生命周期才考虑 Remote Agent；存在跨框架互操作需求才考虑 A2A。不是固定技术升级路线。用 A/B 与端到端验收检验质量、成本、延迟、安全及可维护性。

财务 Agent 若直接调用语义层、字典、指标与计算工具足够可靠，不必增加 Data Agent。只有数据探索需要独立认知、任务管理、专业推理或跨系统复用时，才进一步考虑。Google Cloud 设计模式指南亦强调从简单单 Agent 起步。

L1 单 Agent + Tools + Skills：业务闭环；L2 Subagents：认知隔离、并行探索、专业任务；L3 Workflow + 专业 Agent：可控协作、委派、独立验收；L4 跨系统网络：按需 A2A、能力注册、分布式治理。

增加主体前应回答：原系统的真实瓶颈是什么？有无简单替代？收益是否超过新增复杂度？架构演进不是组件数量增长。

## 13｜本章心法

![本章心法](diagrams/13.svg)

- 同道异职：共守其目标，各尽其所能。以问题决定分工，不为分工而创造主体。
- 分合有度：分以降低局部复杂，合以创造整体价值。分工之益，须大于协调之耗。
- 和而不同：共享事实与契约，保留独立判断。协作不以意见一致为真，而以证据相验为实。
- 众智归一：个体各司其职，整体有序收敛。不以局部之成代替全局之成，不以群智之名掩盖责任之缺。

四条从完整章节独立提炼，并非图解逐项总结。「分合有度」亦适用于微服务、软件模块、组织设计和人机协同。若分解仅把复杂问题变成更多复杂问题，再额外增加协调问题，则拆分失败。

> 君子和而不同，小人同而不和。
>
> ——《论语·子路》

> 能用众力，则无敌于天下矣；能用众智，则无畏于圣人矣。
>
> ——《三国志·吴书·吴主传》裴松之注引《吴录》

> 上下同欲者胜。
>
> ——《孙子兵法·谋攻篇》

借用经典理解独立判断、组织能力与共同目标，不将人类社会的复杂行为等同于模型交互。

**群智之妙，不在众，而在合；协作之道，不在繁，而在序。**

各尽其智，合而成事。

## 参考资料

- [Anthropic · Building Effective Agents](https://www.anthropic.com/research/building-effective-agents)
- [Anthropic · Multi-Agent Research System](https://www.anthropic.com/research/multi-agent-research-system)
- [Google Research · Scaling Agent Systems](https://research.google/blog/towards-a-science-of-scaling-agent-systems-when-and-why-agent-systems-work/)
- [OpenAI Agents SDK · Agent Orchestration](https://openai.github.io/openai-agents-python/multi_agent/)
- [A2A 官方协议](https://a2a-protocol.org/latest/topics/key-concepts/)
- [Why Do Multi-Agent LLM Systems Fail?](https://arxiv.org/abs/2503.13657)
- [Google Cloud · Agent Design Patterns](https://docs.cloud.google.com/architecture/choose-design-pattern-agentic-ai-system/)

来源沿用实际课堂引用，归档未重新核验外部链接、研究全文与数值、古典引文版本。分类、内部任务契约与企业架构为课程综合归纳；模拟不代表生产测评。
