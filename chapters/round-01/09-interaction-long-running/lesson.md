# 第九章 · 交互与长时任务

> 认知筑基 · 实际课堂整理。保留原有12节结构、论证、示例、公式及心法；书面化整理，非逐字转录。交互组件重绘为静态 SVG，并保留模拟条件，不等同原交互。

## 01｜交互的本质

![交互的本质](diagrams/01.svg)

交互是两个主体交换信息并影响认知、决策或行动。聊天仅是表现形式。信息交互（提问、澄清）、任务交互（委托、进度、交付）、决策交互（确认、审批、干预）、事件交互（通知、唤醒、状态变化）。Coding Agent 开发功能时确认需求、汇报进度、提交测试报告、请求部署审批，都是交互。对话是交互的一种形式，任务才是长时协作的重要载体。

## 02｜从同步对话到异步任务

![从同步对话到异步任务](diagrams/02.svg)

同步请求适合简单查询与短计算；流式交互适合实时反馈；异步任务适合研究、开发、复杂报告；事件驱动适合审批、告警、定时与业务事件。异步任务可以同时使用 SSE 反馈，关闭网页不必停止任务。OpenAI Background Mode 提供异步响应及流式恢复机制。流式解决如何观察，异步解决如何运行。

## 03｜三个独立的生命周期

![三个独立的生命周期](diagrams/03.svg)

Connection 是当前网络连接；Run 是从任务提交到最终结束的一次运行；Sandbox / Worker 是具体计算环境。连接断开、执行环境更换、上下文压缩，都不应默认取消任务或丢失历史。通过状态和检查点保持连续性。连接可断，环境可换，任务可续。

## 04｜SSE：从文本流走向事件流

![SSE：从文本流走向事件流](diagrams/04.svg)

SSE 是基于 HTTP 的服务端到客户端事件推送机制。示例事件 run.started、task.started、message.delta、tool.started、tool.completed、artifact.created、approval.required、run.completed 是课程设计的契约，不是 SSE 标准事件名称。

```text
id: 42
event: task.completed
data: {"run_id":"run-123","task_id":"task-03","status":"succeeded"}
```

EventSource 支持命名事件、事件 ID、断线重连及 Last-Event-ID。历史持久化与重放由服务端实现，不是 SSE 自动保证的。用户需要进度、工具状态、决策依据、阶段结果、异常，而非未经整理的内部推理。文本流用于表达，事件流用于呈现运行事实。

## 05｜SSE、WebSocket 与其他通信机制

![SSE、WebSocket 与其他通信机制](diagrams/05.svg)

| 技术 | 用途 |
|---|---|
| HTTP | 请求响应、提交任务、审批 |
| SSE | 单向流式事件 |
| WebSocket | 双向实时通信、终端 |
| WebRTC | 实时音视频及数据 |
| Webhook | HTTP 事件回调 |
| 消息队列 | 系统间异步通信、调度 |

初期工作台采用 HTTP 命令 + SSE 进展反馈即可，不必提前引入全部协议与复杂消息设施。以交互需求决定通信协议，而非以协议决定架构。

## 06｜长时任务的领域模型

![长时任务的领域模型](diagrams/06.svg)

参考领域模型包含 Session（协作会话与历史）、Run（一次运行实例）、Task（工作单元）、Event（运行事实）、Approval（人工决策）、Checkpoint（恢复点）、Artifact（产物）。Task 表达工作，Run 表达一次执行；若任务支持重复运行，可独立建模 Task 定义与多个 Run。

```json
{"run_id":"run-001","session_id":"session-001","goal":"生成月度经营分析报告","status":"waiting_approval","checkpoint_id":"cp-005","last_event_seq":42,"pending_approval_id":"ap-001"}
```

运行事实由工程系统维护，而不是让模型每轮读取全部聊天记录推断。

## 07｜任务状态机与持久化执行

![任务状态机与持久化执行](diagrams/07.svg)

Queued、Running、Waiting、Retrying、Succeeded、Failed、Cancelled。暂时失败按策略重试，永久失败记录原因并停止，等待审批持久化并释放资源，主动取消停止后续动作并处理副作用，中断后结合检查点及业务真实状态恢复。Temporal Durable Execution 持久化进度、事件、等待条件。外部工具不天然恰好一次：订单创建成功后 Worker 崩溃，恢复必须核对幂等键和真实订单状态，不能盲目再创建。恢复运行不等于重新执行。

## 08｜断线重连与事件重放

![断线重连与事件重放](diagrams/08.svg)

课堂实验：服务端保存七个事件，依次为 run.started、task.started、收入 tool.completed、成本 tool.completed、task.completed、artifact.created、run.completed。客户端接收第 2 个事件后断线，服务端独立完成，重连补发 3–7。原滑块可选择第 1–6 个事件后断开。生产系统按递增事件游标读取缺失历史，再接续实时事件，客户端去重；超出保留期则恢复任务快照。OpenAI 后台响应流使用 sequence_number 与 starting_after 恢复流。客户端进度是运行事实的投影。

## 09｜Human-in-the-Loop：人在回路

![Human-in-the-Loop：人在回路](diagrams/09.svg)

Clarification 补足需求，Approval 授权具体动作，Review 审查成果，Intervention 暂停、修改或终止。以企业微信部署审批为例：持久化审批请求、待执行方案、任务状态，释放不必要的容器与模型资源；有效审批事件触发恢复。审批绑定操作、参数、版本、审批人和有效期，方案变化重新检查授权；低风险已授权动作无需等待。Temporal Signal 是持久化人工决策的参考。人在关键决策节点发挥作用。

## 10｜事件驱动：让 Agent 主动工作

![事件驱动：让 Agent 主动工作](diagrams/10.svg)

触发源包括用户指令、业务事件、定时触发。事件接入过滤、去重、检查授权后唤醒 Run，结果产生通知、交付或后续事件。案例：SRE 告警排障、财务数据上传后分析、GitLab 合并请求审查、经营日报、部署审批恢复。确定性事件系统感知变化，只在需要智能时调用模型。持续服务，不等于持续推理。

## 11｜真实工程实践与企业级工作台

![真实工程实践与企业级工作台](diagrams/11.svg)

OpenAI Background Mode 关注异步模型响应、状态与流式恢复；Anthropic 长任务 Harness 使用功能清单、进度文件、Git 与增量测试跨上下文窗口运行；Temporal Durable Execution 关注持久工作流、Activity、Timer、外部消息与恢复。它们互补，不等同于完整任务平台。

企业端到端交付案例：业务需求确认→产品 HTML 原型及 Markdown→Coding Agent→自动化测试→人工验收→交付代码、报告和证据。实际进度来自运行事件和验收事实；原课堂工作台为可切换阶段的教学原型。

MVP：Go + PostgreSQL，Run Manager、状态机、事件日志、HTTP/SSE，复用成熟 Harness；产物存工作空间或对象存储。后续按可靠性、并发和恢复需要引入消息系统、分布式 Worker 或工作流引擎；再扩展动态编排与多 Agent。先让任务持续完成，再规模化。

## 12｜原课堂心法

![原课堂心法](diagrams/12.svg)

- 以事为本：以任务为协作载体，而非以对话为运行边界。
- 交运分离：交互连接、任务运行与执行环境独立管理。
- 以态续行：以持久化状态、事件与检查点保障任务连续性。
- 应事而动：以真实事件唤醒智能，避免无意义的持续推理。
- 人机相济：在关键决策节点引入人类判断与授权。
- 进退有据：重试、恢复、暂停、取消和结束均有明确依据。
- 行远有终：长期运行仍需目标、预算、验收与终止条件。

> 不积跬步，无以至千里；不积小流，无以成江海。
>
> ——《荀子·劝学》

> 其安易持，其未兆易谋。
>
> ——《道德经》第六十四章

> 慎终如始，则无败事。
>
> ——《道德经》第六十四章

真正的长时智能，不在于永不停息地思考，而在于跨越时间、中断与环境变化，持续推进目标。历史课堂七条原样保留；新版传播心法另行提炼。

## 参考资料

- [OpenAI · Background Mode](https://developers.openai.com/api/docs/guides/background)
- [MDN · Server-Sent Events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events)
- [Anthropic · Effective Harnesses](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)
- [Temporal · Durable Execution](https://docs.temporal.io/durable-execution)
- [Temporal · Human-in-the-Loop](https://learn.temporal.io/tutorials/ai/building-durable-ai-applications/human-in-the-loop/)

参考入口取自实际课堂，归档时未重新核查全文及链接。分类、架构与心法为课程归纳，案例和实验数据为教学示例。
