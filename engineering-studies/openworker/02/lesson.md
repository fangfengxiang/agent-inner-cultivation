# 为什么需要 Agent Harness 工程

Why Agent Harness Engineering · 原课第 02 讲 · 约 8 分钟

> 阅读边界：本讲遵循原课公开目录及可核实案例，中文讲解与图解为独立伴读；尚未取得原视频逐段字幕，不能确认讲师逐句话语或画面顺序。源码以 5cc16c23c8dd9f196f26d341b825fac956fc9e7a 为基线，非声称与录课版本完全一致。示例轨迹不冒充模型实测。

## 从文件整理器换到其他 Agent

原课公开梗概将 Coding Agent 与客户支持 Agent 对照，说明应用的主要差异落在指令与工具上。延续第一讲的例子：文件整理器读取文件后安排归类；Coding Agent 读取代码、编辑并测试；客服 Agent 理解问题、查工单，并在政策允许时修改状态。这三套系统不应共用同一批写权限，但它们都要把模型提出的请求变成真正的行动，接收结果并决定接下来做什么。

![三类不同应用共享模型工具反馈机制，并非共享权限](diagrams/01-three-agents.svg)

| 文件整理 | 编程助手 | 客户支持 |
| --- | --- | --- |
| 目标：分类文件 | 目标：实现需求、修复问题 | 目标：解决客户问题 |
| 观察：路径与内容 | 观察：代码、测试与日志 | 观察：订单、工单、政策 |
| 工具：list、read、move | 工具：read、edit、test | 工具：查询、转交、修改状态 |
| 完成：文件实际状态 | 完成：代码变更、测试证据 | 完成：工单达成允许状态 |
| 边界：限定目录 | 边界：代码库、命令执行权限 | 边界：客服授权、隐私与业务规则 |

这里使用的是三类应用的教学示例，而非讲师在视频中逐项给出的工具列表。工具名称和对象会变化，但抽出它们的形状，就会看到一种共通机制：提供指令和工具描述，模型产生选择，执行器按契约处理，返回观察，再让模型决定。

## 什么发生了变化，什么不必重做？

如果每开发一个 Agent 都重新实现模型 SDK 适配、函数调用协议、流式回执、工具调度、会话恢复、取消、审批，一旦多个应用上线，这些共性代码便会重复出现。而且错误也会重复：一次重连导致动作再次执行、模型结果无法与调用对应、超额执行仍不停止。

Harness 工程的价值在于把通用运行能力变成可复用的基础，让产品开发者关注自己的应用。它不是建立一个能够代替所有业务设计的万能 Agent。若业务要求财务口径一致或退款额度限制，只有业务方能提供权威定义与可执行策略。

通过一个小对照来理解：

- 从 files.read_file 换成 tickets.lookup，工具的输入与输出结构、权限范围、错误契约都要改。
- 从整理策略换到客服政策，业务指令必须改。客服不能以文件分类的语义处理退款。
- 从一轮对话进入下一轮工具反馈，通用调用机制可以不改。
- 从允许用户移动一份文件换到允许退款，审批展示形态可以复用，政策和授权事实必须重新配置。

因此“主要改指令和工具”是对 Agent 应用共性的概括，而不是说所有行业任务都能用同一套部署、安全和记忆配置。选模型、权限、资源、持久化、恢复、业务完成条件仍需要根据应用决定。

## OpenWorker 的边界如何划分

OpenWorker SDK 的 README 将界面、认证、会话归属与选择模型/工具/政策的职责交给应用。它自己处理模型调用、Agent loop、批准流程和持久化会话等运行机制。固定版本 README 明确一个 Rust 引擎支撑两个 SDK：TypeScript 管理子进程，Rust 可以嵌入进程；浏览器前端通过服务器 API 或桌面 IPC 接入。现有 OpenWorker Desktop App 仍有独立 Python 引擎，不要将二者误写成完全相同的实现。

![固定版本 README 的逻辑架构，非 crate 依赖或物理部署图](diagrams/02-architecture.svg)

| 职责 | 应用拥有 | Harness 提供 |
| --- | --- | --- |
| 产品 | UI、用户认证、任务交互 | 流式事件、执行状态 |
| 领域 | 指令、工具实现、业务规则 | 工具注册、模型工具循环 |
| 运行 | 选择模型、授权及预算 | 模型适配、限制执行、取消 |
| 状态 | 用户/会话归属、业务事实 | 持久化会话、恢复控制 |
| 安全 | 制定策略和实际数据边界 | 审批编排、Guardrails、配置隔离 |
| 运维 | 选择是否独立部署 | SDK 进程形态、服务形态与可选观测 |

注意这种分工不是一条物理部署命令。应用回调仍然以应用权限执行，工作目录并不自动等同操作系统沙箱。运行进程与业务应用分离也不能自动接管应用自身的数据授权。安全控制必须落在真正拥有数据和动作权限的位置。

## 看同一个 SDK 接口如何连接不同业务

第一讲真实整理器有 registerTools、createAgent、newSession 和 send。第二讲将这些接口分为两部分看：

```javascript
// 应用变化点（教学伪代码）
await harness.registerTools(domainToolGroup);
const agent = harness.createAgent({
  name: domainAgentVersion,
  instructions: domainInstructions,
  defaultModel: model,
  tools: allowedToolNames,
  approvals: domainApprovals
});
// 共通生命周期
const session = await agent.newSession(sessionOptions);
const stream = (await session.send(task)).events();
```

上面是对真实 SDK 生命周期的抽象，变量和业务工具并非上游已提供的客服或财务插件。createAgent 的 definitions 在持久状态下具有不可变契约；修改指令/工具/审批要使用新的 Agent 名称，而不是悄悄修改旧定义后让历史会话按未知规则恢复。

举个反例：一个读取代码的 Agent 不能因为系统里还有退款工具就自动发现该工具。应用在注册工具后还需要通过 agent.tools 指定暴露给该 Agent 的能力。注册与授权又不是一回事：工具内必须检查调用者身份及操作对象，Harness 的批准只说明本次请求满足相应授权流程，不能替代领域权限。

![变化点与稳定点；工具接口、业务权限与运行机制是不同边界](diagrams/03-boundary.svg)

## 何时值得用 Harness，何时不值得引入？

这段为本站工程补充。假如需求只是对一段文本分类再返回标签，一次模型调用已足够；如果流程固定为导入、确定性校验、计算和写入，普通工作流可能更易验证。只有当模型需要根据中间结果选择行动、会话需要连续、工具结果可能改变后续路线时，通用 Harness 带来的价值才显著。

采用 Harness 也有成本：要理解 SDK 生命周期、处理版本兼容、状态恢复及部署；额外模型轮次会增加延迟。更好的问题不是“我能不能所有应用都用 Harness”，而是“哪些运行职责已经反复出现，值得共享契约，同时不泄漏业务耦合？”

从医疗财务 Agent 的场景看，用户希望既能用语义层取指标，也能执行受控 SQL。Harness 可以帮助组织取数工具调用和反馈，不能凭空发现指标最新定义，也不应决定什么叫税前利润。语义层、取数约束、权限过滤、数据依赖与确定性计算仍是业务领域内部的职责。这里是本站迁移示例，不是原课案例。

## 参考资料

- [原课程](https://www.deeplearning.ai/courses/agent-harness-engineering) · [官方发布公告](https://community.deeplearning.ai/t/new-course-agent-harness-engineering-build-an-agent-by-wrapping-an-llm-with-a-harness/896782) · [公开课程梗概（第三方）](https://readcopilot.ionichina.com/articles/73724)
- [SDK README](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/harness/README.md)：逻辑架构、应用职责、不同 SDK 的接入与示例。
- [SDK 集成契约](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/skills/openworker-harness-builder/references/sdk.md)。
- [整理器 organizer.mjs](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/skills/openworker-harness-builder/assets/local-script/organizer.mjs)：相同生命周期如何服务实际领域工具。
- [研读设计与证据边界](../course-design.md)。
