# 问道009 · 参考资料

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
