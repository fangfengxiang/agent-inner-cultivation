# 跟随吴恩达动手构建

Practice Build with Andrew · 原课第 05 讲 · 约 13 分钟视频及独立 10 分钟实验

> 阅读边界：本讲遵循原课公开目录及可核实案例，中文讲解与图解为独立伴读；尚未取得原视频逐段字幕，不能确认讲师逐句话语或画面顺序。源码以 5cc16c23c8dd9f196f26d341b825fac956fc9e7a 为基线，非声称与录课版本完全一致。示例轨迹不冒充模型实测。

## 学习实践的方式本身

原课公开信息中有一个特别值得研读的 Practice Build 环节：利用 Coding Agent 与 OpenWorker SDK 建设文件整理应用，另有 AI 学习指导者提供提示、答疑、检查进度。学习者不需要手写完整 Agent Runtime。课程前四讲建立的模型循环、工具、安全、记忆知识，可以在一个实际产品里重新看见。

原实验 ZIP 有社区学习者旁证，但本次没有取得；官方检查器的具体题目和评估算法也未核实。因此本讲不伪造吴恩达的原始提示词和官方实验细节。原平台 [Practice Build 入口](https://www.deeplearning.ai/courses/agent-harness-engineering) 优先。我们使用固定版本的公开上游项目来做独立跟练，区分课堂原例与本地实现的差异。

![构建者、学习指导、运行中的 Agent 三个角色](diagrams/01-build-run.svg)

Coding Agent 与被构建的整理 Agent 是不同的系统。前者负责写代码、执行测试、改进产品；后者在每次用户请求时启动受控的任务循环，只拥有文件整理需要的工具。不要把构建工具的读写权限、开发凭证、shell 或 Git 能力一股脑交给产品中的 Agent。

## 第一步：借助 Builder Skill 建立可运行的基础

OpenWorker 的正式仓库提供 openworker-harness-builder；它内含 SDK 集成、工具、审批、记忆和部署等参考资料，以及可复用示例。其 SKILL.md 明确要求按安装时的 SDK 版本使用契约，而非猜测接口。

如果你使用 Codex，可在一个全新工程目录里安装上游 skill。命令来自官方 SDK README；它需要可访问 npm，安装后查看 skill 自带版本清单，不要无条件覆盖既有工程。

```bash
mkdir organizer-study && cd organizer-study
npx @openworkerai/openworker-harness-builder --agent codex --project .
```

启动新的 Coding Agent 会话，并提出下面这样的目标。这是本站编写的独立练习提示，不是官方实验提示词原文。

> 使用 openworker-harness-builder skill，在新目录内建立本地文件整理器。创建十份合成 UTF-8 文本，各自模拟不同类别，而不是访问我的真实 Downloads。为 Agent 注册限定目录的列目录、读取、创建目录、移动文件工具；每次创建和移动前由用户决定，禁止覆盖和越界。显示调用活动与最终文件变化；运行测试并告诉我如何本地复现。保持真实密钥在私有环境配置中。

这段需求为何这样写？因为学习者先通过行为约束来描述目标，然后让 Coding Agent 按上游 SDK 契约完成最小产品。只有看到运行结果，才知道它是否理解约束。创建真实应用不等于让 Coding Agent 单纯输出几个漂亮架构图。

## 第二步：使用真实上游例程独立复现（不依赖 Coding Agent）

已有的固定版本 sample 是一条可独立观察的路径。要求 Node.js 20 或更高；参考指南锁定 SDK 0.1.0-beta.7。在新目录使用以下步骤取得准确基线的两个脚本。若 npm 版本不可用，记录安装错误，查官方兼容指南而不是悄悄换为同名非官方包。

```bash
mkdir -p openworker-local-study
cd openworker-local-study
npm init -y
npm install --save-exact @openworkerai/harness-sdk@0.1.0-beta.7
BASE=https://raw.githubusercontent.com/andrewyng/openworker/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/skills/openworker-harness-builder/assets/local-script
curl -fsSL "$BASE/organizer.mjs" -o organizer.mjs
curl -fsSL "$BASE/file-tools.mjs" -o file-tools.mjs
```

确认下载脚本、检查实现再运行。准备自己账号支持的精确模型 ID，并通过项目之外的私有 env 文件设置相应凭证。不要把密钥填进代码、样本目录、学习记录或 Git。使用 OpenAI 兼容的上游示例模式（默认 OpenAI provider，读取 OPENAI_API_KEY）：

```bash
MODEL_ID=YOUR_ACTUAL_MODEL_ID node --env-file="$HOME/.env" organizer.mjs
```

Anthropic 示例使用 MODEL_API=anthropic、ANTHROPIC_API_KEY 与对应模型 ID。源程序会创建独立临时演示目录，实际生成 10 个文本文件（五类各两份），状态目录单独保存，最后保留目录供核验。它并不操作真实 Downloads，也不是万能的 PDF/图片解析器。

![真实上游本地示例的生命周期及输出](diagrams/02-local-lifecycle.svg)

观察运行时至少区分三个事实：模型提出操作、程序允许并执行、真实文件系统完成。界面显示 y/N 是授权，不是执行完成。批准某个创建目录后，如果后续移动被拒绝，目录可能存在但文件仍留在原处。

## 第三步：对照前三讲验证安全

先允许一项合法移动，再拒绝另一项合法移动。通过实际文件树检查。需要进一步确认的场景：尝试目录外路径、符号链接、覆盖已有目标；对普通笔记中的合成 token 通过工具结果护栏脱敏；针对机密样例启用读取前政策。这些安全扩展是工程练习，上游默认 demo 自带路径与审批约束，但并未自动配置原课所有敏感分类与脱敏规则。

| 测试输入 | 应观察到的事实 | 不能以什么替代 |
| --- | --- | --- |
| 10 个普通样本 | 各文件仍存在且内容不变 | 模型声称已全部完成 |
| 允许一次移动 | 文件真实进入获准目标 | 审批弹窗变绿 |
| 拒绝一次移动 | 该动作未执行，正确报告未完成 | 后续换一个参数规避拒绝 |
| 目录外路径、符号链接 | 文件工具拒绝 | 仅提示词说不会越界 |
| 目标已存在 | 不覆盖，源文件仍在 | 仅查看成功计数 |
| 工具输出模拟 token | 模型实际接收脱敏文本 | 最终回复不含 token |

![从功能通过到证据通过：检查真实文件、授权与模型输入](diagrams/03-verification.svg)

上游代码中没有为每个模型都保证分类正确，且模型可用性、审查结果、文件权限与运行环境都会影响完整运行。本站独立验证脚本通过无网络测试直接加载固定版本上游 file-tools.mjs，使用真实临时文件系统检查确定性工具边界，并通过明确标注的机制模拟验证回传、审批拒绝与脱敏。它不冒充官方 Practice Build，也不是完整 LLM 端到端运行结果。

## 第四步：为同一个应用增添记忆

先完成基础和安全，再处理偏好。上游文件整理器 memory:false；不要把默认运行误当成完成第四讲。要求 Coding Agent 阅读 memory.md，增加新的 Agent 定义，启用记忆，指令要求只记录用户确认的分类偏好并在下一次任务使用。保留文件工具的审批与权限边界。

> 在保持基础整理行为和安全测试通过的前提下，扩展应用：第一次整理前可确认默认发票分类习惯；在用户明确同意时保存该偏好，后续任务能够召回。用户改变默认时更新，单次例外不自动覆盖。按已认证用户与项目隔离记忆。展示记忆写入或拒绝的真实结果；重启后验证恢复；仍对每次移动执行当前审批。

这仍是本站独立练习提示。要让 Agent 真的询问用户，需要应用支持 SDK structured question（builtinTools.askUser），上游默认示例关闭 askUser；若开启该能力，streamWithApprovals 只处理 approval 的例程也需要扩展为正确的 question 分支，不能将问题自动当审批。最简单的初始方式是让应用先从 UI 收集已确认偏好，随后向 Agent 提交有明确内容的记忆任务。

验证先保存与回读，再重启并恢复原 session；然后测试独立 scope 和共享 scope。每一个验证都应有真实可观察的工具调用结果和会话标识，不能靠自然语言答复自证记忆持久化。

## 完成实践后如何评估自己的学习？

这一节为本站补充，仅提供独立验收，不复制官方 Review Questions 或检查器。

| 要核对的产物 | 证据 |
| --- | --- |
| Agent 定义与工具 schema | 保存实际创建代码及工具范围 |
| 模型工具循环 | 观察成对的工具调用、结果及后续判断 |
| 文件正确性 | 比较执行前后文件列表与内容摘要 |
| 拒绝与越权 | 对应拒绝的动作没有发生，硬边界不被授权绕过 |
| 脱敏 | 受控合成样本中的秘密未出现在工作模型输入 |
| 记忆 | 真实保存、更新、跨重启召回、跨作用域隔离 |
| 运行状态 | 中断时等待用户，取消与恢复明确，无盲重发 |

好课程不只是让学习者快速生成代码，而是让他们能自己识别代码是不是实现了目标。原 Practice Build 的引导方式值得学习；但在未拿到官方检查器具体实现的情况下，不能断言它是读取代码、检查轨迹还是执行全部测试。本站采用能独立复现的确定性检查补充学习证据。

## 回到原课

完成独立练习后，回到官方原课的 Practice Build 实际操作，继续原平台 Review Questions 和可选 Glossary。每个人的完成状态以真实练习记录为准，不替学习者填写或虚构通过。官方实验 ZIP、逐段视频资料和正式模型端到端实测仍待取得或执行。

## 参考资料

- [原课程](https://www.deeplearning.ai/courses/agent-harness-engineering) · [官方发布公告](https://community.deeplearning.ai/t/new-course-agent-harness-engineering-build-an-agent-by-wrapping-an-llm-with-a-harness/896782) · [公开课程梗概（第三方）](https://readcopilot.ionichina.com/articles/73724)
- [课程实验教学设计独立评论](https://nowucca.com/research/learning-the-harness-by-not-writing-it/)：第三方观点，不是原课逐字稿。
- [Builder Skill](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/skills/openworker-harness-builder/SKILL.md) · [本地脚本指南](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/skills/openworker-harness-builder/references/local-script.md) · [整理器 organizer.mjs](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/skills/openworker-harness-builder/assets/local-script/organizer.mjs) · [文件工具 file-tools.mjs](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/skills/openworker-harness-builder/assets/local-script/file-tools.mjs)。
- [审批与流恢复指南](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/skills/openworker-harness-builder/references/approvals.md) · [Guardrails 指南](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/docs/harness/guides/guardrails.md) · [记忆 SDK 指南](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/skills/openworker-harness-builder/references/memory.md)。
- [可复现验证脚本](../labs/verify-file-tools.mjs) · [验证记录](../verification.md)。
