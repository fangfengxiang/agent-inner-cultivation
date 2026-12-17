# Agent 内功心法 · 教材与理论文献库

统一维护课程引用的教材、理论底本及专题精读资源。以知识问题组织教学，不以书目组织章节。资源 ID 稳定；书目更新保留版本信息。以下链接为作者、出版社、大学或官方课程入口；部分仅提供目录或试读，并非全部开放全文。2026-12-12 为目录与来源筛选，不表示已经逐本阅读。

## 主教材：现代 Agent 的知识主线

| ID | 教材与链接 | 用途 |
|---|---|---|
| M01 | [深入理解 AI Agent：设计原理与工程实践](https://bojieli.github.io/ai-agent-book/) · 李博杰 | 现代 Agent 概念与工程主线；动态更新，授课记录实际版本与章节 |
| M02 | [Agentic AI](https://www.deeplearning.ai/courses/agentic-ai) · Andrew Ng / DeepLearning.AI | 官方课程，非出版书籍；工具、反思、规划、协作等方法 |
| M03 | [AI Engineering: Building Applications with Foundation Models](https://github.com/chiphuyen/aie-book) · Chip Huyen，2025 | 补充现代应用工程、模型、上下文、RAG、评估与反馈；不作为经典理论原典 |

## 理论底本：按章节选择，不要求每本通读

| ID | 原著与链接 | 主要知识根基 |
|---|---|---|
| T01 | [Artificial Intelligence: A Modern Approach](https://aima.cs.berkeley.edu/) · Russell、Norvig，第四版 | 理性智能体、环境、搜索、知识表示、规划、概率及决策 |
| T02 | [Speech and Language Processing](https://web.stanford.edu/~jurafsky/slp3/) · Jurafsky、Martin，第三版在线稿 | 语言模型、Token、向量、Transformer、后训练、检索；在线稿须记录日期，Agent 章未完成时不引用其未写内容 |
| T03 | [Hands-On Large Language Models](https://www.llm-book.com/) · Alammar、Grootendorst | 用可视化理解语言模型和表示机制 |
| T04 | [Introduction to Information Retrieval](https://nlp.stanford.edu/IR-book/) · Manning、Raghavan、Schütze，2008 | 倒排索引、相关性、词项权重、向量空间、检索评价 |
| T05 | [Knowledge Representation and Reasoning](https://shop.elsevier.com/books/knowledge-representation-and-reasoning/brachman/978-1-55860-932-7) · Brachman、Levesque，2004 | 逻辑、概念、关系、知识表示与推理边界 |
| T06 | [Reinforcement Learning: An Introduction](https://mitpress.mit.edu/9780262039246/reinforcement-learning/) · Sutton、Barto，第二版 | 状态、动作、策略、价值、奖励、学习与反馈；不等同 LLM Agent |
| T07 | [Feedback Systems](https://fbsbook.org/) · Åström、Murray，第二版 | 动态系统、观测、反馈、稳定性及控制 |
| T08 | [Computer Systems: A Programmer's Perspective](https://csapp.cs.cmu.edu/3e/) · Bryant、O'Hallaron，第三版 | 程序执行、进程、资源、I/O、并发；仅选与 Harness 有关的机制 |
| T09 | [Designing Data-Intensive Applications](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/) · Kleppmann、Riccomini，第二版 | 数据与状态、一致性、事务、事件、故障及分布式系统 |
| T10 | [Multiagent Systems: Algorithmic, Game-Theoretic, and Logical Foundations](https://masfoundations.org/) · Shoham、Leyton-Brown | 多主体、分布式求解、协作、博弈及共同知识 |
| T11 | [Design and Analysis of Experiments](https://www.wiley.com/en-us/Design%2Band%2BAnalysis%2Bof%2BExperiments-p-9781119492443) · Montgomery，第十版 | 对照、随机化、重复试验、因素与交互作用 |
| T12 | [Introduction to Probability](https://stat110.hsites.harvard.edu/) · Blitzstein、Hwang，第二版 | 概率、条件概率、随机变量、期望及不确定性；按需精读 |

## 专题精读：原理学明后再使用

| ID | 原著与链接 | 使用边界 |
|---|---|---|
| S01 | [Agentic Design Patterns](https://link.springer.com/book/10.1007/978-3-032-01402-3) · Antonio Gullí，2025 | 保留在库；第二遍只在解释具体机制时少量引用，主要作为未来独立问道专题的研究资源；不按21种模式组织主教程 |
| S02 | [The Sciences of the Artificial](https://mitpress.mit.edu/9780262537537/the-sciences-of-the-artificial/) · Herbert Simon | 有限理性、设计科学、复杂性；第二遍必要概念简述，系统性思想精读主要留给第三遍 |
| S03 | [The Bitter Lesson](http://www.incompleteideas.net/IncIdeas/BitterLesson.html) · Richard Sutton，2019（文章） | 通用学习与搜索；与问道006关联，区分原文结论和课程推论 |

第三遍另行扩充哲学、认识论、语言、系统科学与设计思想书目。当前不要求学习者预先通读哲学著作。必要的概念定义不因学习阶段而省略。

## 使用及引用契约

章节规划中的 ID 表示拟研读候选，不是已使用来源。正式授课前选取与具体知识点有关的原著，核验实际内容及版本；每章末尾列出实际使用的教材、具体章节/小节/页码（可查时）、贡献知识点、链接及使用边界。区分直接引用、转述、课程推导、例证和推荐延伸阅读。只读过目录或摘要的，不声称精读全文；不能核对的标注待核。正文及章节 references.md 不复制整章原著，不转载未经授权的书籍全文。历史章节保留现有参考入口及其证据限制，不补造精确引用。

每章 references.md 为引用明细唯一来源；正式正文末尾设置「本章参考资料」并链接该文件，网站在教程末尾读取并显示引用清单，且提供统一教材库入口。统一教材库中的条目可以按需补充或重分类；不得为凑数引用不相关著作。论文、规范、实践资料按章维护，跨章常用资料确有需要时才进入统一库。

## 会通篇补充书目（按问题选择）

学习者于2026-12-17授权开放教材权重，M01、M02 不再是第三遍不可替代的主教材；按理论解释力、证据与认知需要选择。新增候选：[Stanford CS329Z](https://cs329z.stanford.edu/)（系统工程）、[CoALA](https://arxiv.org/abs/2309.02427)（认知架构）、[BAIR Compound AI Systems](https://bair.berkeley.edu/blog/2024/02/18/compound-ai-systems/)（系统组合）、[AI Agents That Matter](https://arxiv.org/abs/2407.01502)（成本与评估）、[HarnessTax](https://harnesstax.github.io/)（Harness 比较）；实际引用及适用边界见各章 references.md。
