# 工程心法

前八章跨章归纳。此处沉淀可复用的思想和工程判断，不重复陈列卡片。

## 求其本质

- 分类：第一性原理
- 原则：从目标与必要事实出发，先问为什么需要智能体，再决定技术方案。
- 实践：能用确定性程序解决的问题，不必引入 Agent。
- 关联章节：[Agent 的本质](../chapters/round-01/01-agent-fundamentals/lesson.md)、[工具与能力工程](../chapters/round-01/04-tools-capabilities/lesson.md)、[规划与任务编排](../chapters/round-01/05-planning-orchestration/lesson.md)、[Agent 系统工程](../chapters/round-01/14-agent-system-engineering/lesson.md)

## 观其全局

- 分类：系统性思维
- 原则：区分模型、运行机制、知识资产、工具与业务执行层的职责，理解它们如何协同。
- 实践：模型不能替代整个系统，权限也不能只写进提示词。
- 关联章节：[Agent 的本质](../chapters/round-01/01-agent-fundamentals/lesson.md)、[上下文工程](../chapters/round-01/02-context-engineering/lesson.md)、[工具与能力工程](../chapters/round-01/04-tools-capabilities/lesson.md)、[规划与任务编排](../chapters/round-01/05-planning-orchestration/lesson.md)、[Harness 工程](../chapters/round-01/07-harness-engineering/lesson.md)、[Coding Agent 与通用 Agent](../chapters/round-01/08-coding-general-agents/lesson.md)、[多 Agent 协作](../chapters/round-01/13-multi-agent-collaboration/lesson.md)、[Agent 系统工程](../chapters/round-01/14-agent-system-engineering/lesson.md)

## 大道至简

- 分类：极简工程
- 原则：从最简单可验证的方案起步，以真实任务收益证明新增复杂度。
- 实践：先验证精确检索是否足够，再考虑混合检索和图检索。
- 关联章节：[Agent 的本质](../chapters/round-01/01-agent-fundamentals/lesson.md)、[记忆与知识工程](../chapters/round-01/03-memory-knowledge/lesson.md)、[工具与能力工程](../chapters/round-01/04-tools-capabilities/lesson.md)、[规划与任务编排](../chapters/round-01/05-planning-orchestration/lesson.md)、[Harness 工程](../chapters/round-01/07-harness-engineering/lesson.md)、[Coding Agent 与通用 Agent](../chapters/round-01/08-coding-general-agents/lesson.md)、[多 Agent 协作](../chapters/round-01/13-multi-agent-collaboration/lesson.md)、[Agent 系统工程](../chapters/round-01/14-agent-system-engineering/lesson.md)

## 智工相济

- 分类：智能与确定性
- 原则：智能适合开放问题的动态求解，工程落实明确规则并治理不确定性。区分设计态约束与运行态决策；确定性不等于正确性。领域内自治其责，领域间契约相连。
- 实践：明确的业务计算、状态、预算、授权和不变量由工程落实；外部操作超时通过权威状态与幂等契约恢复，而非猜测。认知深化见第四章第9题学习复盘。 以系统不变量守住授权、权威定义及业务状态，控制共同失效、重试放大与重大风险；见[可靠智能与工程治理](../chapters/round-03/r03-11-reliability-governance/lesson.md)。
- 关联章节：[Agent 的本质](../chapters/round-01/01-agent-fundamentals/lesson.md)、[上下文工程](../chapters/round-01/02-context-engineering/lesson.md)、[工具与能力工程](../chapters/round-01/04-tools-capabilities/lesson.md)、[规划与任务编排](../chapters/round-01/05-planning-orchestration/lesson.md)、[反思与自我纠正](../chapters/round-01/06-reflection-correction/lesson.md)、[Harness 工程](../chapters/round-01/07-harness-engineering/lesson.md)、[Coding Agent 与通用 Agent](../chapters/round-01/08-coding-general-agents/lesson.md)、[模型训练与能力边界](../chapters/round-01/11-model-training-boundaries/lesson.md)、[多 Agent 协作](../chapters/round-01/13-multi-agent-collaboration/lesson.md)、[Agent 系统工程](../chapters/round-01/14-agent-system-engineering/lesson.md)

## 少而充分

- 分类：认知资源
- 原则：信息供给应围绕当前任务，按相关性、时机、权限与预算进行选择。 知有所止：信息获取、处理和决策延迟均有成本；按目标、风险、时效及预期信息价值获取最小充分证据，强制约束不得因成本而省略。
- 实践：分析单一指标时，不必加载完整指标字典。
- 关联章节：[上下文工程](../chapters/round-01/02-context-engineering/lesson.md)、[记忆与知识工程](../chapters/round-01/03-memory-knowledge/lesson.md)、[工具与能力工程](../chapters/round-01/04-tools-capabilities/lesson.md)、[Agent 系统工程](../chapters/round-01/14-agent-system-engineering/lesson.md)、[原理精研 · Agent 的本质与智能边界](../chapters/round-02/r02-01-agent-fundamentals/lesson.md)


## 闭环迭代

- 分类：反馈控制
- 原则：行动后观察结果、检查证据、调整下一步，并依据验收条件停止。
- 实践：代码修改后的测试结果应驱动下一步，而不是把执行成功等同于任务成功。
- 关联章节：[Agent 的本质](../chapters/round-01/01-agent-fundamentals/lesson.md)、[上下文工程](../chapters/round-01/02-context-engineering/lesson.md)、[工具与能力工程](../chapters/round-01/04-tools-capabilities/lesson.md)、[规划与任务编排](../chapters/round-01/05-planning-orchestration/lesson.md)、[反思与自我纠正](../chapters/round-01/06-reflection-correction/lesson.md)、[Harness 工程](../chapters/round-01/07-harness-engineering/lesson.md)、[Coding Agent 与通用 Agent](../chapters/round-01/08-coding-general-agents/lesson.md)、[Agent 评估工程](../chapters/round-01/10-evaluation-engineering/lesson.md)、[Agent 持续进化](../chapters/round-01/12-agent-evolution/lesson.md)、[Agent 系统工程](../chapters/round-01/14-agent-system-engineering/lesson.md)

## 事实有据

- 分类：知识治理
- 原则：记忆有择，知识有界；记录来源、适用范围、版本和业务有效期，以真实任务验证价值。
- 实践：解释历史报表时按业务有效期及任务口径选择版本；Git 记录历史不等于业务生效时间，明确标识优先精确检索，按证据引入语义或关系检索。
- 关联章节：[记忆与知识工程](../chapters/round-01/03-memory-knowledge/lesson.md)、[工具与能力工程](../chapters/round-01/04-tools-capabilities/lesson.md)、[反思与自我纠正](../chapters/round-01/06-reflection-correction/lesson.md)、[Agent 评估工程](../chapters/round-01/10-evaluation-engineering/lesson.md)、[Agent 持续进化](../chapters/round-01/12-agent-evolution/lesson.md)、[多 Agent 协作](../chapters/round-01/13-multi-agent-collaboration/lesson.md)、[Agent 系统工程](../chapters/round-01/14-agent-system-engineering/lesson.md)

## 接口有契

- 分类：能力工程
- 原则：能力组织以业务域为纲、供给以权威系统为源、表达以消费者需求为本。以任务决定粒度，明确输入、输出、错误与权限；发现、加载与授权分别处理。
- 实践：高风险业务操作使用受控领域工具，探索性任务采用合适的通用执行器。协议转换不替代能力语义；Skill 或工具目录可按需供给能力，均不替代授权。认知深化见第四章第8题学习复盘。
- 关联章节：[工具与能力工程](../chapters/round-01/04-tools-capabilities/lesson.md)、[Coding Agent 与通用 Agent](../chapters/round-01/08-coding-general-agents/lesson.md)、[多 Agent 协作](../chapters/round-01/13-multi-agent-collaboration/lesson.md)、[Agent 系统工程](../chapters/round-01/14-agent-system-engineering/lesson.md)

## 以终为始

- 分类：目标控制
- 原则：先确定目标与验收条件，允许依据证据改变路径，不擅自变更目标或授权。
- 实践：Coding Agent 发现真正问题在其他文件时调整计划，超出授权范围重新确认。 将目标、认知、能力、证据形成可追溯契约，以验证和业务确认分别检验；见[智能系统工程总论](../chapters/round-03/r03-12-intelligent-system-engineering/lesson.md)。
- 关联章节：[规划与任务编排](../chapters/round-01/05-planning-orchestration/lesson.md)、[Agent 评估工程](../chapters/round-01/10-evaluation-engineering/lesson.md)、[Agent 系统工程](../chapters/round-01/14-agent-system-engineering/lesson.md)

## 依赖为序

- 分类：任务编排
- 原则：任务分解之后识别真实依赖及资源冲突，独立任务可并行，关注关键路径。
- 实践：确定统计口径后并行获取收入、成本和费用，再计算贡献。
- 关联章节：[规划与任务编排](../chapters/round-01/05-planning-orchestration/lesson.md)

## 以态驭行

- 分类：运行控制
- 原则：计划由智能提出，任务状态、权限、预算、停止条件由工程系统维护；宏观有序，微观自主。
- 实践：确定性工作流组织交付阶段，动态编排阶段内部任务，局部 Agent Loop 解决不确定性。
- 关联章节：[工具与能力工程](../chapters/round-01/04-tools-capabilities/lesson.md)、[规划与任务编排](../chapters/round-01/05-planning-orchestration/lesson.md)、[反思与自我纠正](../chapters/round-01/06-reflection-correction/lesson.md)、[Harness 工程](../chapters/round-01/07-harness-engineering/lesson.md)、[交互与长时任务](../chapters/round-01/09-interaction-long-running/lesson.md)

## 资产与视图

- 分类：认知工程
- 原则：知识与记忆是认知资产，上下文是认知视图。资产独立治理，视图按需构建。可访问不等于已供给，资产不等于访问接口；任务状态变化应驱动视图更新。
- 实践：企业指标口径独立版本治理，Agent 按任务和有效期加载所需口径，而非把全部知识直接注入模型。
- 关联章节：[上下文工程](../chapters/round-01/02-context-engineering/lesson.md)、[记忆与知识工程](../chapters/round-01/03-memory-knowledge/lesson.md)、[Harness 工程](../chapters/round-01/07-harness-engineering/lesson.md)、[Coding Agent 与通用 Agent](../chapters/round-01/08-coding-general-agents/lesson.md)、[多 Agent 协作](../chapters/round-01/13-multi-agent-collaboration/lesson.md)、[Agent 系统工程](../chapters/round-01/14-agent-system-engineering/lesson.md)
- 讨论来源：[问道001](../inquiries/001-context-memory-knowledge/discussion.md)

## 由表及里

- 分类：系统性反思
- 原则：从结果追溯过程、认知与系统缺陷，以证据定位真实根因，在问题所在层次进行纠正。
- 实践：利润分析错误分别检查计算工具、语义映射、指标口径及 Harness，而不是一律修改提示词。
- 关联章节：[反思与自我纠正](../chapters/round-01/06-reflection-correction/lesson.md)、[模型训练与能力边界](../chapters/round-01/11-model-training-boundaries/lesson.md)、[Agent 持续进化](../chapters/round-01/12-agent-evolution/lesson.md)、[Agent 系统工程](../chapters/round-01/14-agent-system-engineering/lesson.md)

## 过而能学

- 分类：经验验证
- 原则：反思形成的经验先作为候选，经审核、复测和后续复用效果评估后再纳入长期资产；反思受预算与停止条件约束。
- 实践：Coding Agent 的失败经验形成 Skill 变更，必须通过回归测试及后续任务评估，避免固化未经验证的规则。
- 关联章节：[反思与自我纠正](../chapters/round-01/06-reflection-correction/lesson.md)、[Agent 评估工程](../chapters/round-01/10-evaluation-engineering/lesson.md)、[Agent 持续进化](../chapters/round-01/12-agent-evolution/lesson.md)

## 环境可读

- 分类：智能运行环境
- 原则：让工程知识、工作资产与约束易于 Agent 理解、操作和验证；运行机制与环境共同决定表现。
- 实践：AGENTS.md、领域文档、Workspace、测试和 CI 作为可读可验证工程资产。
- 关联章节：[Harness 工程](../chapters/round-01/07-harness-engineering/lesson.md)、[Coding Agent 与通用 Agent](../chapters/round-01/08-coding-general-agents/lesson.md)

## 随智而简

- 分类：动态极简工程
- 原则：区分长期业务约束和阶段性模型补偿；以重新测评证明可删除机制，保留必要授权及验收边界。
- 实践：模型升级后评测任务拆分、反思与压缩策略，不盲目保留或删除。
- 关联章节：[Harness 工程](../chapters/round-01/07-harness-engineering/lesson.md)、[模型训练与能力边界](../chapters/round-01/11-model-training-boundaries/lesson.md)、[Agent 持续进化](../chapters/round-01/12-agent-evolution/lesson.md)、[Agent 系统工程](../chapters/round-01/14-agent-system-engineering/lesson.md)、[模型智能与推理原理](../chapters/round-02/r02-02-model-intelligence/lesson.md)

## 通专相成

- 分类：能力组合
- 原则：通用运行机制承载灵活组合，领域能力保证稳定业务契约。确定性逻辑固化，探索性逻辑受控动态执行。
- 实践：财务 Agent 用领域工具保障正式指标计算，用受控代码完成临时分析和报告，不为架构形式额外拆分 Agent。
- 关联章节：[Harness 工程](../chapters/round-01/07-harness-engineering/lesson.md)、[Coding Agent 与通用 Agent](../chapters/round-01/08-coding-general-agents/lesson.md)、[多 Agent 协作](../chapters/round-01/13-multi-agent-collaboration/lesson.md)

## 宪章与制度

- 分类：使命与运行控制
- 原则：系统提示词以精简、稳定的方式表达使命与基本行为原则；知识方法独立供给，安全权限及确定性业务约束由工程落实，实际表现由评估检验。
- 实践：业务 Agent 的系统提示词定义服务范围、核心判断标准及行为方向；领域口径、计算、授权与验收交给相应能力及确定性机制，依据真实任务评测优化。
- 关联章节：[Agent 的本质](../chapters/round-01/01-agent-fundamentals/lesson.md)、[上下文工程](../chapters/round-01/02-context-engineering/lesson.md)、[Harness 工程](../chapters/round-01/07-harness-engineering/lesson.md)
- 讨论来源：[问道002](../inquiries/002-agent-soul-system-prompt/discussion.md)

## 交运分离

- 分类：持久化运行
- 原则：交互连接、任务运行与执行环境独立管理，以运行状态和外部真实事实维持任务连续性。
- 实践：SSE 断线只恢复事件；Worker 崩溃按检查点、幂等键与业务状态恢复；审批持久等待。
- 关联章节：[交互与长时任务](../chapters/round-01/09-interaction-long-running/lesson.md)

## 以值立尺

- 分类：价值与评价
- 原则：先定义真实价值与验收标准，再选择度量方式；必要业务及安全边界不可被高分补偿，度量不可代替价值。
- 实践：预约测评核对真实订单状态；设置权限门禁后比较质量、效率及成本，留出测试防止过拟合指标。
- 关联章节：[Agent 评估工程](../chapters/round-01/10-evaluation-engineering/lesson.md)、[Agent 系统工程](../chapters/round-01/14-agent-system-engineering/lesson.md)、[模型智能与推理原理](../chapters/round-02/r02-02-model-intelligence/lesson.md)

## 分合有度

- 分类：组织与系统复杂度
- 原则：以共同目标决定分工，分以降低局部复杂，合以创造整体价值；协作增益须超过协调损耗，逻辑分离不等于物理拆分。
- 实践：从单 Agent 与能力组合起步，需要独立认知、任务或跨系统互操作才增加主体；以任务契约、独立证据及端到端测评检验整体收益。
- 关联章节：[多 Agent 协作](../chapters/round-01/13-multi-agent-collaboration/lesson.md)、[Agent 系统工程](../chapters/round-01/14-agent-system-engineering/lesson.md)

## 善假与化境

- 分类：智能系统设计
- 原则：增强主体、扩展外部能力与重构求解环境均可创造任务价值；区分结构性职责与补偿性机制，以证据决定实现及复杂度。
- 实践：稳定业务语义降低取数推断成本；用对照与消融检查实际收益。
- 关联章节：[智能的本质与系统边界](../chapters/round-03/r03-01-intelligence-system-boundaries/lesson.md)

## 因事择形

- 分类：认识体系设计
- 原则：根据任务需要的区别选择充分表示，明确本体承诺、权威规则、时间与证据；不以信息规模代替充分性。
- 实践：以同表示不同目标的反例检查信息丢失；核对宽竖表语义等价、双时态复现与竞争性解释。
- 关联章节：[世界、语言与认知](../chapters/round-03/r03-02-world-language-cognition/lesson.md)


## 授智有界

- 分类：自主智能治理
- 原则：求解自由、现实行动权力与目标主权分离；软目标在授权和硬约束可行域内优化；执行者不得自行修改验收或使命。
- 实践：隔离开发探索、生产权限门禁、独立结果验收；构造规格投机、目标误泛化及撤销授权反例。
- 关联章节：[目标、价值与自主性](../chapters/round-03/r03-03-goals-value-autonomy/lesson.md)

## 因事布势

- 分类：系统性工程
- 原则：以整体价值判断要素组合，依据真实任务依赖、变化边界与协调成本配置智能主体；警惕局部最优、拥塞外部性、复杂性转移及强化反馈。
- 实践：固定条件对比单主体与多主体端到端表现，验证语义契约、资源预算、故障传播及长期演进成本。
- 关联章节：[系统性思维与复杂性](../chapters/round-03/r03-04-systems-thinking-complexity/lesson.md)

## 因偏施治

- 分类：反馈控制与可靠性
- 原则：区分偏差生成机制与反馈延迟，依据真实证据选择适度且合法的纠正行动；以结构吸收无关变化，以智能处理必要变化。
- 实践：关联操作与反馈版本、状态及证据；分别处理等待、故障、未知、语义冲突和缺少授权，验证过程安全与端到端结果。
- 关联章节：[控制、反馈与不确定性](../chapters/round-03/r03-05-control-feedback-uncertainty/lesson.md)

## 因值定界

- 分类：智能组织
- 原则：能力差异与整体净收益决定分工边界；以独立证据、任务契约及合法治理组织自治。
- 实践：比较单 Agent、Skill、子主体与独立服务的端到端价值，不以角色数量衡量能力。
- 关联章节：[智能的分工、协作与制衡](../chapters/round-03/r03-06-division-collaboration-governance/lesson.md)

## 辨时识变

- 分类：长期智能与记忆治理
- 原则：历史事实、当前认知、任务状态与前瞻意图具不同时间语义；继承有效认识、核验当前授权、保留证据修订关系。
- 实践：时态查询、事件恢复、幂等副作用、意图契约与跨任务评价。
- 关联章节：[时间、记忆与认知连续性](../chapters/round-03/r03-07-time-memory-continuity/lesson.md)

## 择善而进

- 分类：持续进化
- 原则：认识偏差、提出候选、独立检验、保留有效变化；学习速度不等于发布速度，平均收益不能替代硬约束。
- 实践：证据、迁移、回归与治理门禁，保留基准与回退。
- 关联章节：[经验、元认知与持续进化](../chapters/round-03/r03-08-experience-metacognition-evolution/lesson.md)

## 先度其尺

- 分类：证据与评价工程
- 原则：正确性不是一次答案命中；测量须具有效度，评价器与数据本身也需要验证，比较须区分任务分布、效应和不确定性。
- 实践：以权威真值、可复核证据、分层配对、反例、独立保留集和门禁指导能力演进。硬约束内再比较质量与成本。
- 关联章节：[真理、证据与智能评估](../chapters/round-03/r03-09-truth-evidence-evaluation/lesson.md)

## 因境成形与智工相济

- 分类：智能原生架构
- 原则：以业务问题决定结构，分离易变实现与稳定能力契约；让智能处理开放判断，让确定性工程守护权威事实及约束。
- 实践：以真实任务权衡架构形态、认知负荷、复用与成本；统一公共运行秩序而不强制统一领域策略；保留ADR和反证条件，受控渐进。
- 关联章节：[智能原生架构与设计哲学](../chapters/round-03/r03-10-ai-native-architecture-design/lesson.md)

## 真宜善相济

- 分类：工程判断与价值
- 原则：科学规律、工程适切性与价值正当性相互约束，不以技术可行推出任务值得做。
- 实践：用真实任务、约束、全生命周期成本及风险证据选择适宜方案，并识别利益相关者与责任边界；将抽象规律迁移回具体实践，不机械套用方法。
- 关联章节：[智能系统工程总论](../chapters/round-03/r03-12-intelligent-system-engineering/lesson.md)、[工程哲学与知行之道](../chapters/round-03/r03-13-engineering-philosophy/lesson.md)
