# 工程心法

前三章跨章归纳。此处沉淀可复用的思想和工程判断，不重复陈列卡片。

## 求其本质

- 分类：第一性原理
- 原则：从目标与必要事实出发，先问为什么需要智能体，再决定技术方案。
- 实践：能用确定性程序解决的问题，不必引入 Agent。
- 关联章节：[Agent 的本质](../chapters/round-01/01-agent-fundamentals/lesson.md)

## 观其全局

- 分类：系统性思维
- 原则：区分模型、运行机制、知识资产、工具与业务执行层的职责，理解它们如何协同。
- 实践：模型不能替代整个系统，权限也不能只写进提示词。
- 关联章节：[Agent 的本质](../chapters/round-01/01-agent-fundamentals/lesson.md)、[上下文工程](../chapters/round-01/02-context-engineering/lesson.md)

## 大道至简

- 分类：极简工程
- 原则：从最简单可验证的方案起步，以真实任务收益证明新增复杂度。
- 实践：先验证精确检索是否足够，再考虑混合检索和图检索。
- 关联章节：[Agent 的本质](../chapters/round-01/01-agent-fundamentals/lesson.md)、[记忆与知识工程](../chapters/round-01/03-memory-knowledge/lesson.md)

## 智工相济

- 分类：智能与确定性
- 原则：模型负责处理不确定性，工程负责落实可确定的状态、预算、权限与校验。
- 实践：调用次数、授权与业务计算交由确定性机制控制。
- 关联章节：[Agent 的本质](../chapters/round-01/01-agent-fundamentals/lesson.md)、[上下文工程](../chapters/round-01/02-context-engineering/lesson.md)

## 少而充分

- 分类：认知资源
- 原则：信息供给应围绕当前任务，按相关性、时机、权限与预算进行选择。
- 实践：分析单一指标时，不必加载完整指标字典。
- 关联章节：[上下文工程](../chapters/round-01/02-context-engineering/lesson.md)、[记忆与知识工程](../chapters/round-01/03-memory-knowledge/lesson.md)

## 闭环迭代

- 分类：反馈控制
- 原则：行动后观察结果、检查证据、调整下一步，并依据验收条件停止。
- 实践：代码修改后的测试结果应驱动下一步，而不是把执行成功等同于任务成功。
- 关联章节：[Agent 的本质](../chapters/round-01/01-agent-fundamentals/lesson.md)、[上下文工程](../chapters/round-01/02-context-engineering/lesson.md)

## 事实有据

- 分类：知识治理
- 原则：记忆有择，知识有界；记录来源、适用范围、版本和业务有效期，以真实任务验证价值。
- 实践：历史报表使用相应有效期的指标口径，不混用新旧规则。
- 关联章节：[记忆与知识工程](../chapters/round-01/03-memory-knowledge/lesson.md)
