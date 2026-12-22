# Agent 记忆

Agent Memory · 原课第 04 讲 · 约 5 分钟

> 阅读边界：本讲遵循原课公开目录及可核实案例，中文讲解与图解为独立伴读；尚未取得原视频逐段字幕，不能确认讲师逐句话语或画面顺序。源码以 5cc16c23c8dd9f196f26d341b825fac956fc9e7a 为基线，非声称与录课版本完全一致。示例轨迹不冒充模型实测。

## 上次已经问过，为什么还要再问一次？

延续文件整理 Agent：我们第一次运行时告诉它，“发票按月份存放，会议资料按项目归类；不要将私人资料移入共享目录。”下次又有新的文件需要整理，理想的体验是 Agent 知道与该用户相关的偏好，不必重复询问。课程公开介绍以一次澄清、后续复用偏好来引出记忆，并涉及其他记忆架构、上下文压缩。

不同用户可能采用不同规则，所以把某个人的习惯硬编码进所有 Agent 的系统提示词并不合适。也不能把整个历史不经筛选地塞进每个模型请求：这会增加上下文负担，暴露不相关信息，并可能使已经被更正的事实继续影响判断。

![首次确认偏好、保存选定事实、后续召回并执行](diagrams/01-preference.svg)

第一轮：请求整理发票。模型发现没有明确分类准则，问用户按类型还是按时间整理；用户确认按月份。此偏好可以被保存为独立事实。第二轮：新文件到来，模型召回相应偏好，但如果用户明确说“这次按供应商分组”，当前请求优先；是否更新长期默认值应区分“这次例外”与“今后都这样做”。

## 记忆到底保存的是什么？

我们将同一文件整理对话中的三个对象区分开来：

| 对象 | 例子 | 目标 |
| --- | --- | --- |
| 会话历史 | 用户的原始请求、工具调用、批复、回复 | 保存已经发生的交互 |
| 专用记忆 | 发票默认按月份归类 | 选择性保存可复用事实 |
| 当前上下文 | 本轮任务、近期事件、取回的偏好、必要摘要 | 支持当前模型决策 |

记忆不是自动将全部聊天变为长期事实。它有选择、有作用域、有写入与读取的成本。记录“用户批准过移动 A 文件”也不意味着未来 B 文件可以自动获得批准。真正的动作仍遵循第三讲的当前权限规则。

![历史、记忆库与当前模型上下文：不同数据生命周期](diagrams/02-context.svg)

如果带上一段已经确认的偏好，只需本次使用，可以由应用从结构化设置中取出并注入；如果希望 Agent 主动记录非结构化事实，可以启用 SDK 专用记忆工具。向量检索不是“记忆”这个概念的必需定义，也并非当前固定版本 OpenWorker 记忆工具的实现。

## OpenWorker 的真实记忆工具

固定版本 Builder Skill 的 memory.md 给出独立项目助手示例。上游默认的文件整理脚本仍然是 memory:false；以下配置是对照记忆指南的扩展方向，而不是对上游 organizer.mjs 的既有能力描述。

```javascript
// 新定义，示意：工具、指令、审批等应继承应用的正确配置
const agent = harness.createAgent({
  name: 'file-organizer-memory-v1',
  instructions: approvedInstructions,
  defaultModel: model,
  tools: fileToolNames,
  memory: true,
  approvals: { mode: 'always' }
});
```

启用后 Harness 提供模型可调用的记忆工具。下方表格来自固定版本参考文档的独立转述。

| 工具 | 作用 |
| --- | --- |
| memory_remember | 以 summary/content 保存事实，返回 ID、revision |
| memory_search | 根据 query 进行不区分大小写的字面文本搜索 |
| memory_read | 根据 id 读取完整记录 |
| memory_update | 依据 id、expected_revision 更新 |
| memory_forget | 依据 id、expected_revision 移除活动记录 |

每个 scope 最多 128 条；summary 最多 240 个 UTF-8 字节，content 最多 2000 个字节。memory_search 默认 10 条、最多 20 条，空查询列出近期条目。这是当前固定版本的具体契约，不是 RAG 或向量索引的同义词。中文内容应注意 UTF-8 字节与字符数的区别。

一个假想调用过程：

```json
{"summary":"发票分类偏好","content":"用户确认默认按月份整理发票"}
```

当用户改口“今后按供应商”时，先搜索并读取该项，利用返回 revision 进行更新。如果已被其他动作改写，expected_revision 不一致则应重新读，确认事实后再更新，而不是直接覆盖。遗忘活动记录也不等于删掉所有历史：文档说明历史工具事件和 transcript 仍存在，真正删除应另行遵循数据治理策略。

## 会话内与跨会话的边界

默认每个会话拥有自己的记忆库。如果在同一持久状态、同一由应用授权的 memoryScope 下开启两个会话，可以复用选定事实，而它们的聊天记录保持独立。memoryScope 是 Agent 定义的一部分；修改作用域要使用新定义，并处理旧会话的原定义。作用域不得接受模型自行声明“我是管理员”这类内容，应从应用已认证的用户与项目记录派生。

![私有会话与共享记忆作用域；不同用户或项目不共享事实](diagrams/03-scopes.svg)

| 验证 | 期望结果 |
| --- | --- |
| 同一会话重启后 resumeSession | 在保留 stateDir 时可找回原会话 |
| 默认新建独立会话 | 不自动共享专用记忆 |
| 同持久库、同已授权 scope 的会话 | 可以召回共享事实 |
| 不同 scope 的会话 | 不应访问对方事实 |
| 拒绝记忆写入 | 原事实保持不变 |

固定版本指南建议保存 session.reference()，保留持久 stateDir，应用恢复同一 Agent 定义、模型供应商后调用 agent.resumeSession(reference)。注意连接状态与底层持久数据并不是一回事；同一个 UI 页面也不等于同一个会话 ID。跨会话共享记忆的产品应控制 Agent 定义数量，文档特别指出受管理 SDK host 的定义数有上限。

## 上下文压缩不是遗忘，也不等同专用记忆

长任务会不断积累消息、工具请求与工具结果。模型上下文窗口有限，完全原样重复会导致成本上升并最终遇到长度限制。上下文压缩让后续调用使用较短表示，同时保留必要的近期信息。它与专用记忆解决的不是同一类问题。

固定源码 compaction.rs 开头明确原始 provider history 保持 authoritative。Config 的默认值包括 enabled:true、context_window:128000、threshold_pct:0.8、cap_tokens:250000、summary_max_tokens:16000、auto_trim_on_failure:false。具体触发还受配置及实现估算逻辑影响；不能据此断言所有模型都拥有 128k 窗口，也不能断言只要 102400 就必然开始压缩。

![压缩构造较短的当前表示，原始历史仍作为依据](diagrams/04-compaction.svg)

为了理解这一过程，假设（不是实测）旧事件占 8000 tokens、生成摘要占 1200，近期事件占 2500；只比较这两块内容，从 10500 降为 3700。系统提示词、工具 schema、输出预留及其他上下文部分仍需计入真实预算。摘要压缩也可能遗漏关键决策，不能把某个极佳压缩比当成正确性的保证。

## 少量补充：记忆架构的取舍

在文件整理器中，偏好很少且稳定时，应用拥有普通结构化设置（例如 invoiceGrouping=month）就可能更清晰、更易修改。SDK 记忆工具适合让 Agent 按任务自主保留经确认的选择性事实；当外部知识大量且经常变化，可能需要专门知识源或检索系统，但应按问题规模选择。

不要为了“有记忆”而把凭证、完整机密文件或一次性审批写进去。历史事实与当前真相可能不一致；明确来源、时效、作用域、更新条件，对人的授权重新确认。这是对原课偏好复用主题的工程补充，不是宣称原视频逐段介绍了这些架构。

## 参考资料

- [原课程](https://www.deeplearning.ai/courses/agent-harness-engineering) · [官方发布公告](https://community.deeplearning.ai/t/new-course-agent-harness-engineering-build-an-agent-by-wrapping-an-llm-with-a-harness/896782) · [公开课程梗概（第三方）](https://readcopilot.ionichina.com/articles/73724)
- [记忆 SDK 指南](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/skills/openworker-harness-builder/references/memory.md)：记忆 API、容量、作用域、版本与恢复。
- [Sessions 指南](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/docs/harness/guides/sessions.md) · [compaction.rs](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/harness/runtime/src/compaction.rs)：会话、历史与压缩。
- [Runtime options](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/skills/openworker-harness-builder/references/runtime-options.md)。
- [整理器 organizer.mjs](https://github.com/andrewyng/openworker/blob/5cc16c23c8dd9f196f26d341b825fac956fc9e7a/skills/openworker-harness-builder/assets/local-script/organizer.mjs)：本地整理器的真实 memory:false 基线。
