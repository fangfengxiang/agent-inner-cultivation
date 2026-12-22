# 用 Harness 封装 LLM 构建 Agent

Build an Agent by Wrapping an LLM with a Harness · 原课第 01 讲 · 约 8 分钟

> 阅读边界：本讲遵循原课公开目录及可核实案例，中文讲解与图解为独立伴读；尚未取得原视频逐段字幕，不能确认讲师逐句话语或画面顺序。源码以 5cc16c23c8dd9f196f26d341b825fac956fc9e7a 为基线，非声称与录课版本完全一致。示例轨迹不冒充模型实测。

## 从一个可以看见结果的问题开始

我们请 AI 整理杂乱的 Downloads 目录。它包含会议纪要、旅行备忘、发票、菜谱和项目记录。真正的目标不是输出一份完美的分类建议，而是让文件进入恰当的目录、原始内容完整保存，最后知道哪些文件已整理、哪些没有。原课公开介绍用这一问题引出 Harness，并在后面的安全、记忆、实践中持续沿用它。

![文件整理前后的真实目标；文件名与类别为教学示例](diagrams/01-before-after.svg)

如果给普通模型发消息，它能写出操作指南、建议文件夹名称或生成代码，却不一定拥有真实目录的数据，也不会因为生成了“移动文件”的文字就改变文件系统。即使模型知识足够，缺少运行机制仍无法兑现任务。由此应当区分三个对象：模型理解怎样做，工具使外部动作成为可能，外层程序负责反复把判断与现实连接起来。

## 让模型选择下一步，而不是只回答一次

课程公开定义的 Harness 是包在 LLM 外的一层代码。它组织多轮模型调用，接收模型选择的工具、动作或消息，并把结果送回模型。文件整理不是一条固定路径：文件名有意义时可能直接得出初步类别；文件名都是 note-1.txt 时则需要先读内容；目录不存在要创建，目录已存在则不必；移动失败要根据错误修正，而不是照着旧计划继续。

![模型与文件环境的闭环；模型不直接执行操作](diagrams/02-loop.svg)

- 用户提出目标；Harness 组装任务、业务指令与工具描述。
- 模型返回一项或多项结构化工具请求，或者自然语言答复。
- Harness 解析请求，检查运行约束，按工具名称分派实际实现。
- 文件工具访问工作目录，产生观察结果；Harness 将反馈加入后续模型请求。
- 模型根据更新后的观察决定继续、调整、询问，或返回最终结果。

把循环画成单向流程会误导读者。关键是工具结果再次进入模型，并影响后续决策。若第一次目录列表为空，模型可以立即结束；发现十份文件才继续。基础循环并不要求每个任务固定消耗某个次数，也不意味着模型的每一轮一定都有工具调用。

## 逐步观察一次文件整理

以下是本站原创的示意轨迹，不是原视频截图，也不是实际 LLM 运行记录。为便于追踪，演示只处理一份文件；原课主题是整理 Downloads，固定版本上游程序实际创建十份合成文本文件。

| 轮次 | 模型请求 / 响应 | 工具执行结果或状态 | 下一步依据 |
| --- | --- | --- | --- |
| 1 | list_files，path 为 . | note-1.txt、note-2.txt | 文件名不足以判断 |
| 2 | read_file，path 为 note-1.txt | meeting: synthetic sample 1 | 内容表明是会议纪要 |
| 3 | create_directory，path 为 meeting | 审批通过后创建 | 目标目录已存在 |
| 4 | move_file，from 为 note-1.txt，to 为 meeting/note-1.txt | 获准并完成 | 现在才能确认移动 |
| 5 | 继续列目录或核查 | 目录实际状态 | 处理剩余项 |
| 6 | 返回结果 | 完成或部分完成说明 | 本轮终止 |

![从用户请求到工具反馈的时序；读、写是不同动作](diagrams/03-sequence.svg)

例如第二轮调用，模型实际表达的是工具名和参数，而非自行读取了文件。以下 JSON 只是用于理解契约的中性格式；不同模型供应商有各自的真实消息结构。

```json
{"tool":"files.read_file","arguments":{"path":"note-1.txt"}}
```

工具返回的数据可以是：

```json
{"text":"meeting: synthetic sample 1\n"}
```

Harness 需要保存该响应对应的是哪次工具调用，并将结果交回模型；如果内容为空、路径非法、结果失败，也应以适当的反馈表达，不能假造一个成功结果。读取、分类与移动是三个不同的决定。这里既有数据流（路径、内容、反馈），也有控制流（请求、校验、执行、再决策），最终业务流表现为目录状态的改变。

## 用最小伪代码理解循环

下面是机制说明，不是 OpenWorker Runtime 源文件，也省略了异步并行、审批、状态持久化、限制、取消及失败恢复。

```python
history = [user_request]
while budget_remaining():
    reply = model.generate(history, tool_definitions)
    history.append(reply)
    if not reply.tool_calls:
        return reply.text
    for call in reply.tool_calls:
        result = dispatch_under_policy(call)
        history.append(tool_result(call.id, result))
return incomplete_result()
```

最后一行不可省略为“无限重试”：任务有资源和时间预算，不可能依靠永远调用模型保证达成目标。无工具调用的最终回复也不等于世界状态已符合要求，文件整理仍应有独立核对。第一讲先看懂循环，审批、记忆和构建工作会分别在后三讲经历。

## 阅读真实 OpenWorker 整理器

上游 organizer.mjs 的 createOrganizer 先注册文件工具，然后声明 Agent 定义。应用自己提供工作目录、模型及活动回调；Harness 提供模型调用与运行机制。

```javascript
await harness.registerTools(await fileTools(directory, activity));
const agent = harness.createAgent({
  name: 'file-organizer-v1',
  instructions: /* 原程序定义先读后移、不覆盖、尊重拒绝 */,
  defaultModel: model,
  tools: [
    'files.list_files', 'files.read_file',
    'files.create_directory', 'files.delete_directory',
    'files.move_file'
  ],
  planning: false, memory: false, scheduling: false
  // 节选省略审批、builtinTools 与 limits
});
```

特别观察三项开关关闭的事实：planning、memory、scheduling 并非这个基础模型工具循环工作的前提。这不保证模型不做任务分解，也不意味着它没有当前对话上下文；只是没有启用 SDK 对应的附加机制。上游还给出 maxModelCalls: 30、maxOutputTokens: 24000、maxOutputTokensPerCall: 2048、summaryTokens: 512，说明这个具体示例有明确的资源边界。

工具的输入定义是模型与应用之间的正式契约。file-tools.mjs 以 namespace: files 注册五种工具：

| 工具 | 参数 | 实际能力 |
| --- | --- | --- |
| files.list_files | path | 返回目录中的名称与是否为目录；最多 100 个条目 |
| files.read_file | path | 读取普通 UTF-8 文件；最大 64 KiB |
| files.create_directory | path | 在限定目录下新建目录 |
| files.delete_directory | path | 仅删除空子目录，不能删除根 |
| files.move_file | from, to | 同一演示文件系统内移动普通文件，不覆盖目标 |

工具不是把 shell 原样交给模型，而是狭窄、可描述的业务接口。文件内容与模型选择仍不确定，但普通文件检查、不覆盖、越界拒绝这些确定性约束由代码保证。上游实现不是任意 PDF、图片内容解析器；第一课开头的分类图片只是表达目标，实际示例可读的是小型 UTF-8 文件。

main 创建全新的临时目录，将 ten samples 放进 files 子目录，状态放进独立 state 子目录，使用 Harness.start 和 setModelProvider，再由 agent.newSession({workspace, scratch:false}) 建立会话。streamWithApprovals 通过 session.send、events、result 观察运行；如果状态是 interrupted，等待用户决定后恢复同一提交。下一讲会说明哪些部分能复用，第三讲再打开这条审批路径。

## 学习所得：模型不是整个 Agent

原作者以文件整理这样能看见前后结果的任务建立直觉，优点是学习者能将每次模型判断与外部变化一一对应。本站的少量补充是：阅读 Agent 时不要只观察输出，要同时看到提交状态、工具事实及最终业务状态。三者可能不一致，例如模型说整理完成但存在被拒绝的移动。不要把预测成功当成执行成功。

若希望亲自观察，先在第五讲的受限演示目录中练习，不直接对真实 Downloads 动手。我们现在保留一个问题给第二讲：既然文件整理器已经拥有 Harness，若把它变成编程助手或客服助手，哪些代码能够保持不变？

## 参考资料

- [原课程](https://www.deeplearning.ai/courses/agent-harness-engineering) · [官方发布公告](https://community.deeplearning.ai/t/new-course-agent-harness-engineering-build-an-agent-by-wrapping-an-llm-with-a-harness/896782) · [公开课程梗概（第三方）](https://readcopilot.ionichina.com/articles/73724)
- [整理器 organizer.mjs](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/skills/openworker-harness-builder/assets/local-script/organizer.mjs) · [文件工具 file-tools.mjs](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/skills/openworker-harness-builder/assets/local-script/file-tools.mjs)：本讲工程事实。
- [SDK README](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/harness/README.md) · [本地脚本指南](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/skills/openworker-harness-builder/references/local-script.md)：SDK 职责与运行方式。
- [源码验证记录](../verification.md) · [研读证据与资料索引](../sources.md)。
