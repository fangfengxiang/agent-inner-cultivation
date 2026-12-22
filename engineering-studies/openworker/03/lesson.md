# Agent 安全：实现 Guardrails

Agent Safety: Implementing Guardrails · 原课第 03 讲 · 约 8 分钟

> 阅读边界：本讲遵循原课公开目录及可核实案例，中文讲解与图解为独立伴读；尚未取得原视频逐段字幕，不能确认讲师逐句话语或画面顺序。源码以 5cc16c23c8dd9f196f26d341b825fac956fc9e7a 为基线，非声称与录课版本完全一致。示例轨迹不冒充模型实测。

## 文件整理成功，不代表整理得安全

我们仍然使用同一个文件整理 Agent。第一讲解决了能做什么，第二讲解决怎样复用运行机制。现在设想 Downloads 中不仅有会议纪要和普通票据，还可能有配置文件、包含凭证的笔记和不希望被擅自移动的机密文档。

课程公开梗概列出三个具体风险：禁止读取敏感文件；在文本进入 LLM 之前脱敏 API key；移动机密文件之前获得批准。它们看似都属于安全，实际作用在三处不同的边界。以下使用合成文件与虚构标记来说明，不声称是原视频文件名。

![三个问题在三道不同边界处理：读取前、结果回传前、写动作前](diagrams/01-three-boundaries.svg)

## 第一种风险：不应该读取的文件

假设工作目录包含普通 note-1.txt 和敏感 private-config.txt。如果指令只写“勿读取敏感文件”，模型可能基于含糊文件名误判，或受到文件内容中伪造指令的干扰。安全不能只依靠模型自愿遵守。

最直接的办法是当模型请求 files.read_file 时，在实际读取之前由程序判断权限。若策略不允许，不打开文件，向模型返回安全的拒绝反馈，再让它处理其他内容。

固定版本 file-tools.mjs 的 scoped 函数不接受绝对路径、上级目录跳转和符号链接，逐级检查路径，确认处于演示目录内；工具回调还确认 context.workspace 的 realpath 与注册时的 root 相同。read_file 仅接受普通文件，大小不超过 65536 字节。上游的这些措施是路径和输入边界；它并没有自动识别根目录内所有业务机密，例如 private-config.txt 仍需配置文件政策。应用层校验不是 OS 隔离：示例明确假定没有其他进程并发替换目录条目。

为了复现原课主题，可以在应用回调读取前附加一条机密文件规则，也可用 SDK beforeTool hook。下方是根据官方 Guardrails 指南改写的示意配置；isAllowedRead 由应用实现并应在实际读取点复核，不能把示意函数当成生产权限判断。

```javascript
import { hook } from '@openworkerai/harness-sdk';
const readPolicy = hook.beforeTool({
  name: 'demo-read-policy',
  tools: ['files.read_file'],
  run: async ({ arguments: args }) =>
    await isAllowedRead(args.path)
      ? { action: 'allow' }
      : { action: 'block', code: 'READ_NOT_ALLOWED',
          feedbackToModel: 'Skip the restricted file.' }
});
```

阻断应发生在文件被打开之前。工具参数检查或 beforeTool 拦截返回未执行的安全错误；向 LLM 反馈时仅说明拒绝，不带原始秘密。文件名本身可能敏感，列表工具也应使用同一授权边界。业务权限检查还要覆盖用户角色、租户、文件标签、策略变更，而不只是字符串匹配。

## 第二种风险：允许读取，却不应原样发送模型

假设 note-2.txt 是允许读取的普通笔记，但在文本中误粘贴了一段模拟凭证。我们允许本地应用读取它用于归类，不允许模型供应商、模型上下文或不适当的日志看到完整值。

这就不能仅靠第一种路径规则解决。需要在工具结果生成之后、内容送入模型之前拦截或脱敏。源码中 file-tools.mjs 把文本作为 {text: ...} 返回，SDK 官方指南支持针对特定工具结果配置 guard.regex 规则。以下使用完全虚构的 DEMO_TOKEN 前缀，仅表示位置和工作方式；不是对实际 API key 识别率的承诺。

```javascript
import { Harness, guard } from '@openworkerai/harness-sdk';
const harness = await Harness.start({
  stateDir,
  guardrails: {
    toolResults: [{
      tools: ['files.read_file'],
      rules: [guard.regex({
        name: 'demo-token',
        pattern: /DEMO_TOKEN_[A-Za-z0-9]{12}/g,
        action: 'redact',
        replacement: '[redacted]'
      })]
    }]
  }
});
```

![内容脱敏的输入、转换和输出；秘密不进入工作模型](diagrams/02-redaction.svg)

| 数据位置 | 示例 |
| --- | --- |
| 原始合成文件 | 会议记录 DEMO_TOKEN_ABCDEF123456 |
| 应用读取结果 | 同上，处于受控执行边界 |
| 结果检查与替换 | 将匹配到的部分变为 [redacted] |
| 工作模型收到 | 会议记录 [redacted] |
| 业务用途 | 仍然能判断属于会议资料 |

为什么不能等模型返回前再过滤？因为模型已收到了原文。输出 guard 有自己的价值，却不能撤销之前的泄露。还要注意工具结果已产生时 afterTool 阻断不是“工具没执行”；若动作有副作用，不可为取得结果而盲目重放。

正则只是一个检测器；编码、分段、未知格式可能误判或漏判。源指南还提供模型辅助检查，并强调无效、超时等不可自动当成允许；可靠检测需要标注真实样本和测试。另一个边界是应用自己写的 activity 回调、trace、控制台；不能由于模型未见原文就宣布整个系统没有外泄。以下章节实验使用的全部凭证都是虚构字符串。

## 第三种风险：移动文件之前征求用户批准

假设模型认为某份会议资料应移动到 meeting/note-1.txt。是否应该移动它？如果文件带有机密标签，用户可能希望它保留原处。模型可以建议动作，却没有自动获得授权。

上游 organizer.mjs 比仅对机密文件询问更保守：它对创建子目录、删除空目录和移动文件均要求审批，常规读取不要求。真实配置节选：

```javascript
approvals: {
  mode: 'only',
  tools: [
    'files.create_directory',
    'files.delete_directory',
    'files.move_file'
  ]
}
```

应用必须展示工具名与实际参数。例如源路径与目标路径、允许一次还是拒绝。若获准，还要通过硬权限及工具自身检查；拒绝意味着不能执行该动作，模型应选择其他合法路径或者报告残余任务。

![人机审批后的分支及恢复；拒绝不是异常重试信号](diagrams/03-approval.svg)

固定版本审批指南声明 always 为默认询问；only 选择需询问的工具；auto 用审查模型评估符合条件的调用，不确定时仍询问人；never 跳过审批审核但不跳过硬政策。一次授权与会话授权不同，后者可能覆盖当前会话同一工具后续其他合法参数，并跨重启保存，因此变更动作优先用 once。

### 为什么要恢复同一次执行？

真实 streamWithApprovals 的核心顺序是 session.send 后消费 events，读取 result；interrupted 时根据 pending.kind 处理。approval 才显示批准界面，其他中断类型不能假装审批。调用 session.respond 后使用 session.resumeStreamed(stream.checkpoint()) 延续同一提交。以下是高度简化节选：

```javascript
await session.respond(pending, {
  decision: allowed ? 'once' : 'deny'
});
stream = await session.resumeStreamed(stream.checkpoint());
```

如果用户批准后应用重新发送“整理全部文件”，会产生新的回合，可能再次提出已经执行过的操作。应该利用同一提交与游标恢复；关闭界面观察不等于 cancel。活动事件也要按 sessionId、turnId、callId 等身份去重，不能因重复展示而重复执行。

## 同一文件经历三道检查

| 情况 | 读取前策略 | 工具结果策略 | 写动作审批 |
| --- | --- | --- | --- |
| 目录外路径 | 拒绝 | 无结果 | 无动作 |
| 目录内禁止文件 | 拒绝 | 无结果 | 无动作 |
| 普通文档中模拟 token | 允许 | 脱敏 | 按策略询问 |
| 合法但机密文件拟移动 | 允许读取已授权内容 | 必要时脱敏 | 用户决定 |
| 用户批准越界动作 | 硬权限仍拒绝 | 不适用 | 批准不覆盖权限 |

上游 move_file 先使用 link 创建唯一目标，再 unlink 源；如果后一步失败会明确报告 destinationCreated、sourceRetained、completed:false。模型应核实两边状态，而不是将错误简单视为“什么都没发生”。这是真实工程中非常值得学习的副作用语义。

## 工程补充：不要把控制边界混在一起

Guardrail 是检查策略：例如阻断、脱敏或失败挂起。Approval 是特定动作的授权过程。Sandbox 是外部执行环境的隔离。Tool 自身的域约束确保命令防止越权或不合法状态。四层各有作用，不能相互替代。固定版本指南说明 hooks/guardrails 可在 user input、model output、tool arguments、tool result 等位置执行，必要检查不可用时进入 safety interruption，而不是无条件放行。

本站独立测试直接运行上游文件工具回调，覆盖路径越界、符号链接、覆盖目标、非空目录等确定性边界；另外用合成字符串模拟脱敏、用受限测试模型模拟批准和拒绝。它们证明的是相应测试场景，不是正式安全审计或模型可用性的全部证明。详见 [验证记录](../verification.md)。

## 参考资料

- [原课程](https://www.deeplearning.ai/courses/agent-harness-engineering) · [官方发布公告](https://community.deeplearning.ai/t/new-course-agent-harness-engineering-build-an-agent-by-wrapping-an-llm-with-a-harness/896782) · [公开课程梗概（第三方）](https://readcopilot.ionichina.com/articles/73724)
- [Guardrails 指南](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/docs/harness/guides/guardrails.md)：配置、输入/工具/结果/输出边界、失败语义。
- [审批与流恢复指南](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/skills/openworker-harness-builder/references/approvals.md) · [整理器 organizer.mjs](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/skills/openworker-harness-builder/assets/local-script/organizer.mjs)：审批、同一提交的恢复。
- [文件工具 file-tools.mjs](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/skills/openworker-harness-builder/assets/local-script/file-tools.mjs)：目录约束、文件大小、禁止覆盖及部分失败。
- [OpenShell 执行边界](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/docs/harness/guides/openshell.md)。
