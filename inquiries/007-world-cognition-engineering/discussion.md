# Agent 世界认知工程：从本体论到世界模型与 Harness

- 日期：2026-12-12
- 阶段：认知筑基 · 跨章问道
- 关联章节：01-agent-fundamentals、02-context-engineering、03-memory-knowledge、04-tools-capabilities、05-planning-orchestration、07-harness-engineering、10-evaluation-engineering、14-agent-system-engineering
- 回顾阶段：原理精研、融会贯通
- 状态：认知筑基课堂；模型产物与确定性教学实验已整理，开放研究
- 摘要：从存在、认识、表达、推演与行动出发，区分业务本体、数据资产本体、分析语义模型、语义映射、世界状态与世界模型；以统一案例深入实体身份、度量、指标、维度、粒度、筛选、基数和行动契约，借助真实规范理解设计原理，最终回归 Harness 认知闭环。

## 学习者提问（整理稿）

> 业务本体论、数据本体论、世界模型分别是什么？它们之间有什么关系，在 Harness Engineering 中如何定位与使用？希望从第一性原理出发，先整体后局部，再回归整体。尤其需要讲清业务本体与数据本体通常产出什么，为什么分析模型会设计度量、指标、筛选、关系等要素，使读者能够凭所学原理理解 Palantir Ontology、NVIDIA auto-ontology、Apache 相关规范及其他模型，而非把专题变成产品使用教程。

> 好问题的价值，远胜于知识本身。

## 01｜存在、认识、表达、推演与行动

![智能与世界之间的距离](diagrams/01-cognition-gap.svg)

[问道003](../003-business-cognition-semantics/discussion.md)研究业务认知；[问道004](../004-data-capability-engineering/discussion.md)研究可信数据能力；[问道005](../005-agent-metric-query-engine/discussion.md)研究指标消费；[问道006](../006-future-intelligence-agent-boundaries/discussion.md)研究智能主体边界。现在回到更根本的问题：具有通用智能的模型怎样扎根于一个特定的、不断变化的世界？

哲学本体论研究存在及其基本范畴；认识论研究知识的依据、范围与可靠性；知识表示研究如何将认知编码；世界建模研究状态及动态；控制论研究行动、控制与反馈。这些领域互相联系，不是同一个学科的五层产品架构。一个智力很高的人初到陌生企业，也必须学习对象、规则、实际状态与行动后果。通用智能不等于已拥有特定世界的真实认知。

## 02｜地图不是世界：三种模型和一个重要边界

![同一世界的不同投影](diagrams/02-projections.svg)

任何模型都是服务目标的选择性抽象。业务本体描述概念与关系；数据资产本体描述数据资产及其语义，分析语义模型定义如何查询和计量事实；世界模型在强化学习等领域关注环境状态与动态。在企业语境中，可以借鉴世界模型思想，通过显式规则、预测器与仿真支持状态推演，但不能把全部知识库、数据目录或 Harness 直接称为严格意义上的预测式世界模型。

还需区分真实状态、观测记录、认知状态、预测状态。模型预测出的库存不是已确认库存。业务本体与数据本体是本篇教学划分，可能重叠，也可能同属一个语义资产仓库；不预设三个系统。

## 03｜本体论：从存在到可共享的概念

![从实例到类型、属性与关系](diagrams/03-concept.svg)

Thomas Gruber 的[1993年论文](https://tomgruber.org/writing/ontolingua-kaj-1993/)将本体定义为对概念化的显式规范。概念化强调为目标领域选择相关对象、关系与约束，而非照抄物理数据库。描述逻辑常将概念及公理层称为 TBox，个体事实断言称为 ABox。[OWL 2 Primer](https://www.w3.org/TR/owl2-primer/)展示形式化类、属性、个体及公理等机制。本体不一定采用 OWL 或图数据库；选用逻辑语言时必须理解其推理语义。

例：知道 Order 是业务类型，和知道 O1 是已支付的具体订单是两种知识。前者较稳定，后者随时间变化。OWL 的开放世界假设意味着未断言事实不自动为假；数据库查询的空结果也不自动证明现实中没有记录，必须结合完整性、权限及数据时效契约。用于验证图数据的 SHACL 与用于知识推理的 OWL 目标不同，不能混作一类约束执行器。

## 04｜业务本体：产物、身份、关系及业务行为

![订单领域概念图](diagrams/04-business-ontology.svg)

以完全虚构的订单领域贯穿全文。客户创建订单，订单包含明细，明细指向商品，订单可能关联支付记录；库存按仓库、商品确定身份。身份使跨来源记录能指向同一对象；属性表达特征；值类型赋予原始类型业务含义；关系及基数表达对象之间允许的连接。事件记录发生的事情，操作契约描述允许执行的动作。后者可与本体关联，也可由领域系统单独维护，不能说每个本体语言都要求动作。

示例产物：[business-ontology.json](models/business-ontology.json)，课程自定义简化表达，非任何厂商规范。节选：

```yaml
concepts:
  - name: Order
    identity: order_id
    properties:
      status: OrderStatus
      paid_at: DateTime?
relationships:
  - name: contains
    from: Order
    to: OrderLine
    cardinality: one_to_many
value_types:
  OrderStatus: [pending, paid, cancelled]
```

| 产物 | 价值 |
|---|---|
| 概念词表、定义、别名 | 共享领域语言 |
| 类型、值类型、身份及关系 | 机器可理解的结构 |
| 公理、约束及验证样例 | 推理、检验和排除错误 |
| 事件与行动契约（按需） | 连接业务过程及操作 |
| 实例或实例引用、映射 | 连接真实对象与权威记录 |

DDD 的统一语言、领域模型与本体有共同认知基础，但 DDD 还关心聚合、事务与行为实现。本体模型不是自动生成业务代码的承诺。业务规则既可用自然语言解释，也可在确定性业务系统落实；声明约束不代表实际执行已经强制该约束。

## 05｜数据本体与语义映射：一个对象，多种记录

![从业务对象到物理记录](diagrams/05-data-mapping.svg)

Order 不等于 orders 表。一笔订单可能有主记录、多个明细、支付记录和事件。物理记录的主键与业务身份不总相同；订单明细以 (order_id,line_no) 识别，订单以 order_id 识别。映射需要定义对象如何实例化、属性来自哪里、关系如何建立、缺失和冲突如何解释、来源和版本如何追溯。

数据资产本体的常见产物是数据目录模型、数据集及字段类型、依赖、血缘、来源、数据质量及标识。W3C [DCAT](https://www.w3.org/TR/vocab-dcat-3/)是数据目录词汇表；[PROV-O](https://www.w3.org/TR/prov-o/)描述来源及生成关系。分析语义模型则组织可查询的逻辑数据集、维度、度量、指标、筛选和聚合规则。二者可由同一平台治理，却不等价。概念映射与查询契约是桥梁，而不是让模型根据名称猜表。

产物可以是 Markdown + JSON/YAML、RDF/OWL、关系型元数据或图表示，取决于消费方式、治理需求及推理要求。不要求物理数据复制到语义仓库。

## 06｜从分析问题推导语义模型

![自然语言分析需求的组成](diagrams/06-query-semantics.svg)

问题：“本月各地区已支付订单的总金额是多少？”分析对象是订单；时间范围是本月且需确定时区及支付时间口径；地区是分组维度；已支付是统计总体的条件；金额是计量对象；总金额是聚合规则。数据集、字段、粒度、主键、关联关系、单位、来源与有效性为可靠执行提供条件。

| 要素 | 解决的问题 | 缺失的后果 |
|---|---|---|
| Dataset / Entity | 事实从何而来、观察谁 | 选错对象或来源 |
| Field / Property | 观察什么属性 | 无法解释值 |
| Grain / Key | 一条记录代表什么 | 重复或漏算 |
| Dimension | 按什么角度分组 | 错误切片或时间范围 |
| Measure | 如何计量、单位与可加性 | 数值含义或聚合错误 |
| Metric | 复用哪种业务评价口径 | 不同工具口径冲突 |
| Filter / Population | 哪些对象属于统计总体 | 将不应计入的数据算入 |
| Relationship | 怎样关联，方向与基数如何 | Join fanout 或遗漏 |
| Provenance / Version | 来源、时间与可追溯性 | 错将旧数据当事实 |

术语不具有唯一业界定义：Measure 与 Metric 有时互换，有时区分基础可聚合度量与复合业务指标；有些规范直接以 Metric 表达聚合式。Filter 也可体现为命名筛选、指标总体条件或运行时谓词。真正重要的是语义能否完整表达，不是每个字段名称必须出现。

完整教学产物：[data-semantic-model.json](models/data-semantic-model.json)。节选：

```yaml
datasets:
  - name: orders
    source: demo.orders
    grain: one row per order
    primary_key: [order_id]
measures:
  - name: order_amount
    source: orders.total_minor
    unit: minor_currency_unit
    grain: order
    aggregation: sum_on_unique_orders
filters:
  - name: paid_orders
    expression: orders.status = 'paid'
metrics:
  - name: paid_order_total
    measure: order_amount
    population: paid_orders
    aggregation: sum
    time_dimension: paid_date
```

该 Schema 仅用于教学，省略了完整字段、授权及时间规则，不是 Ossie 或 NVIDIA 可直接导入的文件。先明确领域语义，再按具体规范编码。

## 07｜关键细节：为什么度量、粒度、关联、筛选不能省？

![一对多关联造成重复计量](diagrams/07-fanout.svg)

虚构案例：已支付订单 O1 金额100、O2金额200；O1有2条明细，O2有1条。另有待支付订单 O3 金额400。已支付订单金额为300；如果按订单主表关联明细后直接 SUM 订单总金额，O1重复计入，得到400；不筛已支付总体则得到700。

不能简单用 SUM(DISTINCT 金额) 修复，因为不同订单可以恰好拥有相同金额；应依据业务身份、粒度及正确查询计划解决。教学夹具中按订单身份去重可恢复300，不是所有关联的通用解法。若只需订单总额，不必连接明细；若按商品分析金额，需要明细级金额或明确分摊规则，不能任意把订单总额分配给各商品。

度量还具有可加性边界：交易额通常可以在不重叠的合法维度内求和；某时点库存跨时间直接求和通常无意义；比率不应默认求和或简单平均。必须遵守业务指标定义，而不是规定所有比率都用某一种聚合。数据类型为数字，并不等于可以 SUM。筛选不仅是用户临时条件，也可以属于指标的固有统计总体；授权筛选则是执行时强制的安全边界，不能由用户或模型取消。

## 08｜读懂真实规范：从原理迁移到产物

![三类规范的抽象分工](diagrams/08-spec-crosswalk.svg)

阅读 [Apache Ossie（incubating）](https://ossie.apache.org/) 时，先问它表达哪个问题。官方仓库 [Core Metadata Specification](https://apache.googlesource.com/ossie/+/HEAD/core-spec/spec.md) 的语义模型定义 datasets、relationships、metrics；dataset 有 source、primary_key、fields；field 可包含 dimension 与标量表达式；metric 包含聚合表达式。ai_context 为 AI 消费补充说明。关系连接逻辑数据集及对应键。此为本轮阅读的主分支文档，项目仍在孵化，主分支与正式发布版本可能不同；[路线图](https://apache.googlesource.com/ossie/+/HEAD/ROADMAP.md)将更完整粒度、聚合语义和可复用筛选列为演进方向，不能假设这些已全部成为核心规范必填字段。

[Ossie Ontology Specification](https://apache.googlesource.com/ossie/+/HEAD/ontology/ontology.md)另行描述概念、值类型、身份、关系角色、multiplicity，以及 concept_mappings、object_mappings 和 link_mappings，将逻辑字段映射到对象和关系。由此看到「概念结构」和「分析语义」及「映射」分离的理由。此处为开发中的规范文档，不声称所有实现已完整支持。

NVIDIA [auto-ontology](https://github.com/NVIDIA/auto-ontology)体现从物理目录及语义证据生成初稿、专家认证并供 Agent 消费的思想。官方[建模指南](https://github.com/NVIDIA/auto-ontology/blob/main/skills/nvidia-ontology-management/references/modeling.md)强调身份、总体、来源、基数、度量表达式、单位、粒度、过滤、空值及版本。它的语义产物可包含 Term、SQL attribute、来源绑定与关系；支持原生模型导入导出及 Ossie 交换。这里区分建模契约要求与序列化 Schema 字段，不能把教学中的 measures/filters 直接宣称为 NVIDIA 的固定顶层属性。自动发现是起草能力，不是自动获得权威业务真理。

Palantir [Ontology](https://www.palantir.com/docs/foundry/ontology/why-ontology)提供不同视角：语义对象与链接、逻辑、行动和安全共同组织可操作的企业世界。其产品有对象类型、属性、链接类型、动作类型及函数。理解它的关键是连接认知与行动，而非把它等同于单一分析语义层或严格预测式世界模型。业务关系并不天然是因果关系，动作定义也不是完整的预测模型。

| 例证 | 可迁移的设计思想 |
|---|---|
| OWL / SHACL | 形式化知识与验证的边界 |
| DCAT / PROV-O | 资产描述及证据来源 |
| Apache Ossie | 分离分析语义、本体及映射，促进交换 |
| NVIDIA auto-ontology | 从证据起草、专家治理、服务 Agent |
| Palantir Ontology | 将领域对象、逻辑及可控动作关联 |

本专题不是产品部署教程；上述为官方文档及规范阅读，不代表完整源码审计、所有特性兼容或生产验证。

## 09｜世界模型：从存在的结构走向变化的规律

![状态、观测、预测和实际转移](diagrams/09-world-model.svg)

2018 年 David Ha、Jürgen Schmidhuber 的 [World Models](https://arxiv.org/abs/1803.10122)研究环境时空表示的学习，以帮助智能体行动。业务领域可借鉴其关注状态与变化的思想，不需要为每个业务训练神经世界模型。一个确定性库存转移规则、仿真工具或预测模型可以提供局部动态建模能力。

假设库存可用量10，版本v1；请求锁定3件。在无并发变化且满足约束的假设下，预测可用量为7。预测不等于执行，不等于真实状态。执行前可能已有另一笔交易使库存变为8、版本v2；旧版本动作应被权威服务拒绝或重新规划，而不是相信最初预测。行动是否成功必须通过事务结果及后续观测验证。

用部分可观测马尔可夫决策过程（[POMDP](https://www.sciencedirect.com/science/article/abs/pii/S000437029800023X)）作为理论参照：真实状态 s、观测 o、动作 a、状态转移 T 与信念 b 是不同变量。严格 POMDP 中 belief 是关于状态的概率分布；业务 Agent 的记忆/证据记录只可类比，不直接等同数学分布。企业中数据存在延迟、遗漏与权限限制，观测不是全部现实。预测机制还需明确适用条件、不确定性、验证与误差；知识图谱中的连线不能直接证明因果作用。

教学产物：[world-transition.json](models/world-transition.json) 明确状态、观测、前置条件、预测效果、执行和验证。它是局部规则模型，不是训练后的通用世界模型。

## 10｜Harness：让知识进入认知，让认知形成行动

![认知、观测、推演、行动与反馈](diagrams/10-harness-loop.svg)

重新认识 Agent = Model + Harness。模型可以拥有通用世界知识及内生动态推理能力，但企业特有事实与规则仍需可靠来源。Harness 不等于世界模型，也不一定拥有全部外部资产；它是组织智能与外部环境交互的工程体系，可以按需发现、检索、裁剪及供给外部本体、知识、观察和工具，并管理状态、权限、预算、执行与反馈。

| 职责 | 资产或能力 | 在运行时的使用 |
|---|---|---|
| 知识工程 | 业务本体、词表、规则 | 按需解释实体与业务关系 |
| 数据语义工程 | 数据本体、映射、指标契约 | 将语义需求绑定权威查询 |
| 上下文工程 | 任务所需认知投影 | 提供最小充分而非全量图谱 |
| 数据能力工程 | Data Tool、证据 | 获取有来源、时效与状态的观察 |
| 记忆及状态工程 | 会话、历史证据、待确认事项 | 维护认知，区分事实与推断 |
| 世界建模及 Skill | 动态规则、预测器、分析方法 | 支持推演、计划和反事实 |
| 行动与控制 | Tool、授权、版本、事务、审批 | 执行、验证及失败恢复 |

一次端到端运行可以从用户目标定位概念与对象，构造分析请求，获得事实；需要预测时调用规则或仿真，必要时在用户授权及业务约束下执行动作，读取执行凭证并重新观测，更新认知。只读分析可在事实解释处结束，不能为了闭环而擅自执行动作。权限必须由程序与权威服务执行，语义描述不是授权。

## 11｜实践问道：用反例验证模型边界

![语义与状态实验](diagrams/11-experiment.svg)

本轮实际执行 [cognition-contract-experiment.mjs](experiments/cognition-contract-experiment.mjs) 的 10 项断言。教学夹具用整数分计量：正确已支付总额30000分，一对多关联后错误为40000分，未筛选为70000分；按身份去重在本例恢复正确值。预测库存7不会更改实际状态；并发变化使旧版本被拒绝，按新状态预测及执行得到5；越权和超量操作被拒绝。

```sh
node inquiries/007-world-cognition-engineering/experiments/cognition-contract-experiment.mjs
```

以上为纯内存模拟，未执行真实 SQL、LLM、图推理或业务操作，未实现真实事务、幂等和并发测试。它验证的是概念区分、反例和简化契约，不证明完整系统生产可用。

## 12｜融会贯通：面向未来智能的最小充分认知体系

![稳定认知资产与演进的智能](diagrams/12-future.svg)

面向未来智能，从能力缺口出发：只需消歧与标准取数时，词典、稳定语义模型、受控工具即可；需要跨域关系推理时增强本体；需要预测变化时补充动态规则、仿真或预测器；需要操作时增加可执行行动契约与验证。是否独立部署依据规模、权限、治理与生命周期，不因名词数量而设系统。

模型升级会改变语义解析、规划及探索方式，但不能替代企业权威事实和确定性业务约束。世界认知不是构建一份囊括所有知识的超级模型，而是将稳定的概念、可信的观察、可验证的动态规律与受控行动组织为面向任务的能力。

> 名有所指，义有所依，观有所据，行有所验。
>
> 模型是智能之源；工程使智能扎根于真实世界。

## 费曼式问道

1. 为什么知道订单本体并不代表知道订单的当前状态？为什么知道数据表结构也不代表知道订单的业务含义？
2. 为什么度量的粒度与关系基数会影响指标计算？若两个订单金额相同，SUM(DISTINCT 金额) 能否消除重复订单？
3. 为什么筛选既可能属于指标定义，也可能属于运行时需求？授权条件为何必须与两者区分？
4. 如果一个系统拥有本体、实时数据、动作接口，却无法预测行动后果，它是否拥有严格意义的世界模型？
5. 当模型智能大幅提升，哪些认知资产仍应由外部工程系统维护？如何避免 Harness 变成固定认知路径？

## 参考资料与证据边界

- [Gruber 1993](https://tomgruber.org/writing/ontolingua-kaj-1993/)、[OWL 2 Primer](https://www.w3.org/TR/owl2-primer/)、[SHACL](https://www.w3.org/TR/shacl/)、[DCAT](https://www.w3.org/TR/vocab-dcat-3/)、[PROV-O](https://www.w3.org/TR/prov-o/)。
- [Apache Ossie Core](https://apache.googlesource.com/ossie/+/HEAD/core-spec/spec.md)、[Ontology](https://apache.googlesource.com/ossie/+/HEAD/ontology/ontology.md)、[Roadmap](https://apache.googlesource.com/ossie/+/HEAD/ROADMAP.md)；以阅读时开发分支为准。
- [NVIDIA auto-ontology](https://github.com/NVIDIA/auto-ontology)、[建模指南](https://github.com/NVIDIA/auto-ontology/blob/main/skills/nvidia-ontology-management/references/modeling.md)；[Palantir Ontology](https://www.palantir.com/docs/foundry/ontology/why-ontology)。
- [World Models](https://arxiv.org/abs/1803.10122)、[Planning and Acting in Partially Observable Stochastic Domains](https://www.sciencedirect.com/science/article/abs/pii/S000437029800023X)。

所有案例及模型为独立虚构教学产物，不公开企业内部资料。正式专题保留有知识价值的论证与反例，不收录无关反馈；后续原理精研与融会贯通可以扩充真实规范示例、形式化推理及任务级评估。
