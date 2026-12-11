# 面向 Agent 的语义化批量指标取数引擎：从 Doris 到可信指标消费

- 日期：2026-12-11
- 阶段：认知筑基 · 跨章问道
- 关联章节：01-agent-fundamentals、02-context-engineering、03-memory-knowledge、04-tools-capabilities、05-planning-orchestration、07-harness-engineering、10-evaluation-engineering、14-agent-system-engineering
- 回顾阶段：原理精研、融会贯通
- 状态：专题重整完成；教学实验已执行，真实 Agent 与 Doris 对照测评待验证
- 摘要：从 Agent 取数是为下一步决策消除不确定性出发，贯通观测循环、多维空间、两类依赖、声明式需求、查询编译、计算前移、结果复用及任务级评估；首先复用权威计算能力，再依据证据增强其组织和执行方式。

## 学习者提问（整理稿）

> 如何基于 Doris 指标表，设计一个面向 Agent 的高性能、语义化、批量化取数引擎？已有指标平台负责公式配置、依赖展开及 SQL 下推，派生指标和上层维度结果在读取时计算，尚未加工落地。是否有必要将计算前移？为何部分 BI 问数产品围绕预先组织的报表或主题空间展开？如果已有指标平台具备正确的计算能力，Agent 的取数引擎究竟是新的计算系统，还是对已有计算能力的一种更高级的组织？

> 好问题的价值，远胜于知识本身。

## 01｜第一性原理：Agent 为什么要取数？

![取数是为了消除不确定性](diagrams/24-observation-purpose.svg)

[问道003](../003-business-cognition-semantics/discussion.md)讨论如何认识特定业务世界；[问道004](../004-data-capability-engineering/discussion.md)讨论如何通过知识、方法、工具、运行控制获得可信事实。本篇进一步研究：当指标计算能力已经存在，怎样组织它才能服务 Agent 的动态分析？

回到第一章的 Observation Space、Action Space 与 ReAct：Agent 获取数据不是为了占有整个数据仓库，而是为了减少任务不确定性、获得下一步决策的证据。数据工具是观测接口，模型依据反馈继续行动。

取数能力应同时满足正确性（权威语义及数据）、充分性（足以支持当前判断）、可组合性（动态多维需求）与低成本（认知、交互、传输、执行）。快但不正确，或全面但无法在上下文中有效使用，都不等于更强的 Agent。

因此阶段性回答是：**面向 Agent 的取数引擎首先是已有计算能力的一种更高级的组织，而不是新的指标计算系统。** 如果现有计算能力确有缺口，才补足它；如果现有接口已经满足任务，则无需新服务。这里研究的是能力的必要性，而非组件的必要性。

## 02｜动态观测：从报表消费到 Agent 消费

![一轮批量观测与下一轮定向探索](diagrams/25-task-waves.svg)

贯穿专题的虚构任务：“比较四个组织最近两个周期的指标 M，找出下降的组织，并进一步分析变化项。”设 M=X−Y；以下所有数值、对象、规则均为教学示例。

| 组织 | P1 的 X/Y | P2 的 X/Y | M(P1) | M(P2) | 变化 |
|---|---|---|---:|---:|---:|
| A | 100/80 | 100/70 | 20 | 30 | +10 |
| B | 100/60 | 100/60 | 40 | 40 | 0 |
| C | 100/50 | 80/60 | 50 | 20 | −30 |
| D | 100/50 | 110/50 | 50 | 60 | +10 |

第一轮已知需8个 M 坐标；只有取得事实才确定 C 下降、第二轮需要 C 的 X、Y 两个周期共4个坐标。X 减少20、Y 增加10，按公式合计解释 M 减少30。这是算术贡献分解，不证明现实业务的因果关系；下降不等于按任意业务标准已经判定异常。

固定报表通常在设计时组织分析路径，Agent 在运行时根据目标与事实形成需求。现代 BI 也支持交互和下钻，二者并非互斥。已知需求可以批量完成，涌现需求由前一轮观测形成（本篇教学分类，非业界标准）。预取所有组织的所有影响项可能浪费资源；逐项串行取数又可能浪费模型交互。合适的取数能力既能一次表达已知范围，也支持定向下钻。

## 03｜现有指标体系：事实、规则与结果

![事实、规则与计算结果](diagrams/10-fact-rule-result.svg)

现有系统的脱敏概念模型：指标定义、公式、组织层级、时间和其他维度由指标平台管理；基础粒度原子数据经人工确认后上传至 Doris；派生结果和上层维度聚合在读取时计算，尚未形成持久化结果层。未核对生产 DDL、SQL 或版本，不从示例推断具体实现。

从知识工程看，公式是可复用的计算知识；原子指标是权威输入；派生指标是根据输入及规则得到的数据。未持久化的派生结果依旧是逻辑上可获取的事实。必须保留确认的组织计算语义：本层级展开公式、向下解析依赖并下推，各组织先获得派生值，再按既定规则聚合。不能擅自先跨组织汇总原子指标再套公式。逻辑顺序并不意味着逐组织单独查询；具体聚合算子、时间规则及特殊层级仍须核实。

## 04｜数据立方体：在哪里观察？

![多维数据坐标](diagrams/11-cube.svg)

Jim Gray 等人的[1995年研究报告](https://www.microsoft.com/en-us/research/publication/data-cube-a-relational-aggregation-operator-generalizing-group-by-cross-tab-and-sub-totals/)与[1997年论文](https://research.ibm.com/publications/data-cube-a-relational-aggregation-operator-generalizing-group-by-cross-tab-and-sub-totals)将分组、小计与交叉表推广为 Data Cube 运算。以维度、度量与坐标理解数据，是传统 OLAP 的重要思想。

| 多维操作 | 对 Agent 的意义 |
|---|---|
| Roll-up 上卷 | 观察更高层级汇总 |
| Drill-down 下钻 | 获得更细粒度证据 |
| Slice 切片 | 固定一个维度值 |
| Dice 切块 | 选择多个维度的局部区域 |
| Pivot 旋转 | 改变观察视角 |

指标、组织、周期可抽象为坐标；指标作为轴是本篇教学表达，并不要求传统 OLAP 将度量建模成维度。200指标×100组织×365周期得到730万潜在稠密坐标，不是实际存储行数。允许的维度、稀疏性及层级约束会改变规模。

对 Agent 而言，重要的是可发现、可组合且合法的观察空间，不是把物理表的所有行列暴露给模型，也不是把所有可能坐标提前物化。

## 05｜计算图：两种依赖不能混同

![从表达式树到共享计算图](diagrams/12-shared-dag.svg)

设标准指标 D=X−Y、E=D+X。分别展开有五次原子引用，共享相同输入时只有 X、Y 两个唯一原子节点。DAG 表达依赖、拓扑排序保证先依赖后使用、公共子表达式消除（CSE）复用语义与输入一致的计算。逻辑引用次数不是 SQL 扫描数。节点身份应包含指标、作用范围、周期、粒度、公式版本及数据快照等。

![指标计算依赖与分析任务依赖](diagrams/26-two-dependencies.svg)

公式依赖是领域规则确定的；分析任务依赖由用户目标及实际观察形成。前者由确定性程序处理，后者由 Agent 判断。模型不应为每个标准派生指标重复理解公式和查询原子值，但可在需要解释时读取权威定义与影响项。

反例：两个组织的 X/Y 为100/80、900/360，D 分别为20、540，R=D/X 分别为20%、60%。若领域规则定义上层 R 为各组织比率的算术平均，得到40%；若另一个指标定义为整体比率，则为56%。这不是可随意交换的计算方式，也不代表实际系统使用 AVG。**优化必须保持业务语义，不能以加速为由改变聚合契约。**

## 06｜声明式需求：让模型说清楚要什么

![多个需求块保留自己的作用范围](diagrams/27-demand-blocks.svg)

Agent 不必逐步指挥数据库如何获取事实。可以借鉴声明式编程：模型表达必要指标、组织、周期及筛选范围；程序校验并执行。一个虚构请求（并非最终 API）：

```json
{
  "requests": [
    {"metrics":["M"], "organizations":["A","B","C","D"], "periods":["P1","P2"]},
    {"metrics":["E"], "organizations":["A"], "periods":["P1"]}
  ]
}
```

每个请求块有独立范围。合并时应取合法坐标集合的并集，而不是把所有指标、组织、周期粗暴做笛卡尔积。重复需求可去重；不兼容的粒度、版本、授权或执行语义应分开。请求大小、查询资源、并发及返回规模要有受控边界。

[Anthropic 的工具设计实践](https://www.anthropic.com/research/writing-tools-for-agents)强调按 Agent 任务组织工具，控制返回信息的上下文成本。批量接口不是万能工具，也不应提前加载尚不必要的数据；它减少已知工作的交互成本，而不限制探索。

工具结果是下一轮推理的证据：应能识别指标及坐标、单位、数值、覆盖范围、快照或版本及状态；区分有效零、缺失、失败、不适用及权限拒绝。大量数据可通过受控摘要、分页或授权引用供给；需保留追溯能力。权限必须由执行层落实，不依赖模型自觉遵守，也不能因错误提示泄露未授权对象。

## 07｜查询编译：如何组织已有计算能力？

![程序编译器与指标查询编译器](diagrams/13-compiler.svg)

传统编译器将源表达转换为中间表示 IR，再优化及生成目标指令。指标查询可以借鉴这种思想：语义请求表达需要什么，逻辑计划表达公式、维度及聚合，物理计划决定如何执行。dbt [MetricFlow](https://github.com/dbt-labs/metricflow) 的项目说明明确其将指标请求编译为数据流计划、优化后生成特定引擎 SQL。这是查询编译的实际案例，不要求替换现有指标平台。

![智能决策、需求执行与指标计算分工](diagrams/19-agent-data-demand.svg)

Data Demand Engine（数据需求执行引擎）是本专题的概念性命名，不是行业标准。Agent/Data Skill 负责分析目标及需求形成；Harness 组织运行；Data Tool 将已确定需求规范化、校验、合并及调度；指标平台负责权威公式及层级规则；Doris 负责具体查询计算。可以在现有平台直接增加批量能力，也可以由薄适配组织其已有接口。只有证据证明无法高效完成，才增加独立查询规划模块。

同一工具请求可以对应一个或多个 SQL，不应强行将所有需求塞进单条查询。批量工具调用、查询合并、并行调度及数据库物理并行是不同层次的优化。语义稳定、执行可替换，避免重复建设计算能力。

## 08｜计算何时发生：时间与空间的权衡

![读时计算与发布时计算](diagrams/14-compute-time.svg)

读时计算在需要时执行；发布时计算在数据确认、变更后提前生产结果。二者与惰性求值、及早求值思想相通，但概念不完全等同。预计算以存储和更新成本换取减少重复读取工作，不天然优于动态计算。

思想实验：每次完整计算100单位，读取已保存结果1单位，查询100次，发布2次（含首次），理想成本分别为10000与300。若查询少或更新频繁，结论可能反转。未计写入、存储、传输、刷新及调度等成本，并非 Doris 性能测评。

![变化沿依赖传播](diagrams/15-change-propagation.svg)

若 X 从100变为120、Y保持80，D从20变40、E从120变160。上层聚合可能失效，独立指标不必重算。依赖图也描述影响传播边界。需要区分计算成功和发布成功：查询应读取满足约定的有效快照，避免原子数据与派生结果版本混用。数据及公式变更、历史补录和组织关系变更都可能触发重算。

业务指标持久化是生产侧能力；Doris 物化视图是数据库物理优化；面向 Agent 的消费视图是认知和分析空间组织。三者可以组合，但不是同一问题。

## 09｜业界实践：从计算到 AI 消费的两条主线

![结果复用与聚合感知](diagrams/16-reuse.svg)

[Cube](https://cube.dev/blog/cube-cloud-deep-dive-mastering-pre-aggregations) 的预聚合机制将部分计算提前，查询时匹配合适结果；未命中按配置回源或拒绝。Aggregate Awareness（聚合感知）体现“结果资产”和“安全复用能力”的区别。[Doris 4.x 异步物化视图](https://doris.apache.org/docs/4.x/query-acceleration/materialized-view/async-materialized-view/overview/)支持适用条件下的透明改写和分区刷新等能力；[使用指南](https://doris.apache.org/docs/4.x/query-acceleration/materialized-view/async-materialized-view/use-guide/)说明刷新与失效的约束。现有实际 Doris 版本尚未核对，不断言某类 SQL 一定命中。

另一条主线是面向 AI 的认知准备，而不是数据库加速：

| 官方案例 | 核心机制及启发 |
|---|---|
| [Power BI Prep data for AI](https://learn.microsoft.com/en-us/power-bi/create-reports/copilot-prepare-data-ai) | AI 数据 Schema、验证答案及指令减少歧义（文档标注预览） |
| [Databricks Genie](https://docs.databricks.com/aws/en/genie-agents/concepts) | 语义知识与可信参数化查询/函数组织问数空间 |
| [Snowflake Cortex Analyst](https://docs.snowflake.com/en/user-guide/views-semantic/verified-query-repository) | 验证问题与 SQL 作为可信样例 |
| [Snowflake Evaluations](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst-evaluations) | 将验证问题用于评估，并在临时副本中移除选中样例，避免直接依赖测试答案 |

固定报表、主题数据集、受治理的语义模型都能限制或组织观察空间，但不是所有 BI 都限制在固定报表。产品形态不能决定是否物化，也不应根据某个产品的限制推导通用架构。MetricFlow 启发编译，Cube 启发复用，Doris 启发物理执行，AI 问数产品启发认知准备。只借鉴有价值的机制，不要求同时部署这些产品。

## 10｜实践问道：把 Agent 的需求组织变成可验证实验

![三种观测策略的实际模拟结果](diagrams/28-task-experiment.svg)

第02节的虚构案例通过固定规则选择下降组织，比较逐坐标请求、分两轮批量请求和全量预取。本次实际运行 10 项断言，均通过。脚本 [agent-demand-experiment.mjs](experiments/agent-demand-experiment.mjs)。

| 方式 | 工具请求次数 | 获取的坐标 | 必要事实与解释 |
|---|---:|---:|---|
| 逐项请求 | 12 | 12 | 一致 |
| 按观测轮次批量 | 2 | 12 | 一致 |
| 全量预取 | 1 | 24 | 必要事实一致，但多取12个 |

分两轮批量兼顾工具交互与数据最小充分性；全量预取只有一次请求，却得到更多无关数据。如果传输、执行或上下文成本很低，全量预取也可能合理，因此不能仅以请求次数评价。实验用确定性下降筛选规则模拟决策，不运行 LLM、网络或 Doris；没有测量延迟、Token 或真实 SQL 次数。验证了精确需求块去重、定向下钻、结果等价和算术贡献，不声称真实 Agent 能正确识别异常或判断因果。

此前两个教学实验继续提供计算侧证据：[metric-experiment.mjs](experiments/metric-experiment.mjs)（11项内存断言，共享依赖、聚合语义、缺失及除零）；[sqlite-metric-experiment.py](experiments/sqlite-metric-experiment.py)（6项 SQLite 断言，批量 SQL、显式结果表、输入变化与刷新）。本轮新增任务实验实际执行；前两份为既有实验归档，未在本轮重跑。

```sh
node inquiries/005-agent-metric-query-engine/experiments/agent-demand-experiment.mjs
node inquiries/005-agent-metric-query-engine/experiments/metric-experiment.mjs
python3 inquiries/005-agent-metric-query-engine/experiments/sqlite-metric-experiment.py
```

## 11｜整体成本：局部加速不等于 Agent 加速

![认知、交互和执行成本](diagrams/22-agent-cost.svg)

认知前置减少模型理解业务规则的成本；能力组合减少不必要的工具调用；计算前移减少重复执行。阿姆达尔定律体现局部加速的整体上限：假设串行路径中模型与调度8秒，数据库2秒，数据库加速10倍后总耗时仅从10秒降至8.2秒，约1.22倍。真实任务还包含传输、并行和动态轮次，应依据 Trace 的关键路径分析。

![分别控制工具与计算变量](diagrams/21-evaluation-matrix.svg)

真实测评应固定模型、任务、权威口径、授权与快照，分别比较原接口/批量接口与动态计算/预计算四组。先验证正确性、必要探索和权限；再衡量任务完成率、模型与工具轮次、Token、P50/P95、SQL 数量与扫描、资源和生产刷新成本。产品视角关注可信分析与任务完成，数据工程视角关注计划和正确口径，测试视角关注版本、缺失、异常与回归。需要 Doris EXPLAIN/Profile 及 Agent Trace；尚未获得真实数据，不声称存在已证实的性能瓶颈。

## 12｜从术到道：何谓 Agent-Ready Data？

![有能力，更要善用能力](diagrams/23-core-insight.svg)

面向 Agent 的数据就绪（本篇分析概念）包括语义可理解、计算可复用、查询可组合、反馈可认知、结果可验证。它不等于宽表、物化视图或第二个 Data Agent。

如果现有指标系统具备正确计算能力，先保留它的权威语义与执行职责；如果接口已经能表达并执行任务需要，就不再增加系统；若不适合 Agent 消费，则优先补充能力组织；若实测瓶颈在重复计算、扫描或读取，再研究共享计算、缓存、预聚合或发布时持久化。数据生产和消费可以渐进演进，但不预设独立引擎、DuckDB、全量物化或独立 Data Agent 是必选项。

指标计算回答“这个数怎么算”；Agent 取数回答“如何以最少必要成本取得能支持下一步判断的可信事实”。这延续问道004的“从能力缺口出发，而非从组件出发”。

> 知其所求，明其所依；语义不移，执行可变。
>
> 已知之事，合而行之；未知之事，观而决之。

## 费曼式问道

- 为什么批量请求数少，不一定代表 Agent 的取数成本低？什么情况下全量预取反而有价值？
- 为什么指标公式依赖与 Agent 分析任务依赖不应统一交给模型？
- 如果数据库透明使用物化视图，模型是否需要知道？何种版本、时效信息仍必须反馈？
- 在什么证据下，才应该从薄适配演化到新查询规划模块或独立计算引擎？如何反证其必要性？

## 参考资料与研究边界

本轮核对公开资料：[Data Cube 原始研究报告](https://www.microsoft.com/en-us/research/publication/data-cube-a-relational-aggregation-operator-generalizing-group-by-cross-tab-and-sub-totals/)、[MetricFlow README](https://github.com/dbt-labs/metricflow)、[Cube 预聚合实践](https://cube.dev/blog/cube-cloud-deep-dive-mastering-pre-aggregations)、[Doris 4.x 异步物化视图概述](https://doris.apache.org/docs/4.x/query-acceleration/materialized-view/async-materialized-view/overview/)、[Anthropic Writing effective tools for AI agents](https://www.anthropic.com/research/writing-tools-for-agents)、[Power BI AI 准备](https://learn.microsoft.com/en-us/power-bi/create-reports/copilot-prepare-data-ai)、[Genie 概念](https://docs.databricks.com/aws/en/genie-agents/concepts)、[Cortex Analyst 验证查询](https://docs.snowflake.com/en/user-guide/views-semantic/verified-query-repository)。未部署相关产品或完整审计源码。

2026-12-12 专题重整，沿用课程 SVG 视觉规范；公开内容仅保留知识、原理、虚构示例、对照实验与开放问题，不收录非知识性对话或内部标识、真实数据、供应商非公开交流。旧版保留于 Git 历史。后续原理精研与融会贯通继续依据真实证据深化。


## 专题衔接

关于未来模型能力演进下 Data Agent 是否必要的进一步追问，独立研究于[问道006 · 面向未来智能的 Agent 架构](../006-future-intelligence-agent-boundaries/discussion.md)。问道005继续聚焦指标数据需求组织与确定性执行。
