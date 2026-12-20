# 器之道：从数据库接口到 Agent 原生工具

> 以确定之器，承智能之意。

本章研读 Anthropic 工具工程实践、dbt MCP 与 MetricFlow。取数能力首先独立运行，不以完整 Data Agent 为建设前提。长期目标：更快、更强、更好的 Agent 取数工具。目标数据源为 Apache Doris、阿里云 AnalyticDB for MySQL（ADB）、MySQL；兼容 MySQL 协议不意味着 SQL 行为完全一致。

## 从业务需求开始

查询某医疗集团 2026 年 11 月各分院营业收入、实收金额、实收率，并按实收率从低到高排序。示例指标、请求参数、数据均为教学构造，非 dbt 内置医疗模型。

传统 execute_sql 接口自由度高，但模型需要理解指标、发现表结构、确定关联、生成 SQL、修复错误；语义工具将能被确定的指标解析、关联校验、编译、执行交给程序。区别在复杂性与责任放在哪里。

![两种工具的职责分配](diagrams/01-responsibility.svg)

## 认识 dbt MCP 的工具体系

dbt MCP 是能力暴露接口，不是完整 Data Agent。本章只研究其语义层工具。

| 工具 | 解决的问题 |
| --- | --- |
| list_metrics | 发现可用指标 |
| get_dimensions | 发现指标可分析的维度 |
| get_entities | 发现业务实体 |
| get_dimension_values | 查询维度取值 |
| list_saved_queries | 发现预定义查询 |
| query_metrics | 执行语义指标查询 |
| get_metrics_compiled_sql | 审视编译后的 SQL |

认知、执行、审视是课程对职责的归纳，不是原项目正式模块名称。取数之前需要认知，取数之后需要审视。指标定义可以按需发现，不必全部塞入系统提示词。

## 顺着一次查询往下走

发现指标（示意请求）：

```json
{"search":"collection","project_id":123}
```

假设获得 revenue、collected_amount、collection_rate。再用 get_dimensions 查询它们共同适用的维度：

```json
{"metrics":["revenue","collected_amount","collection_rate"],"project_id":123}
```

指标与维度存在适用关系。总资产可能支持分院与月份，并不一定支持医生；不能因字段存在就认为查询有业务意义。随后提交语义请求：

```json
{
  "metrics":["revenue","collected_amount","collection_rate"],
  "group_by":["branch__name"],
  "where":"{{ TimeDimension('metric_time', 'day') }} >= '2026-11-01' AND {{ TimeDimension('metric_time', 'day') }} < '2026-12-01'",
  "project_id":123
}
```

假设指标及维度已注册；排序由支持的 order_by 或完整结果上的确定性操作承担。metrics 决定业务对象，group_by 决定粒度，where 决定范围，order_by 决定排序，limit 控制规模，project_id 确定项目上下文。此为教学转写，实际参数须以版本源码为准。

## 工具函数如何承载动作

核心入口：[semantic_layer/tools.py](https://github.com/dbt-labs/dbt-mcp/blob/main/src/dbt_mcp/semantic_layer/tools.py)。下列为简化教学伪代码，非逐字源码；外围项目上下文、类型、注册和权限元数据略去。

```python
async def query_metrics(context, metrics, group_by=None,
                        order_by=None, where=None, limit=None,
                        *, project_id):
    config = await context.config_provider.get_config()
    result = await context.semantic_layer_fetcher.query_metrics(
        config=config, metrics=metrics, group_by=group_by,
        order_by=order_by, where=where, limit=limit)
    return convert_tool_result(result)
```

前一轮研读中所见真实入口成功时返回 result.result，失败返回 result.error；convert_tool_result 是教学占位，不是声称原项目存在此函数。

![从 MCP 契约到数据库的分层路径](diagrams/02-call-chain.svg)

工具函数为何薄？工具入口承担契约与上下文映射，而不是同时承担数据库驱动、SQL 拼接、凭证、连接管理等工作。信息隐藏降低调用者对内部变化的依赖；数据源迁移仍需验证适配器与语义差异，不能保证无成本迁移。

## MetricFlow：先表达做什么，再决定怎么做

MetricFlow 传统查询编译路径：语义请求解析 → Dataflow Plan → SQL Plan / rendering → 数据库执行。DataflowToSqlPlanConverter 是值得观察的转换类。

![从语义查询到查询计划与 SQL](diagrams/03-compiler.svg)

中间表达使系统有机会检查指标与维度，分析关联，合并重复读取，优化过滤和聚合，生成目标方言 SQL。这是抽象带来的可能性，并不是任意编译器天然保证。已有指标竖表可能只需要简单映射与查询，未必需要完整编译器。

2026-12-16 的 MetricFlow 2 设计讨论（Alpha）提出以语义 SQL、虚拟数据表与 SQLGlot 重写传统路径。其工程背景是旧 Dataflow Plan 随能力扩展变复杂、原始数据与语义数据难组合；不将 Alpha 视为成熟生产实践。原始讨论：[Reimagining MetricFlow for SQL](https://github.com/dbt-labs/dbt/discussions/17558)。具体版本和讨论日期尚待固定快照复核。

## Anthropic：AI 原生工具的任务粒度

Anthropic 的工具工程实践强调以真实任务评估工具、控制工具输出与上下文成本、改善描述和错误反馈。细粒度的 list_databases / list_tables / list_columns / get_column_type / execute_sql / get_query_result 可能要求模型来回组织中间信息。任务导向的语义发现与语义查询可能缩短路径；六次与两次调用仅是教学假设，不是实测。

工具数量并非越少越好，万能 do_everything 同样可能增加歧义；关键在职责清晰、任务适配、稳定且可组合。

十万行数据不必全部进入模型。认知通道提供字段、必要摘要和样本；数据通道保留完整结果与可继续加工的引用。此为本工程推导，并非 dbt MCP 已有能力。

![认知通道与数据通道](diagrams/04-result.svg)

错误应支持纠偏，而不是只提供 Query failed：

```json
{"code":"INVALID_DIMENSION","metric":"revenue","dimension":"doctor",
 "allowed":["branch","month"],"retryable":false}
```

以上是拟议教学契约，不是 dbt 原始错误格式。retryable=false 表示不能原样重试，修改查询仍可尝试。权限信息只应在调用者授权范围内返回。

## 审视设计与局限

| 优秀设计 | 局限或需验证的部分 |
| --- | --- |
| 指标、维度可发现 | 预先定义的业务世界也限制临时查询 |
| 查询与编译可分离 | SQL 检视不等于执行安全 |
| 薄工具入口 | 依赖底层语义层服务及正确项目上下文 |
| 集中定义业务口径 | 错误口径也会稳定产生错误答案 |
| 参数与工具描述 | where 仍需表达式语法 |
| 文本式结果 | 字段类型、完整性、来源、中间引用需要另行研究 |

过滤条件可以比较表达式（branch = '广州分院' AND revenue > 100000）与结构化形式：

```json
{"and":[{"field":"branch","op":"eq","value":"广州分院"},
        {"field":"revenue","op":"gt","value":100000}]}
```

结构化形式便于校验，复杂条件可能冗长；不能凭阅读习惯断言哪种更适合模型。dbt MCP 的开放源码不等同于独立支持 Doris、ADB、MySQL 的完整开源运行时。MetricFlow 编译能力与云端查询协调/Gateway 应区分。

本章针对语义查询路径的定性判断：原生语义取数、指标维度发现、语义编译较强；结构化明细查询需另行研究；异构联合执行未验证；本地中间态非核心职责；AI 原生契约较强；独立运行时存在服务依赖。不是测评分数。

## 反求诸己

![双契约与数据运行时的能力边界](diagrams/05-runtime.svg)

语义化查询和结构化查询均应支持；它们可以共享部分执行体系，但目前尚不确定最终 IR 与技术栈。指标竖表已有预计算结果时，按指标编码、粒度、周期和物理位置走简单查询；BI 宽表按字段定义过滤、分组、聚合；受控联表、跨源加工与中间态复用按实际需要升级执行路径。先独立工具，未来有证据时才考虑内部 LLM 或取数 Agent。

## 工程实验与验收

三组对照：传统 SQL 工具、语义查询工具、双契约工具。在相同模型、数据快照、权限、任务下，衡量正确率、P95、Token、调用次数、错误恢复、安全边界。任务覆盖单指标、多指标并行、宽表筛选、非法维度、非法联表、复杂计算和中间结果复用。尚未部署或进行性能测试，不编造收益。

## 本章所得

- 先识其境，而后行其事：发现指标、维度和合法的数据能力。
- 以契约隔离复杂性：确定性工程承担可确定的执行细节。
- 意与行，宜有分寸：语义查询表达意图，执行计划决定方法。
- 数据与认知，各行其道：完整数据可以在运行时内部流动。
- 器之优劣，验于其用：以真实任务的准确性、效率和成本检验。

## 研读检验

1. 为什么 AI 原生取数工具不应该只是 execute_sql 的封装？
A. Agent 不能写 SQL；B. SQL 一定更慢；C. 需要重新分配认知、规划与确定性执行的责任；D. 所有 SQL 都不安全。
2. get_dimensions 为什么需要传入 metrics？
A. 发现指标支持的维度；B. 选择数据库账号；C. 生成所有 DDL；D. 加速网络。
3. 返回十万行数据，哪种设计更值得研究？
A. 全送模型；B. 丢弃；C. 仅成功；D. 必要认知信息与可加工引用。
4. MetricFlow 第二代架构的主要启发？
A. 必须 SQLGlot；B. 语义与通用查询组合值得研究；C. 所有中间计划无价值；D. 立即采用 Alpha。
5. 如何证明自己的工具优于传统 SQL？
A. 更多参数；B. 更多开源组件；C. 同条件真实任务对照测评；D. 更多 LLM。

主观题：如果重新设计 dbt MCP 以适应指标竖表、BI 宽表、多异构数据库和中间态加工，保留什么、修改什么，为什么？学习者未提交答案，未评分。

## 本章参考资料

- [Anthropic — Writing effective tools for agents](https://www.anthropic.com/research/writing-tools-for-agents)
- [Anthropic — Effective context engineering](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)
- [dbt MCP 官方仓库](https://github.com/dbt-labs/dbt-mcp)
- [dbt MCP 工具源码](https://github.com/dbt-labs/dbt-mcp/blob/main/src/dbt_mcp/semantic_layer/tools.py)
- [dbt Semantic Layer Architecture](https://docs.getdbt.com/docs/use-dbt-semantic-layer/sl-architecture)
- [MetricFlow 官方仓库](https://github.com/dbt-labs/metricflow)
- [Dataflow to SQL 转换源码](https://github.com/dbt-labs/metricflow/blob/main/metricflow/plan_conversion/to_sql_plan/dataflow_to_sql.py)
- [MetricFlow TENETS](https://github.com/dbt-labs/metricflow/blob/main/TENETS.md)
- [MetricFlow 2 设计讨论](https://github.com/dbt-labs/dbt/discussions/17558)
- [阿里云 AnalyticDB for MySQL](https://www.alibabacloud.com/help/zh/analyticdb/analyticdb-for-mysql/product-overview/what-is-analyticdb-for-mysql)
