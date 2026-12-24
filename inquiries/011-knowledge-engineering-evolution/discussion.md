# 知识工程：从知识检索到知识演化

- 日期：2026-12-14
- 阶段：研习篇 · 跨章问道
- 关联章节：02-context-engineering、03-memory-knowledge、12-agent-evolution、r02-04-knowledge-retrieval
- 回顾阶段：研习篇第04、05、06、08章及会通篇
- 状态：专题研习，开放问题待讨论
- 摘要：知识工程分层、卡帕西思想、RAG 与 LLM Wiki、知识表示与访问路线、计算时机、持续演化和可信治理。

## 学习者提问（整理稿）

> 从知识的形成、表示、组织、供给与演化出发，研究现代智能体知识工程的核心职责及合理分层。辨析 RAG（检索增强生成）与 LLM Wiki（持续性知识组织与编译）之间的本质差异，深入研究 LLM Wiki、结构化语义、知识图谱及其他知识供给机制的适用条件、优势与局限。最终探索如何让知识系统从被动的信息存储走向能够持续积累、验证、修正并服务于智能求解的认知基础设施。

## 学习目标

能辨析知识生产与知识供给，能从计算时机、表示、变化、复用及权威治理判断知识工程路线，而非只比较数据库和产品。

## 01｜从知识检索到知识演化

知识工程不仅研究如何查找知识，也研究知识从何而来、如何表示和治理、何时加工、如何供给及持续修订。RAG 首先是外部知识供给机制，LLM Wiki 首先是持久知识组织和维护模式，两者可以结合。目标决定何种知识有用（问道008）；状态、运行与反馈使认知成果能够跨任务积累（问道009、010）。

## 02｜知识工程的逻辑分层

![知识工程的逻辑分层](diagrams/01-layers.svg)

L0 原始证据：原文、真实事实和来源；L1 表示：概念、实体、属性、关系、规则、元数据；L2 综合：摘要、专题、关联、经验证的经验；L3 访问：精确查询、关键词、向量、图遍历及主动检索；L4 供给：按目标选择最小充分上下文。权威、权限、版本、溯源、验证横切全层；获取、修订、反馈形成闭环。这是课程工作模型，不是行业标准，不要求五套服务。区分声明性知识（知道什么）与程序性知识（知道如何做），后者可以用 Skill 或确定性程序表达。

## 03｜卡帕西的思想脉络

2025年6月17日 Software Is Changing (Again) 演讲以 LLM OS、Software 3.0 和部分自主性说明新的计算与编程媒介。LLM OS 将上下文类比工作内存，外部知识按需供给；Software 3.0 将自然语言及上下文作为可编程媒介；2026年4月4日 LLM Wiki 让模型参与外部知识维护；2026年3月 Autoresearch 展示受限自主实验与评价反馈。四者处于不同生态位，不能都视为知识库技术。本专题以 RAG 与 LLM Wiki 为核心比较对象，知识图谱等其他机制作为补充研究。

## 04｜LLM Wiki：持久知识生产

![LLM Wiki 的三层与维护闭环](diagrams/02-wiki.svg)

卡帕西的原始设计区分原始证据、模型维护的关联 Wiki 与规范层；通过资料摄入、按需查询和质量检查形成持续维护，内容索引与演化日志分别服务导航和历史。重要查询成果可以在核实后沉淀为持久知识。规模增长时可结合搜索，原方案并未禁止 RAG。精髓在于把重复的语义综合变成可复用资产，而非 Markdown、某个编辑器或数据库。知识编译只是类比，不是无误差的确定性编译；原文的保存不保证原文真实，知识综合也不能替代事实核验。

## 05｜RAG 与 Wiki：计算时间和持久化

![即时综合与持续综合](diagrams/03-rag-wiki.svg)

基础文档 RAG 以原文片段索引为主，查询时综合；Wiki 把一部分综合前移到摄入及维护过程中，并可将验证后的发现保留。前者适合大规模原文、低复用和精确引用，后者适合相对稳定且需要长期积累的主题、研究、专业知识；更新频繁或权限复杂时 Wiki 维护成本可能更大。RAG 本身也能使用预加工、结构化和持久索引，Wiki 也能作为 RAG 的检索对象，因此不可把两者绝对化。实时收入、订单及库存应查询权威系统而不是以 Wiki 取代。

## 06｜从预计算与按需计算理解取舍

教学模拟：n 次查询、u 次资料更新，基础即时综合成本 C_r=10n，Wiki C_w=100+15u+3n（假设单位）。n=20、u=2 时分别为200、190；n> (100+15u)/7 时 Wiki 在此假设下成本更低。高复用、低变更且综合可重用时提前加工可能更优；低复用、高变更、强精确证据需求时按需获取可能更优。所有成本是假设，并非真实 Token 价格、运行基准或效益承诺；还需验证错误、维护及失效成本。

## 07｜其他知识路线及生态位

KG/Ontology：显式身份、语义和关系，适合精确关系，不能单独包办非结构化经验；GraphRAG（2024）：实体图与社区摘要结合检索，适合整体和关系问题，构建及更新有成本；RAPTOR（2024）：分层摘要支持不同粒度检索；Contextual Retrieval（2024）：补充分块语境改善检索；Agentic Retrieval：按目标选择查询、探索和停止，适合开放问题；A-MEM（2025）：动态关联及演化记忆；MemGPT（2023）：分层记忆及按需换入；Skill：渐进式供给领域方法；长上下文：小规模可直接输入，需实测成本和信息利用。以上跨越表示、组织、访问、供给、记忆与能力，不是互斥技术榜单。模型微调可改善领域语言及行为，但参数不适合作为高频变化、精确可审计事实的唯一来源。

## 08｜回归整体：知识机制的组合与取舍

![面向任务的最小充分知识组合](diagrams/05-composition.svg)

不同机制不处于同一生态位：本体定义领域语义，知识图谱表达显式关系，Wiki 沉淀可复用的叙述性认知，Skill 供给专业方法，RAG 按需发现和获取知识。Wiki 的页面链接不自动具有严格的关系语义，图谱也不自动形成有解释力的专题知识。两者可以互补，但只有精确关系查询、身份治理或多跳推理等需求确实存在时，才值得引入相应结构。

以经营异常分析为例，业务实体和指标定义由受治理的结构化语义确定；指标依赖按需查询结构化关系；专业方法和经验证的历史经验可通过 Skill 或 Wiki 提供；动态事实由权威业务工具获取，原始制度和报告通过检索核实。模型负责理解、提出假设和综合证据，确定性计算及验收机制保障必要的正确性。

统一的是知识访问与治理的契约，而不是所有知识的表示形式。先判断任务需要何种认知，再选择最小充分的知识组合，不以技术组件数量衡量知识工程的先进性。

## 09｜持续演化的风险与治理

![知识演化的可信闭环](diagrams/06-governance.svg)

原始资料作为不可任意改写的证据，仍应标注来源可信度；派生结论记录来源、适用范围、有效时间、证据等级和版本。新资料与旧结论冲突时保留分歧及待确认状态，不能只以最新覆盖；源撤回或变更需更新受影响结论；对有敏感权限的来源，派生知识同样受到权限约束。模型写入先形成候选，风险分级校验、必要人工批准，再发布；避免让生成内容自我引用成伪证据。知识更新不等于参数学习，复用不等于正确性。以真实任务、原文溯源、时效和维护成本评价，随模型能力演进简化架构。

## 本专题心法

- 以源立知：保留来源与证据，不把生成结论变成自证。
- 因义择形：按知识含义与用途选择表示。
- 以用定编：值得复用的认知才提前综合。
- 编取相济：积累稳定知识，按需获取变化事实。
- 辨疑求证：保留不确定性，验证后更新。
- 随智而简：依据实际收益选择最小充分机制。

## 本专题点睛

> 知识工程的进步，不在于让智能每次找到更多资料，而在于让经过验证的认知成为下一次智能的起点。

## 开放研习问题

假设企业的模型能够完美理解自然语言且上下文足够长，是否仍需 Wiki、本体或语义层？从事实变化、权威、重复知识计算及治理的角度判断。何种认知值得沉淀，何种事实必须重新观测？不计正式成绩。

## 教材定位

作为研习篇第四章的跨章深化，关联第五章记忆、第六章能力和第八章进化；不新增正式章节。具体部署、产品及业务实施另行实践，不进入问道主线。

## 关联实践

延伸研读：[问道017 · 检索增强生成](#inquiry/017-rag-evidence)。

[实践003 · 企业业务认知工程：LLM Wiki、业务词典与认知 Skill](#practice/003-business-cognition-wiki)：研究知识组织、认知导航、按需供给与渐进式交付；具体实现及验收单独维护。[GitHub 实践原文](https://github.com/fangfengxiang/agent-inner-cultivation/blob/main/practices/003-business-cognition-wiki/practice.md)。

## 参考资料

- [Karpathy · LLM Wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)，2026-04-04：原始 idea file，三层结构、Ingest/Query/Lint、索引与日志、可选检索。已核对原文；个人经验及设计模式，非通用基准结论。
- [Karpathy · Software Is Changing (Again)](https://www.youtube.com/watch?v=LCEmiRjPEtQ)，2025-06-17：Software 3.0、LLM OS、部分自主性；核对公开视频说明，未声称完整逐字精读。
- [Karpathy · autoresearch](https://github.com/karpathy/autoresearch)，2026-03：program.md、受限实验与评价反馈；核对仓库说明。
- [Lewis et al. · Retrieval-Augmented Generation](https://arxiv.org/abs/2005.11401)，2020：参数与外部知识结合，核对论文摘要。
- [Microsoft Research · GraphRAG](https://www.microsoft.com/en-us/research/publication/from-local-to-global-a-graph-rag-approach-to-query-focused-summarization/)，2024：[官方文档](https://microsoft.github.io/graphrag/)，实体图和社区摘要。
- [RAPTOR](https://arxiv.org/abs/2401.18059)，ICLR 2024：递归聚类及分层摘要，核对摘要。
- [Anthropic · Contextual Retrieval](https://www.anthropic.com/research/contextual-retrieval)，2024：分块补充背景。
- [A-MEM](https://arxiv.org/abs/2502.12110)，2025：[NeurIPS 论文](https://proceedings.nips.cc/paper_files/paper/2025/hash/19909c36f51abc4856b4560aff3d36d6-Abstract-Conference.html)，卡片盒思想与动态记忆组织。
- [MemGPT](https://arxiv.org/abs/2310.08560)，2023：分层记忆及上下文管理。
- [Anthropic · Effective Context Engineering](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) 与 [Agent Skills](https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills)：主动信息获取、渐进披露与可复用能力。
- [W3C OWL 2 Primer](https://www.w3.org/TR/owl2-primer/)：显式语义表示。
- [Lost in the Middle](https://aclanthology.org/2024.tacl-1.9/)，2024：长上下文利用的历史实验；需随模型重测。
- [llms.txt](https://llmstxt.org/)：Jeremy Howard 的网站内容导航提案，不归因卡帕西。
- [研习篇第04章](../../chapters/round-02/r02-04-knowledge-retrieval/lesson.md)、[问道001](../001-context-memory-knowledge/discussion.md)、[问道003](../003-business-cognition-semantics/discussion.md)、[问道007](../007-world-cognition-engineering/discussion.md)。

调研日期：2026-12-14。原始文档与论文摘要、课程归纳及教学假设分别标识；未全面复现或评测各技术。不将未识别的口述英文术语固化为事实。
