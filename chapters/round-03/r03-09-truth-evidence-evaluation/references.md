# 本章参考资料

以下链接根据已恢复授课主题重新核验并整理；原对话完整链接清单无法逐项复原，不能称为逐字原清单。只转述思想与研究结果；财务案例、实验参数和评价契约为课程教学示例。

## 认识论、测量与统计

- Edmund Gettier, [Is Justified True Belief Knowledge? (1963)](https://doi.org/10.1093/analys/23.6.121)：认识论反例；非关于人工智能的直接研究。
- Cronbach & Meehl, [Construct Validity in Psychological Tests (1955)](https://doi.org/10.1037/h0040957)：构念效度；应用至 Agent 是课程迁移。
- Judea Pearl, [Causal Inference in Statistics: An Overview (2009)](https://escholarship.org/uc/item/6d71p32b)：结构因果模型、干预与反事实。
- [NIST/SEMATECH e-Handbook of Statistical Methods](https://www.itl.nist.gov/div898/handbook/)：抽样、统计推断与测量方法参考。
- [NIST Dataplot: McNemar Test](https://itl.nist.gov/div898/software/dataplot/refman1/auxillar/mcnemar.htm)：配对二元结果；课堂采用双侧精确二项式检验。
- [Stanford Encyclopedia of Philosophy: Simpson's Paradox](https://plato.stanford.edu/entries/paradox-simpson/)：聚合与分层，不能自动推出因果。
- [Stanford Encyclopedia of Philosophy: Bayes' Theorem](https://plato.stanford.edu/entries/bayes-theorem/)：后验与先验；课堂参数为假设。

## Agent 测评与高校课程

- [Stanford CS329Z: Engineering AI Agents](https://cs329z.stanford.edu/)：工程课程。
- [Harvard CS2680: Agent Evaluation and Benchmarks](https://cs2680.seas.harvard.edu/notes/agent-evaluation)：任务、评分器、基准和时间跨度的课程讲解。
- Zheng et al., [Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena (2023)](https://arxiv.org/abs/2306.05685)：评价器偏差及局限。
- Chen et al., [Metamorphic Testing: A Review of Challenges and Opportunities (2018)](https://hub.hku.hk/handle/10722/254895)：变形关系与测试预言机问题。
- METR et al., [Measuring AI Ability to Complete Long Tasks (2025)](https://arxiv.org/abs/2503.14499)：任务时长跨度、估计的适用边界。
- [METR Time Horizon](https://metr.org/time-horizons/)：历史仪表板（页面注明2026-09-08后已停止主动更新），解读须固定版本。

## 实际基准审计

- OpenAI, [Why SWE-bench Verified no longer measures frontier coding capabilities (2026-02-23)](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/)：138道特定困难任务中59.4%有重大问题；不外推全量。
- OpenAI, [Separating signal from noise in coding evaluations (2026-07-08)](https://openai.com/index/separating-signal-from-noise-coding-evaluations/)：估计 SWE-Bench Pro 约30%任务存在严重缺陷；与前项分母及抽样不同。

以上统计只描述原审计对象与作者结论，不代表本课程独立重复审计结果。
