# 面向未来智能的 Agent 架构：Data Agent 是否必要？

- 日期：2026-12-12
- 阶段：认知筑基 · 跨章问道
- 关联章节：01-agent-fundamentals、02-context-engineering、04-tools-capabilities、05-planning-orchestration、07-harness-engineering、10-evaluation-engineering、14-agent-system-engineering
- 回顾阶段：原理精研、融会贯通
- 状态：认知筑基课堂已讲授；开放研究，真实 Agent 对照测评待验证
- 摘要：从张涛北大演讲的未来智能视角出发，区分能力专业化与智能主体专业化，辨析 Data Tool、Skill、Workflow、Subagent 与独立 Data Agent 的边界，研究模型进步、上下文隔离、并行探索、验证及委托成本，并建立可证伪的架构选择方法。

## 学习者提问（整理稿）

> 从张涛北大演讲的理念出发，面向 Agent 未来智能能力的发展，Data Agent 是否必须存在？企业是否只需要业务 Agent？什么时候才需要引入 Data Agent，它能解决什么问题？如果只是为了取得准确的数据，把取数工具和语义建设做好，是否就没有必要另建 Data Agent？

> 好问题的价值，远胜于知识本身。

## 01｜第一性原理：为什么要增加一个智能主体？

![专业能力不等于智能主体](diagrams/01-capability-vs-agent.svg)

延续[问道003](../003-business-cognition-semantics/discussion.md)、[问道004](../004-data-capability-engineering/discussion.md)与[问道005](../005-agent-metric-query-engine/discussion.md)。前者分别研究领域认知、可信数据能力及指标执行组织；本篇研究智能的架构边界。先不假定数据领域必有一个独立 Agent。

一个业务任务需要理解目标、获取事实、做出判断并反馈结果。一个 Agent 是具有模型决策、工具观测及运行状态的行动主体，而数据能力可以是语义知识、专业方法、确定性程序或执行服务。它们在逻辑上独立，不必各自拥有模型和自主循环。

![人类岗位与智能主体的边界](diagrams/10-role-vs-capability.svg)

人类分工受到各自知识、学习时间与精力限制。相同基础模型的多个 Agent 则主要通过目标、上下文、工具、状态及控制边界区分。人类组织结构不能机械映射为智能主体结构。专业模型或不同推理预算也可能有独立价值，故不假定所有 Agent 都等价。一个面向用户的业务 Agent 可以多轮调用模型、并行工具、使用多个模型或按需创建子 Agent；单主体不等于单次模型调用。

**数据能力专业化，不等于智能主体专业化。** 企业必须使业务 Agent 能够取得可信事实，却未必需要独立 Data Agent。只有新增一个自主决策主体能够解决已有工具、方法及运行机制无法充分解决的问题，才值得增加这一边界。

## 02｜面向未来智能，而非固化今日的不足

![稳定契约与可演进的决策结构](diagrams/02-future-intelligence.svg)

2026年11月18日，Manus 联合创始人兼 CPO 张涛在北大分享 AI 产品创新。根据[公开演讲整理](https://www.eet-china.com/mp/a540757.html)，其团队强调 Less Structure, More Intelligence，并从模型未来数月的能力演进考虑产品形态。报道转述团队升级模型而无需修改 Harness 即获得内部评测改善；这并非本课程独立复现的结果。

![架构承接模型成长的能力](diagrams/11-intelligence-dividend.svg)

根据[公开录音整理稿](https://blog.hyperindex.org/manus-zhang-tao-ai-era-product-design-pku-talk/)第1.6节，团队从 Claude 3.5 Sonnet V2 切换至 Claude 3.7 Sonnet，未修改 Harness，原本未解决的内部评测问题约20%—30%得到解决。这是讲者自述，不是绝对准确率提升，也不是通用基准。智能红利（Intelligence Dividend）是本篇提出的分析概念：系统能否以少量结构变更获得模型升级的任务能力增益。模型升级仍需实测，不能将概念曲线视为真实预测。

这启发一种设计方法：区分长期有效的结构（目标、权限、业务契约、可观测性、资源限制、验证）与补偿当前模型不足的结构（手写决策路径、重复意图路由、固定角色接力）。前者通常需要保留，后者应允许在模型提升后被删减。

减少结构不等于减少治理。智能越强，越需要能够安全行动的清晰边界。模型升级不保证每个任务变好，仍需回归测评。未来模型也未必能够消除上下文、时间、资源和独立验证的约束。

Rich Sutton 的 [The Bitter Lesson](http://www.incompleteideas.net/IncIdeas/BitterLesson.html) 从长期 AI 研究反思通用学习与搜索能力的价值。将其用于 Agent 架构是一种课程类比，并非该文直接提出单 Agent 优于多 Agent。

## 03｜取数准确，究竟依赖什么？

![准确取数的责任链](diagrams/03-trust-chain.svg)

虚构任务：“查询对象 A 最近一期指标 M，并与上期比较。”准确获取 M 依赖于实体身份、指标口径、周期粒度、授权、数据版本、确定性公式和结果状态。任何一项缺失都可能导致错误。

| 问题 | 优先解决方式 |
|---|---|
| 模型不认识对象或术语 | 业务词典与语义资产 |
| 指标口径不清晰 | 权威定义与数据契约 |
| 数据查询错误或低效 | 受控工具与查询引擎 |
| 模型算错标准指标 | 确定性执行，不由模型发明公式 |
| 模型不懂怎样组织分析 | 精简 Skill、工具设计与任务评估 |
| 模型已取得事实但不知下一步 | 业务 Agent 的分析能力 |

![固定中转与直接使用权威数据能力](diagrams/12-direct-vs-delegate.svg)

对于已确认对象、指标与周期的任务，主 Agent 可以直接使用语义和工具获取事实并分析；固定 Data Agent 中转使用相同权威数据源，却多出独立的模型循环与意图交接。若它确能补足当前模型短板，可暂时保留并评测；若只是机械转发，缺少独立决策价值，应优先考虑直接工具调用。

再增加一个模型不能自动修复错误口径、数据源错误或工具权限缺陷。它也可能增加意图误解与事实转译。独立验证 Agent 若有独立证据、方法及明确判断标准，可能发现错误，但不能用两个模型的一致意见替代权威事实校验。

因此，仅为了标准指标取数准确，应首先建设语义契约、取数工具、确定性计算和可信反馈。没有理由默认引入 Data Agent。

## 04｜能力组织的四个层次

![由执行到自主委托](diagrams/04-delegation-levels.svg)

| 形式 | 自主决策边界 | 典型场景 |
|---|---|---|
| Tool | 实现已知需求 | 批量查指标、精确计算 |
| Skill | 为主 Agent 供给专业方法 | 对比、归因方法、数据验证 |
| Workflow | 程序控制已知执行路径 | 固定报告、质量检查 |
| Subagent / Data Agent | 独立上下文中的动态探索 | 开放数据研究、独立验证 |

Skill 可包含脚本与参考资料，但并不因此成为独立 Agent。Subagent 可以是主 Agent 临时创建的委托执行实例；长期独立 Data Agent 可具有自己的目标、状态、调度及权限边界。智能主体独立与部署服务独立是两个不同维度。

若业务 Agent 能自行形成数据需求并使用上述能力，直接完成业务任务往往能保留更完整的上下文。若仅需跨团队复用数据能力，可优先共享语义资产和工具服务，而非共享一个必经的模型代理。

## 05｜业界的正反证据

[Manus 上下文工程实践](https://www.manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus)讨论通过上下文与工具可用性控制支持模型行动，而非事先写死所有路径。

Anthropic 在2026年10月22日发布的 [When to fold subagents into your main agent loop](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop) 给出了值得学习的企业案例：部分路由器、规划器及领域子 Agent 可以被合并至主循环，通过按需披露 Skill 和工具改善效果；过多子 Agent 可能导致上下文传递损失与组织成本。其观点还提醒，不宜直接将企业组织图映射为 Agent 拓扑（与 Conway 定律相关）。

另一方面，Anthropic 的 [multi-agent research system](https://www.anthropic.com/research/multi-agent-research-system) 使用主 Agent 协调独立研究分支，尤其适合可并行的信息探索。其公开内部研究评测中报告了较大的质量收益，也报告了较高的 Token 成本及高度耦合任务的限制。结果针对其研究系统，不可直接外推到企业标准指标查询。

![何时分，何时合](diagrams/05-split-or-fold.svg)

两组证据并不矛盾：模型变强会削弱部分固定角色与人工路由的必要性；独立上下文、可分解的开放探索及独立验证仍可能有价值。真正应该度量的是任务特性与智能边界，而非追求 Agent 数量。

### 研究反证：更强模型不必然让多 Agent 消失

Google Research 于2026年1月28日发布的[研究解读](https://research.google/blog/towards-a-science-of-scaling-agent-systems-when-and-why-agent-systems-work/)及[论文](https://arxiv.org/abs/2512.08296)，比较了三类模型家族、五种拓扑和180个配置。集中式多 Agent 在可分解的 Finance-Agent 任务上取得80.9%相对提升；严格顺序推理的 PlanCraft 上，测试的多 Agent 方案相对下降39%—70%。这些是特定基准结果，不外推到企业财务查数；Finance-Agent 是复杂金融推理任务，不等同于标准指标查询。

![可分解与强依赖任务的对照](diagrams/13-task-structure.svg)

结合 Anthropic 的两个案例，关键在于任务可分解性、上下文耦合、协调代价和独立证据的价值。模型更强，既可能使原先用于补偿其缺陷的角色不再必要，也可能使动态委托更可靠，让可并行开放任务获得更多推理容量。未来架构应支持随任务选择单循环或委托，而不是固定全单或全多。

Anthropic 2026-10-22 的合并实践还明确区分跨团队能力治理与 Agent 所有权：专业团队可维护自己的知识、Skill、Tool 和评测，统一 Agent 负责端到端质量。不要仅因组织部门不同就设立固定智能中转层。

## 06｜什么时候需要 Data Agent？

![独立委托的条件](diagrams/06-delegation-gates.svg)

四类值得验证的条件：

1. **开放式数据探索**：目标已知，数据源、调查路径或分析方法并不完全已知，需要独立反复观察、调整和决策。例如调查多来源数据矛盾，而不是按给定指标取数。
2. **上下文隔离**：探索产生大量临时数据、SQL 假设、失败尝试等，显著干扰主 Agent。子 Agent 可以在独立上下文中工作，返回精炼、可追溯证据。应先与按需加载、结果引用和上下文压缩比较。
3. **可并行的智能任务**：多个相对独立的探索分支需要真正的推理，且能以清晰接口汇合。若只是已知查询并行，普通程序即可。
4. **独立验证或长期自治**：独立调查错误原因、异步跟踪变化、持续维护探索状态等具有自己的子目标和生命周期。若只是固定规则检查、定时查询或权限隔离，确定性校验、调度器和受控工具可能已经充分。

权限隔离、组织分工、工具数量或执行时间本身不是增加智能主体的充分条件。不同授权可以由能力作用域和程序落实；长任务可以由 Harness 维护；工具发现可以渐进披露。只有其剩余不确定性确需独立推理，才进一步评估委托。

### Data Agent 的三个典型任务

| 任务 | 是否默认独立委托 | 理由 |
|---|---|---|
| 查已定义指标并做同比 | 否 | 权威语义、确定性取数和分析方法已能覆盖 |
| 发现下降后按既定维度下钻 | 否 | 主 Agent 保持业务上下文，已知查询可并行；未知分支由同一主体判断 |
| 多来源数据矛盾且原因未知，独立追溯口径、生产流程、缺失与证据 | 候选 | 可分解的开放探索、独立上下文与验证可能提供增量价值 |

第三类也不强制采用 Data Agent：若现有校验程序或主 Agent 能充分完成，仍优先简单结构。子 Agent 交付证据而非仅自然语言结论；返回来源、版本、查询范围、不确定性和失败状态。

## 07｜委托是一种有成本的抽象

![共享上下文与委托边界](diagrams/07-handoff-cost.svg)

单 Agent 具有连续上下文；多 Agent 增加独立推理容量及隔离，但需要传递目标、语义、证据、版本、权限及失败状态。每次交接都可能发生语义损耗、重复规划、额外 Token 与模型往返。

可将委托的决策抽象为：预期任务质量、隔离与并行收益，是否足以抵消新增推理、交接、维护及错误风险。这个式子是定性决策框架，不是可直接相加的货币公式。

一个思想实验：若三条独立开放研究分支各耗时20秒，串行60秒，理想并行且协调耗时5秒时为25秒；若必须依次依赖前一分支结果，则委托只会增加协调开销。确定性工具同样可以并行执行已知查询，所以不能用这个实验直接证明多 Agent 必要。所有时间均为假设，不是基准测试。

![判断依据：能否形成独立的认知闭环](diagrams/14-decision-boundary.svg)

检验新增智能主体的必要性：移除它，将其现有知识、方法与工具供给主 Agent，保持预算、权限、事实来源与任务一致；若能力不下降，则该主体不具备已证明的独立必要性。若效果下降，进一步识别原因是上下文隔离、并行推理、独立验证、专用模型还是工具设计，并与更简单替代方案对照。模型升级后重复此实验。

## 08｜最小充分架构：先赋能，再委托

![从主 Agent 到按需委托](diagrams/08-evolution.svg)

建议将业务 Agent + 业务认知资产 + Data Skill（按需）+ Data Tool + Harness 作为最小充分候选结构。业务 Agent 保有理解业务目标、制定分析需求及综合判断的责任；语义与工具负责可信事实和确定性执行。Data Agent 作为可按需选择的能力，而非每个数据任务的固定中转层。

如需委托，应明确子任务目标、输入范围及可信快照、可用工具及权限、预算、终止条件、结果及证据契约。主 Agent 保留最终综合责任。先验证临时 Subagent 是否足够，再判断是否需要长期独立主体或独立部署。不建设只能依靠当前模型局限才能证明价值的固定角色拓扑。

## 09｜如何证明必要性：随模型演进重新评估

![两个架构因素和模型演进](diagrams/09-evaluation.svg)

在同一任务集、数据快照、授权、工具和预算下比较：

| 方案 | 改变因素 |
|---|---|
| A | 单业务 Agent + 语义和 Data Tool |
| B | A + 渐进式专业 Skill |
| C | B + 按需 Data Subagent |
| D | B + 固定 Data Agent 转发 |

任务覆盖标准查数、多维分析、歧义澄清、开放跨源探索、独立验证。评估数据准确性、证据完整性、任务完成率、权限、模型轮次、Token、端到端延迟及失败恢复，另记录模型升级后的变化。并行任务比较相同资源预算与实际成本，防止把更多 Token 的收益误当成架构收益。若 B 与 C 等效，则优先保留较简单结构；若 C 在某类任务中稳定受益，则仅在相应任务启用。必要性可以随着模型及 Harness 演进而消失。

尚未进行真实业务 Agent 的对照实验，故以上为可验证假设与测评设计，并非已证实的最佳架构。

## 10｜由术入道

**能力边界依据领域职责划分，智能主体边界依据独立决策的必要性划分。** 二者不能简单对应。

面向未来智能设计架构，不是押注模型会解决全部问题，而是让稳定契约承载可靠行动，让可替换的决策结构随模型成长。能由确定性工程解决的事情，不必增加另一个模型；需要独立探索与判断的事情，也不应为了追求简单而禁止合理委托。

> 能力可分，智能不必割裂；以契约固其根，以演进活其用。

课程自检：如果模型能力提高十倍，哪些结构还需要保留？如果把 Data Agent 换成同样的工具、Skill 和受控程序，丢失的究竟是什么？如果答案只是取数准确性，那么问题是否本来就应该由数据能力工程解决？

## 参考资料与证据边界

- [张涛北大分享录音整理稿，第1.6节](https://blog.hyperindex.org/manus-zhang-tao-ai-era-product-design-pku-talk/)（媒体整理，讲者内部评测自述）。
- [Google Research：Towards a science of scaling agent systems，2026-01-28](https://research.google/blog/towards-a-science-of-scaling-agent-systems-when-and-why-agent-systems-work/)；[论文](https://arxiv.org/abs/2512.08296)。

- [张涛北大演讲公开整理，2026-11-20](https://www.eet-china.com/mp/a540757.html)（分享发生于11月18日，非课程独立采访或官方原始录像）。
- [Manus：Context Engineering for AI Agents](https://www.manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus)。
- [Anthropic：When to fold subagents into your main agent loop，2026-10-22](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop)。
- [Anthropic：How we built our multi-agent research system](https://www.anthropic.com/research/multi-agent-research-system)。
- [Rich Sutton：The Bitter Lesson](http://www.incompleteideas.net/IncIdeas/BitterLesson.html)。

本篇使用公开资料与虚构案例进行原理研究，未部署相关产品或运行真实 Agent 性能对照测评。图解采用课程既有 SVG 视觉风格；不公开内部业务资料。该专题保持开放，后续两遍学习可依据真实任务证据深化。
