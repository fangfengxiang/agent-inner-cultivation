# 第十章 · Agent 评估工程

> 认知筑基 · 实际课堂整理。保留原有13节结构、论证、示例、公式及心法；书面化整理，非逐字转录。交互组件重绘为静态 SVG，并保留模拟条件，不等同原交互。

## 01｜评估的本质

![评估的本质](diagrams/01.svg)

Evaluation 依据明确价值标准，对系统实际表现进行观测、比较和判断。漂亮的经营报告若利润数据错误，并不合格；只评表达和美观会奖励错误方向。评价标准决定能发现什么问题，也影响优化方向。评估首先是价值定义问题。

## 02｜从传统软件测试到 Agent 评估

![从传统软件测试到 Agent 评估](diagrams/02.svg)

| 维度 | 传统测试 | Agent 评估 |
|---|---|---|
| 输入 | 明确参数 | 自然语言、任务、环境 |
| 路径 | 相对确定 | 动态变化 |
| 正确结果 | 通常明确 | 多个合理答案 |
| 次数 | 单次往往可判定 | 常需重复运行 |
| 验证 | 断言、状态检查 | 断言、语义、真实结果 |
| 对象 | 程序逻辑 | 智能与工程整体 |

传统软件也有并发、网络等不确定性；Agent 额外存在模型行动选择变化。固定业务契约、安全边界、验收标准，而不是强制每次相同的步骤。验证必要确定性，容纳有价值的不确定性。

## 03｜Agent 评估的六个基本概念

![Agent 评估的六个基本概念](diagrams/03.svg)

参考 Anthropic Demystifying Evals for AI Agents：Task（任务及成功标准）、Trial（一次独立执行）、Trace / Transcript（可观测轨迹）、Outcome（实际结果）、Grader（评价机制）、Eval Harness（测评运行体系）。Agent Harness 完成业务任务，Eval Harness 控制测试环境、组织实验、收集与评分。不能为了高分偷偷改动被测生产逻辑。

## 04｜评估到底应该评什么？

![评估到底应该评什么？](diagrams/04.svg)

预约客服声称成功，不代表实际成功。检查预约订单是否存在、时段、项目、状态、是否重复、权限及回复与事实是否一致。结果评估看交付正确性；过程评估看约束及行动；效率评估看耗时、Token、调用；稳健性评估看歧义、异常等条件变化。正确数据若来自越权读取，仍不合格。Output 与 Outcome 必须区分。

## 05｜三种评估器：程序、模型与人

![三种评估器：程序、模型与人](diagrams/05.svg)

Code-based Grader：数值比较、JSON、测试、数据库状态、权限检查，确定性强；LLM-as-a-Judge：语义、分析质量、表达，灵活但有偏差；Human Evaluation：领域专家、用户体验、复杂价值取舍，成本较高。财务数值与权限优先程序，口径用领域规则与证据，归因用模型及专家抽检，表达用模型。模型裁判可能偏好长度、答案顺序或自信解释，应明确 Rubric、参考事实、人工样本和定期校准。评估器本身也是被测系统的一部分。

## 06｜为什么一次测评不能证明 Agent 可靠？

![为什么一次测评不能证明 Agent 可靠？](diagrams/06.svg)

pass@k 表示 k 次至少成功一次，pass^k 表示 k 次全部成功。独立同分布教学假设下，单次成功率 p：pass@k=1-(1-p)^k，pass^k=p^k。p=0.8,k=3，分别为99.2%和51.2%。原模拟器 p 从10%至100%，k 从1至10。真实指标需从重复试次估计，注意相关性，不能默认独立。探索任务可允许多次尝试，财务取数或业务操作更重稳定性。能做到与能稳定做到是不同能力。

## 07｜数据集：如何构造试炼场？

![数据集：如何构造试炼场？](diagrams/07.svg)

正常、边界、歧义、异常、对抗、历史错题。财务例子分别为上月营业收入、同期收入为零、我们院经营情况、查询超时、越权机构、药品毛利率旧口径。缺失信息时正确行为可能是澄清，而非数字。

```json
{"case_id":"finance-001","input":"查询上个月的药品毛利率","fixture":"finance-snapshot-v1","expected":{"metric_id":1339,"value":23.5,"unit":"%"},"assertions":["metric_definition_correct","organization_authorized","numeric_result_correct"]}
```

23.5%为虚构测试值。固定日期、身份、组织范围；数据集版本化，保留留出测试集，避免只优化已知题。

## 08｜Trace：从结果评价走向问题归因

![Trace：从结果评价走向问题归因](diagrams/08.svg)

示例轨迹中意图正确、加载旧口径、工具参数遵循旧口径、程序准确执行、报告引用错误结果，优先排查知识版本治理。可能问题层次：Model 推理；Prompt 规则；Context 选择与污染；Knowledge/Memory 事实与经验；Tool/Skill 契约与方法；Harness 调度、状态、授权；Evaluator 标准本身。Trace 缩小排查范围而非证明因果，通过重放、固定变量、替换组件与对照实验验证。采集可观测工具调用、结果、版本、时间、状态、产物并脱敏，不要求隐藏内部推理。评估发现问题，观测提供线索，实验验证根因。

## 09｜Skill 工程如何进行科学测评？

![Skill 工程如何进行科学测评？](diagrams/09.svg)

以重剑 greatsword 为例，评价 SKILL.md 文本不等同实际效果。固定模型、Harness、任务、工具、环境、预算和评分标准，干净工作空间；A 不加载 Skill、B 加载 Skill，重复独立运行，采集轨迹、产物、结果。

| 模拟指标（每组100次） | A | B |
|---|---:|---:|
| 任务成功率 | 72% | 86% |
| 架构约束符合率 | 68% | 91% |
| 无关改动控制通过率 | 65% | 88% |
| 回归测试通过率 | 84% | 93% |
| 相对平均成本 | 1.00 | 1.18 |
| 平均耗时 | 48秒 | 56秒 |

模拟数据非真实测试。独立重试、单次成本稳定且允许重试至成功的假设下，成功期望成本=单次成本/成功率，A≈1.39、B≈1.37。需结合成功率、成本、延迟、风险与统计不确定性；上述数据不证明实际 Skill 有效或显著差异。Skill 价值由真实任务边际价值决定，同理可测 Prompt、Context、Memory、Tools、Harness。

## 10｜从综合评分到多维度评估

![从综合评分到多维度评估](diagrams/10.svg)

Gate 是不可补偿的必要约束，如权限与核心数据正确性；Score 在满足约束后比较质量、效率、成本。原教学滑块：事实正确性权重50%、表达30%、效率20%，默认95、90、80分，综合90.5分；安全通过、事实≥90且综合≥80才验收。阈值与权重非实际业务规定。类似带约束的多目标优化，不追求无边界最高分。

## 11｜企业级 Agent 自动化测评平台

![企业级 Agent 自动化测评平台](diagrams/11.svg)

测评管理→Eval Runner（并发、重复试次、环境隔离）→业务 Agent SSE/API、Coding Agent CLI/SDK、Skill 装载→证据采集 Trace/Output/Outcome/Artifact→程序、模型、人工评估→报告、归因、回归门禁。

黑盒看输入输出及外部结果；白盒看组件和状态；灰盒看端到端加可观测轨迹。SSE 只是 Runner 的实现之一，不应成为领域抽象。

```go
type Runner interface {
    Run(ctx context.Context, task TestCase) (Trial, error)
}
type Evaluator interface {
    Evaluate(ctx context.Context, task TestCase, trial Trial) (Evaluation, error)
}
```

未开放 Trace 时先做黑盒，工具、安全、归因未获证据则标未验证或补外部状态。阶段一数据集、SSE、程序与模型评价、报告；阶段二版本、重复、A/B、Skill；阶段三 Trace、工具模拟、历史重放、多轮；阶段四 CI/CD、生产反馈、校准与经验改进。LangWatch 为可借鉴的观测、场景模拟、混合评价实践，不必照搬整套系统。

## 12｜评估驱动开发：从 Evals 到持续进化

![评估驱动开发：从 Evals 到持续进化](diagrams/12.svg)

Eval-Driven Development 借鉴 TDD：定义价值→建立基线→分析偏差→实施改进→回归评估→沉淀经验。Capability Evals 探索能力边界，Regression Evals 保护已有能力；成熟的新能力纳入回归。机构简称识别改善后，应保留对应测试。Goodhart 定律提醒固定指标被直接优化后可能失去度量价值，使用留出数据、真实业务反馈及独立评估。评估是价值的观测手段，而不是价值本身。

## 13｜本章心法

![本章心法](diagrams/13.svg)

- 以值立尺：先明所求之价值，再立衡量之尺度。不可让容易度量的指标，取代真正重要的目标。
- 循实求真：不以言辞论成败，不以表象断因果。以真实行为与客观结果检验系统。
- 以界衡优：先守不可逾越的边界，再追求质量、效率与成本之间的最优取舍。
- 以证求进：改进必须经过对照与验证。知其增益，察其代价，守其已有，方可称进。

四条从价值定义、认识论、约束优化、科学实验独立提炼，不与图解数量对应；循实求真与事实有据、知行相验相通，应深化已有心法而非重复命名。

> 权，然后知轻重；度，然后知长短。
>
> ——《孟子·梁惠王上》

> 听其言而观其行。
>
> ——《论语·公冶长》

以实证智，以证求进。评估不是给智能打分，而是让智能的价值、边界与进步能够被证明。

## 参考资料

- [Anthropic · Demystifying Evals for AI Agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)
- [OpenAI · Evaluation Best Practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices)
- [OpenAI · Testing Agent Skills Systematically with Evals](https://developers.openai.com/blog/eval-skills)
- [LangWatch · Agent Evaluation Framework](https://langwatch.ai/blog/framework-for-evaluating-agents)
- [LangWatch · Testing Skills with Scenario Simulations](https://langwatch.ai/blog/how-we-test-agent-skills-with-scenario-simulations)

参考入口取自实际课堂，归档时未重新核查全文及链接。分类、架构与心法为课程归纳，案例和实验数据为教学示例。
