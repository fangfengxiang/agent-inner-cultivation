# 第七章 · Harness 工程

> 认知筑基 · 2026-12-09 实际课堂整理。按十二节原结构保留论证、案例、公式与主要内容，非逐字转录。原课堂交互图重绘为 SVG，模拟器保留计算公式与示例。

以工程承载智能，以秩序驾驭不确定性。

## 01｜Harness 的本质

![Harness 的本质](diagrams/01.svg)

前六章分别学习上下文、记忆、知识、工具、规划、编排与反思。本章研究这些能力如何组织成能够持续、可靠运行的 Agent。

从能力构成理解：Agent ≈ Model + Context + Tools。从系统架构理解：Agent ≈ Model + Harness。Harness 的英文原意包含马具、挽具以及驾驭、利用力量的含义。大模型主要提供推理与生成能力，并不天然拥有持续运行机制、业务权限、工具执行环境、持久化状态与结果验证体系。Harness 为模型提供运行条件。

**Harness 不是更复杂的 Prompt，而是智能的运行载体与控制机制。模型提供智能，Harness 组织智能。**

## 02｜Harness 与其他概念的边界

![Harness 与其他概念的边界](diagrams/02.svg)

Harness 并非统一行业标准架构。不同产品职责划分不同。课程采用广义定义。

| 概念 | 本质职责 |
|---|---|
| Model | 智能与推理 |
| Prompt | 指导行为 |
| Skill | 可复用方法与流程 |
| Tool | 观测与行动 |
| Agent Loop | 持续决策与执行 |
| Sandbox | 受控执行环境 |
| Harness | 组织、约束与协调运行 |
| Agent Framework | 构建 Agent 的工程基础 |
| Agent Platform | 开发、部署、管理与运营 |

Agent Loop 是运行核心之一，不是全部；Framework 可提供 Harness 实现，Platform 可承载多个 Harness。逻辑职责不代表物理部署。企业可复用成熟 Harness，外建业务平台，不必重写运行机制。

## 03｜Agent Loop：Harness 的运行核心

![Agent Loop：Harness 的运行核心](diagrams/03.svg)

典型路径：构建上下文，调用模型，解析决策，执行校验，执行工具，记录结果，判断结束。模型也可能直接回答、澄清或等待人工审批。

Go 风格伪代码（不是生产可用代码）：

```go
func Run(ctx context.Context, task Task) Result {
    for budget.Allow() {
        input := contextBuilder.Build(task, state)
        decision := model.Invoke(ctx, input)
        if decision.IsFinal() {
            if verifier.Pass(decision.Result) {
                return Success(decision.Result)
            }
            state.RecordFeedback("验收未通过")
            continue
        }
        if !policy.Allow(decision.Action) {
            state.RecordDenied(decision.Action)
            continue
        }
        result := executor.Execute(ctx, decision.Action)
        state.Record(result)
    }
    return Incomplete(state)
}
```

实际系统还需要错误处理、取消、超时、并发、审批及状态持久化。模型可以提出结束任务，任务是否真正完成由相应验收机制判定。

## 04｜Harness 的七大核心职责

![Harness 的七大核心职责](diagrams/04.svg)

| 职责 | 工程含义 |
|---|---|
| 认知供给 Context Management | 选择、组织、压缩与注入信息 |
| 能力供给 Capability Management | 发现、加载、注册与调度工具 |
| 任务运行 Execution Loop | 驱动模型推理、行动与反馈 |
| 状态管理 State Management | 记录运行事实，支持中断与恢复 |
| 边界控制 Policy & Guardrails | 权限、资源、预算、安全与审批 |
| 验证纠偏 Verification & Reflection | 检查结果、修正错误、控制迭代 |
| 运行观测 Observability | Trace、日志、耗时、成本与证据 |

逻辑职责不等于七个模块、七个微服务或七个 Agent。简单业务 Agent 可以只有运行循环、几个工具、Skill、权限校验和验证器，随复杂度扩展。**完备的是职责，而不是组件数量。**

## 05｜Session、Context、Memory 与 State

![Session、Context、Memory 与 State](diagrams/05.svg)

| 概念 | 回答的问题 |
|---|---|
| Session | 这次会话或运行发生过什么？ |
| Context | 模型此刻能使用什么信息？ |
| State | 任务当前处于什么状态？ |
| Memory | 哪些历史信息值得未来复用？ |

Coding Agent 已运行三小时，经历工具调用、上下文压缩与代码修改。Session 保存运行事件；Context 可只加载最近信息及摘要；State 记录未完成的任务；Memory 保存经验证的经验。Anthropic 的 Managed Agents 架构将持久化会话与模型上下文窗口分开，使历史可按需获取，而非让压缩成为唯一保存方式。

与问道001关联：知识与记忆是认知资产，上下文是认知视图；运行历史也不等于当前上下文。

## 06｜Control Plane 与 Execution Plane

![Control Plane 与 Execution Plane](diagrams/06.svg)

借鉴云原生控制面与执行面：控制面决定如何运行，执行面落实行动。模型和 Harness 可以部署在云端，数据库查询、内部 RPC 与执行环境在企业内网，通过受控接口连接。Anthropic 工程实践也将模型运行循环、沙盒、持久 Session 分离，便于独立恢复或替换。

拥有工具调用能力不等于拥有底层凭证。敏感凭证可保存在独立授权服务，而非直接交给能执行任意代码的 Agent。

## 07｜长期运行：如何跨越上下文窗口？

![长期运行：如何跨越上下文窗口？](diagrams/07.svg)

假设 Agent 运行八小时，可能遭遇压缩、断网、模型切换、容器重启、审批等待。若所有状态只存在上下文中，任务容易失去连续性。

Anthropic 长任务 Coding Agent 实验采用初始化与增量开发阶段：建立功能清单、启动脚本、进度记录，后续读取资产，每次完成部分工作并留下测试和进度证据。检查点、持久化与恢复、状态重建、幂等执行、渐进交付都是成熟软件工程思想。

**上下文可以重建，任务不能丢失。**

## 08｜Harness Engineering 的另一层含义

![Harness Engineering 的另一层含义](diagrams/08.svg)

不仅是开发 Agent Runtime，也包括改造工作环境，使 Agent 更容易理解、执行和验证。OpenAI 的 Harness engineering 实践将工程知识、执行计划、架构规则、自动化测试及反馈组织到代码仓库中，并利用机械化校验约束演进。

运行时 Harness：Loop、Session、工具调度、权限、沙盒、恢复。环境侧 Harness（课程归纳）：AGENTS.md、领域文档、Skill、测试、架构约束、CI/CD。

课程仓库就是例子：Markdown 是知识源，AGENTS.md 定义维护规范，构建脚本检查章节、题库、图解完整性。这些不直接增强模型参数，却能改善理解、遵循约定和可验证修改。

## 09｜为什么同一个模型在不同 Harness 中表现不同？

![为什么同一个模型在不同 Harness 中表现不同？](diagrams/09.svg)

教学模拟：任务需要信息获取、模型决策、工具执行、结果验证四环节均成功，且假设各环节独立。成功率 P = p_info × p_reason × p_exec × p_verify。

| 模拟场景 | 信息 | 决策 | 执行 | 验证 | 端到端 |
|---|---:|---:|---:|---:|---:|---:|
| 初始 | 80% | 90% | 85% | 80% | 48.96% |
| 仅优化模型 | 80% | 100% | 85% | 80% | 54.4% |
| 优化运行工程 | 95% | 90% | 98% | 98% | 82.11% |

原课堂可调四个概率（50%–100%），此处保留公式与初始示例。不是实测数据，实际环节未必独立。系统能力受到各环节及其协同关系制约。表现不好可能是知识、上下文、工具、状态、验证等环节故障，找到瓶颈比盲目升级模型更重要。

## 10｜企业级 Harness：自己做还是复用？

![企业级 Harness：自己做还是复用？](diagrams/10.svg)

企业业务平台 → 领域适配层（领域 Skill、数据契约、业务工具）→ 运行接口层（Run、Session、Event、Approval）→ 可替换 Harness → 基础设施与模型（Model、Sandbox、Storage、Network）。

| 路线 | 适用场景 |
|---|---|
| 直接使用 | 快速验证业务价值 |
| 薄封装 | 多业务接入、统一运行接口 |
| 深度改造 | 现有机制不能满足关键需求 |
| 自研 | 特殊约束或明确核心竞争力 |

企业应掌握领域知识、业务能力、数据契约、权限、验收与运行接口，不必掌握所有 Loop 实现细节。先复用并验证闭环，再决定改造或自研。不同 Harness 的事件、审批、状态与恢复机制存在差异，不宜过早抹平。

## 11｜Harness 也需要持续进化

![Harness 也需要持续进化](diagrams/11.svg)

很多机制是针对当前模型局限的补偿。模型进步后，某些补偿可能多余。Anthropic 特定实验报告较早模型所需上下文重置策略，在另一能力更强的模型上不再必要。

长期约束：权限、事务、幂等、资源限制、审计与验收契约，源于业务及系统本身。阶段性补偿：固定反思轮数、特殊提示技巧、强制任务拆分、特定上下文策略，源于当前模型局限。前者长期维护，后者随模型变化重新测评；不能仅凭模型升级删除安全约束。

好的 Harness 不仅能够增加机制，也能删除不再必要的机制。

## 12｜Harness 工程七大心法

![Harness 工程七大心法](diagrams/12.svg)

- 智工相济：智能负责不确定性，工程保障确定性。
- 各司其职：明确模型、能力、状态与控制的边界。
- 以态驭繁：显式维护运行事实，保障任务连续性。
- 能力有界：以权限、契约、沙盒和预算控制行动。
- 环境可读：让知识、规则与工程环境易于智能理解。
- 闭环有证：以真实反馈、验证与验收控制任务。
- 随智而简：随着模型能力演进，持续审视并精简机制。

> 不以规矩，不能成方圆。——《孟子·离娄上》

> 为学日益，为道日损。——《道德经》第四十八章

前者强调约束与秩序，后者启发去除不必要复杂度。

**智有所依，行有所界，变有所守。Harness 的价值，不在于束缚智能，而在于让智能在可靠的边界内充分发挥。**

## 参考资料

- [深入理解 AI Agent](https://bojieli.github.io/ai-agent-book/)
- [OpenAI · Harness Engineering](https://openai.com/index/harness-engineering/)
- [Anthropic · Effective Harnesses](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)
- [Anthropic · Scaling Managed Agents](https://www.anthropic.com/research/managed-agents)
- [Anthropic · Harness Design](https://www.anthropic.com/research/harness-design-long-running-apps)

保留原课堂参考入口。本次归档未重新验证链接与逐条引用；课程归纳、图解及模拟案例不冒充原研究分类或实测结果。
