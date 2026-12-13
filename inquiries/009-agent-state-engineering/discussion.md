# 智能体状态工程：从运行状态到持久化智能

- 日期：2026-12-13
- 阶段：研习篇 · 跨章问道
- 关联章节：01-agent-fundamentals、02-context-engineering、03-memory-knowledge、05-planning-orchestration、07-harness-engineering、09-interaction-long-running、13-multi-agent-collaboration、14-agent-system-engineering、r02-01-agent-fundamentals
- 回顾阶段：研习篇第05、07、09、10、12章及会通篇
- 状态：专题教学整理，尚未作答
- 摘要：从时间与连续性出发，研究运行状态、传统状态机、Loop、Runtime、所有权、持久化、并发、恢复及渐进式设计。

## 学习者提问（整理稿）

> 在具有动态决策、持续交互及自主行动能力的 Agent 系统中，应该如何理解和建设运行状态管理体系？从第一性原理出发，研究状态的本质、分类、生命周期、所有权、一致性、持久化及恢复机制，辨析 Agent State 与传统业务状态机、任务状态、工作流状态、上下文及记忆之间的关系。进一步研究状态如何连接 Agent Loop、Agent Runtime 与 Harness，如何支持长时任务、异步执行、并发协作、人工介入以及故障恢复。最终形成一套能够适应模型智能演进、兼顾自主性与确定性、简单可维护且可渐进建设的智能体状态工程方法论。

## 学习目标

能够辨析不同状态的权威及生命周期，设计可恢复的最小 Run 模型及写入协议，从故障反推必须持久化的信息，判断何时复用现有 SDK、何时需要持久执行引擎。关联问道008，不将状态工程理解成单独新服务。

## 01｜状态的本质：时间与连续性

![状态连接过去、现在与未来](diagrams/01-state-time.svg)

状态是系统在某一时刻具有的、会影响后续行为的信息。收到“同意，继续执行”，没有待审批事项、任务身份与进度就无法正确理解。状态转移可抽象为 S(t+1)=F(S(t),E(t))；在经典 AI 中还须区分环境状态 s、观测 o、信念 b、行动 a。状态是对目标相关历史的选择性表示，不是所有过去信息；并非任何字段集合都满足严格马尔可夫充分性。无状态 HTTP 接口并不意味着系统无需持久状态。目标工程研究为何而行；状态工程研究如何使目标、认知与行动在时间中连续。课程工作定义：智能体状态工程是围绕运行事实、认知条件与目标进度进行建模、所有权划分、可信转移、持久化及恢复的工程实践，不是行业标准新名词。

## 02｜六类状态与权威来源

![状态的权威与投影](diagrams/02-state-domains.svg)

World State：真实外部状态由业务系统、工作空间等拥有；Agent 保存带来源、观测时间、版本的证据或引用，不复制成第二权威。Belief State：智能体关于世界的假设、估计及置信条件，未验证不能提升为事实。Goal State：目标契约版本、验收证据、目标达成情况；可结合问道008，目标修订需授权。Task State：计划工作单元、依赖、进度与验收；动态计划可修订。Execution State：Run 生命周期、调用身份、待处理操作、预算、租约、审批及恢复点，Runtime 维护。Session State：交互历史、用户与会话身份及运行关联；不等于单次 Run。六类是逻辑视角，不是六个独立服务。Context 是本次模型输入投影；Memory 是经选择供未来任务使用的历史知识或经验；Checkpoint 是约定边界的可恢复记录；Event 是发生过的事实；Artifact 是产物或证据；KV cache 属可重建计算缓存，不是业务真值。

## 03｜传统状态机没有失效

![动态决策与确定性状态转移](diagrams/03-state-machine.svg)

有限状态机可用 S、E、转移函数 δ 表达；扩展状态机、状态图还支持数据、守卫条件、层次和并行状态。W3C SCXML 是标准例证。传统订单状态机限定 pending→paid 等合法转换；工作流可包含分支、循环和动态任务，并非一概静态线性。Agent 特殊之处是下一行动和任务分解可能由模型动态提出，语义认知也可能修订。正确架构是动态规划空间嵌入确定性控制边界：状态机管理 Run 生命周期及工具副作用协议；模型提出动作和认知更新，Runtime 验证授权、前提、版本与真实结果，提交状态变更。不要将每个思考步骤建模为枚举，不让模型直接把业务订单改为 paid。生命周期可用 queued/running/waiting/succeeded/failed/cancelled；等待原因单列 approval/tool/timer/blocked，retry 是策略与 attempt，不必扩大状态枚举。取消请求与已取消区分；已执行的外部副作用不会因取消自动撤销。

## 04｜Agent Loop、Runtime 与 Harness

![Loop 与 Runtime 的关系](diagrams/04-runtime-loop.svg)

Loop 是执行逻辑：根据目标和当前状态构建输入→模型提出决策→受控执行→记录结果→评估目标与下一步。Runtime 是承载该逻辑的运行机制：调度、会话/Run 身份、状态提交、工具生命周期、并发、预算、暂停恢复、事件推送。Harness 是更广泛的工程体系，还包括工具契约、沙盒、验证器、知识供给和环境侧规则；各产品用词可能重叠。状态是 Loop 的输入与输出，也是 Runtime 的控制依据。每次迭代未必等于一次模型调用：并行工具可在一个 turn 中完成；检查点是安全提交边界，不是每个 token 都写库。SSE 是观察运行的投影而不是运行本身，断线不应隐式取消 Run。

## 05｜状态建模：身份、所有权与生命周期

![运行对象的身份与生命周期](diagrams/05-identity.svg)

从真实恢复问题反推数据，而非把所有变量放进 state JSON。Session 可包含多个 Run；Goal 是目标身份及版本，长期目标可跨 Run；Task 是可选工作单元；Step/Invocation 是一次模型或工具调用的身份与尝试；Checkpoint 是可恢复边界；Event 是运行事实；Approval 绑定调用参数摘要、版本、主体、有效期；Artifact 绑定产物来源与版本。简单一次任务可合并 Goal、Task 与 Run 的物理存储，不强制建立全部表。状态字段至少说明 owner、scope、source、version、lifetime、merge、sensitivity、recovery。认知假设可撤回；任务进度须有证据；预算、权限、状态机由可信代码维护。模型可提出结构化 patch，必须通过白名单、类型、版本及业务校验，禁止任意覆盖状态。

## 06｜存储策略：先选权威，再选介质

![状态优先的最小持久化架构](diagrams/06-storage.svg)

MVP 采用 PostgreSQL run 当前状态（权威）+ append-only 运行事件（审计与流式投影）+ action_invocation（副作用账本）。单事务更新 run version、event sequence 与 invocation；此为状态优先的混合模式，并不等同完整 Event Sourcing。若依赖历史重建，事件须完整表达所有状态转移并有版本化 reducer，事件流才是权威，快照为优化。JSONB 适合可演化的小型结构化认知/计划，关键索引、生命周期、版本、租约和唯一键宜明确列。大文件、查询结果、代码产物放对象存储/工作空间，引用需校验权限、版本与哈希；Redis 可做缓存、限流、短期协调，不自动成为持久状态权威；消息系统只做分发/唤醒，使用事务 outbox 或轮询避免双写丢失。日志与 Trace 辅助诊断，不天然是恢复账本。状态过期、脱敏、密钥引用、租户隔离、保留策略与 schema migration 从设计起纳入。

## 07｜最小运行状态与更新契约

教学样例见 models/run-state.json 与 models/schema.sql。状态需包含目标版本、run_id、version、状态、待处理调用与观测引用、验收证据、预算、恢复边界。read → decide → validate → commit(expected_version, events)；CAS 或行锁确保同一 Run 的冲突写入不会静默覆盖。状态提交和事件写入同事务；seq 在同一 Run 内递增，不依赖全局时钟排序。重试仍需幂等键；不同并行分支采用各自调用/任务记录，由可信 reducer 合并；有冲突的计划与事实不得简单 last-write-wins。分布式 Worker 以 lease + fencing epoch 防止过期持有者继续提交；外部工具也需自身支持幂等或权限/版本校验，数据库 fencing 不会自动保护外部系统。

## 08｜崩溃恢复：恢复状态不等于重做动作

![外部成功但响应未提交的恢复](diagrams/07-recovery.svg)

设 Agent 请求创建一张经营异常工单，业务系统已成功但 Worker 在保存工具响应前崩溃。正确协议：先持久化调用意图及稳定业务幂等键，随后执行外部动作；恢复发现结果未知时优先按键核对权威系统，已成功则补录事实，确认未执行且可安全重试才重试；工具不支持可靠查询/幂等时保留 unknown，暂停并人工对账，不能假定失败。事务 outbox 能避免数据库与消息双写丢失，不能单独保证任意外部动作恰好一次。恢复点粒度由副作用、恢复成本与 RPO/RTO 决定。模型非确定性输出若参与历史决策，应记录已接受的结构化决策、工具输入输出和版本；重放状态转移不应重新调用模型来猜历史，不应重发外部动作。回放、恢复、重试、补偿、重新规划是五个不同操作。

## 09｜并发与人工介入：状态的因果关系

![并行调用与安全汇合](diagrams/08-concurrency.svg)

一个 Agent 可以并发获取收入、成本和客流。每个调用独立身份及结果，汇合时检查同一数据期间和口径版本；任一结果失败可单独重试，不将全部结果清空。共享状态使用显式 reducer/合并规则，互斥业务操作由权威系统事务保障。审批暂停应持久化待决动作、参数指纹、授权范围及过期时间，释放非必要资源；恢复时检查审批是否仍适用于当前目标/状态，必要时重审。取消需要停止新动作、通知运行中的执行器、核查已提交副作用并按授权补偿，不等同进程 kill。多 Agent 之间共享的是有来源的事实、任务契约或消息，不随意共享可变整块上下文；明确 owner、版本和并发语义。

## 10｜业界四条路线与可迁移思想

LangGraph Persistence：按 thread 保存图执行检查点，支持恢复及历史状态操作；并行步骤失败时可复用已持久的成功写入。Google ADK State/Session：事件关联 state delta 与会话服务，支持不同作用域键（app:/user:/temp: 等，语言/版本细节以文档为准）；临时状态不能假设可跨调用恢复。OpenAI Agents SDK：Session 用于会话历史，RunState 用于序列化和恢复暂停运行；文档特别提醒有已执行标记却无已提交输出时核对外部结果，不凭标记判定成功。Temporal：以持久 Event History 和确定性工作流重放恢复，LLM/工具等非确定性或副作用操作置于 Activity 等受管边界，Activity 重试仍需幂等。Azure Durable Task 同样体现事件重放和确定性约束。各路线针对不同层次；不能认为 graph checkpoint 自动保证业务一致性，也不能用会话存储替代 durable execution。

## 11｜从极简 MVP 到可恢复平台

![渐进式状态工程](diagrams/09-evolution.svg)

阶段0：短时只读 Agent，内存状态 + 会话历史，明确进程故障会丢失运行；不需要额外状态服务。阶段1：有审批、异步、写操作时，Go Run Manager + PostgreSQL（run、event、invocation，必要时 approval）+ HTTP/SSE + 现有 Harness，先完成断线、重启、幂等恢复闭环。阶段2：分布式 Worker、租约/fencing、outbox、产物存储、事件重放、预算与调度、权限与审计；只在实际负载/故障要求出现时引入。阶段3：跨日复杂工作流、定时唤醒、多个子任务及恢复要求高时，对比 Temporal 等持久执行引擎与自建的维护成本；LangGraph/SDK 自带状态能力能满足则复用，不平行建设第二套权威状态。重要验收：崩溃注入、重复消息、旧 Worker 写入、并行冲突、审批过期、取消与副作用、旧 checkpoint schema、会话断线与恢复、权限隔离。

## 12｜回归系统性思维：状态是一种契约

状态不是为了让系统保存尽可能多的信息，而是为了让后续行动拥有足够、可信、可恢复的依据。目标提供方向，状态描述当前条件与进展，Loop 产生下一步决策，Runtime 控制演化，Harness 验证世界中的行动结果。模型变强可能减少计划文本及补偿性工作流，但不会让真实的外部状态、权限、执行证据和跨故障连续性自动消失。经典思想启发：“不积跬步，无以至千里。”——《荀子·劝学》。用于比喻长期任务依靠连续的、可验证的增量成果，不是将哲学经典等同分布式事务理论。课程原创点睛：智能可以自由选择路径，但状态必须如实记录已经走过的路。

## 本专题心法

- 以态续行：以必要、可信、可恢复的状态连接过去与未来。
- 各归其主：状态只有明确权威才可判断真伪。
- 智工分治：智能提议，可信工程校验并提交。
- 以事为据：事实与证据决定状态，不以自述代替。
- 未知不妄：未知副作用先核实，不盲目重试。
- 因需而简：从恢复目标选择最小存储与运行机制。

## 本专题点睛

> 智能可以自由选择路径，但状态必须如实记录已经走过的路。

## 开放研习问题

一个经营 Agent 正在创建异常工单，业务服务已完成创建，但模型工具调用结果尚未持久化时 Worker 崩溃。如何在不知道执行是否成功的情况下恢复任务？分别说明权威状态、调用账本、幂等键、目标验收与无法查询时的处理。再考虑未来模型智能趋近完美，哪些状态职责仍然必要？开放研习不计章节成绩。

## 参考资料及证据边界

- [W3C SCXML](https://www.w3.org/TR/scxml/)：状态图、事件、转移、条件及并行结构。
- [LangGraph Persistence](https://docs.langchain.com/oss/python/langgraph/persistence)：thread、checkpoint、pending writes、恢复机制。
- [Google ADK State](https://adk.dev/sessions/state/) 与 [Session](https://adk.dev/sessions/session/)：状态作用域、会话、事件及状态更新。
- [OpenAI Agents SDK RunState](https://openai.github.io/openai-agents-python/ref/run_state/) 与 [Sessions](https://openai.github.io/openai-agents-python/sessions/)：运行恢复与会话历史分离，未知外部副作用需核对。
- [Temporal Event History](https://docs.temporal.io/encyclopedia/event-history) 与 [Tasks](https://docs.temporal.io/tasks)：事件历史与工作流重放。
- [Azure Durable Orchestrations](https://learn.microsoft.com/en-us/azure/durable-task/common/durable-task-orchestrations)：持久化编排与重放。
- [Event Sourcing Pattern](https://learn.microsoft.com/azure/architecture/patterns/event-sourcing)：事件权威、快照、顺序、幂等、版本与投影。
- 课程前置：[Harness 工程](../../chapters/round-01/07-harness-engineering/lesson.md)、[交互与长时任务](../../chapters/round-01/09-interaction-long-running/lesson.md)、[Agent 的本质与智能边界](../../chapters/round-02/r02-01-agent-fundamentals/lesson.md)、[问道008](../008-goal-engineering/discussion.md)。

本次查阅公开官方文档相关段落，不声称完整源码审计或实际部署上述框架。课程模型、SQL 与案例为原创教学设计，未经过真实生产数据库、并发或故障注入验证。
