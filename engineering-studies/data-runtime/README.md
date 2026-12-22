# AI 原生取数能力工程

目标：更快、更强、更好的 Agent 取数工具。独立 Data Runtime，AI 原生，语义层协作，语义化与结构化双契约。支持多数据源、多库（Apache Doris、AnalyticDB for MySQL / ADB、MySQL）、指标竖表、BI 宽表、受控关联、计算及可选本地中间态；未来按证据决定 LLM 或取数 Agent，不预定技术栈。先观澜阁研究，后造物轩创造。

依照[观澜阁研读方法](../methodology.md)，从真实案例及作者设计出发，拆解调用、设计意图、问题、目标、代价、边界与反例，最后迁移到自己的业务并设计可证伪实验。区分原始源码事实、教学转写、架构假设及运行实测。

| 章 | 主题 | 研读对象 |
| --- | --- | --- |
| 01 | [器之道：从数据库接口到 Agent 原生工具](01/lesson.md) | Anthropic、dbt MCP、MetricFlow |
| 02 | [法度之器：Cube Core 的语义运行时架构](02/lesson.md) | Cube Core |
| 03 | [明义之器：Wren AI 如何让机器理解数据的意义](03/lesson.md) | Wren AI |
| 04 | [化繁为简：MetricFlow 如何把指标编译成 SQL](04/lesson.md) | MetricFlow |
| 05 | [一意多形：Ibis、Malloy 与 SQLGlot 如何表达查询](05/lesson.md) | Ibis、Malloy、SQLGlot |
| 06 | [数在何处，计算就在哪里吗？多源取数与联邦执行](06/lesson.md) | Trino、Doris、Calcite |
| 07 | [一笔账算几次？Looker、Cube 与受控联表](07/lesson.md) | Looker、Cube |
| 08 | [留下什么，何时丢弃？中间态与本地计算](08/lesson.md) | DuckDB、DataFusion、chDB |
| 09 | [一张表如何抵达调用者？Arrow、ADBC 与混合执行](09/lesson.md) | Arrow、ADBC、MotherDuck |
| 10 | [从一次取数到独立运行时：十章会审与造物轩交接](10/lesson.md) | 对照研究与造物轩交接 |

## 研读与实验记录

全十章已编写。各章目录含 lesson.md、独立 diagrams 和 quiz.json。客观题答案及解析用于自校，未代填学习者答卷。第 01、02 章保留原有编辑及重建说明；第二章按可恢复材料重建，旧图为重绘。第 03 章按课堂内容编辑并补充实验，图为原理重绘。第 04 至 10 章为本专题原创研读，项目原理、教学推演和运行观察分别说明。

第 03 至 10 章的完整实验直接保存在对应教材 Python 代码块中。分别复制到独立脚本运行，明确标注的伪代码除外。推荐隔离环境。主实验用 DuckDB 2.0.1、SQLGlot 30.41.0、PyArrow 25.0.1。Ibis 12.0.0 与 DataFusion 56.0.0 的补充实验在另一套依赖环境验证。批次分割不作为固定断言。

| 章 | 本地实跑与对账 | 未声称完成 |
| --- | --- | --- |
| 03 | 跨期核销 76.67%、60%、73.33% | Wren 部署 |
| 04 | 旧版过滤、60% 与 65%、缺一侧 | MetricFlow 生产编译 |
| 05 | Ibis 生成 SQL，SQLGlot 改写后在 DuckDB 汇总 30000 | Malloy 实跑及任意方言等价 |
| 06 | 十万行与重复授权集合 | Doris、ADB、MySQL 实际联邦执行 |
| 07 | 60000、30000 与正确的 40000 | Looker 或 Cube 生产运行 |
| 08 | 临时表刷新与 DataFusion 流式合计 | chDB 横评 |
| 09 | 两种读取路径、100003 行、10001 个空值 | ADBC 与云端基准 |
| 10 | 六项状态断言与四家分院对账 | 生产级 Data Runtime |

图解供站内阅读、放大及 PDF 使用。各章末保留一手资料、固定提交或文档入口。无真实业务数据、凭据或线上性能结论。造物轩候选设计见第 10 章。
