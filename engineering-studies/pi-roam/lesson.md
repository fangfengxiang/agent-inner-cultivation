# Pi Roam：从个人 Agent Harness 到多人智能应用平台

> 观澜阁 · 开源工程研读 003 ｜ 2026-12-23  
> 研究对象：Earendil 于 2026-12-21 发布的 Pi Roam public alpha；源码固定提交 `a187d38f5f30c7018413163c158da1405d875dab`，所读 package.json 版本为 1.11.0。  
> 证据层级：官方发布说明与固定源码静态研读；图解为本站原创归纳；文末小实验为独立机制模拟，不是上游项目实测。尚未安装或端到端运行 Roam。

## 一、先观作者：为什么要让 Pi 漫游？

作者并没有把终端 Agent 直接搬进网页就宣布完成。他们提出三个相互牵制的目标：人与 Agent 可以共同创造应用；多人可以通过不同设备访问同一应用状态；使用者可以改变工具本身，而不用等待厂商开发所有需求。[官方发布](https://earendil.com/posts/pi-roam/)将 Roam 称作面向 Agent 的小型操作系统。这是产品愿景的比喻，不是计算机内核，也不是替代 Linux/macOS 的操作系统。

PI CLI 的优势是小核心、扩展、模型无关；但若只增加一个聊天窗口，无法自然解决多人共同编辑一个计划、切换设备后继续任务、公开只读视图、Agent 构建新应用后立即使用的问题。为此 Roam 选择稳定的运行时与可变的上层软件。作者举了现场生成 Kanban 看板和三维打印应用的例子；这些是产品展示，不是本次运行的结果。

![从终端工具到智能应用平台](diagrams/01-evolution.svg)

### 实际用户怎样使用

1. 在自己控制的机器安装一个 Pi Roam 实例，通过桌面或浏览器打开；官方提供 macOS 桌面安装，Linux 可运行 server 并浏览器使用，Windows 为实验状态。
2. Coding 应用中建立项目与 session，设置工作目录、计算机器、模型和指令。向 Agent 提出任务，观察会话、文件与终端。
3. 分享项目或 session，给另一位参与者适当角色；对方从浏览器链接进入。不同角色可看到不同对象、界面和操作能力。
4. 若需要一个协作看板或文档系统，可让 Agent 编写插件，加载后以应用或视图使用，而非只接收一次静态 HTML。
5. 手机接续、共享、同步不是将整个本机文件系统复制到每个设备，而是连接实例，观察其服务端管理的状态。Radius Roaming 提供可选远程连接能力，也可自建隧道；模型请求仍可能离开设备。

不要将 Roam 等同于 Pi CLI、一个聊天机器人、一个模型，或 Radius 云产品。其代码与底层开源库同处 [Pi monorepo](https://github.com/earendil-works/pi)；Roam 是应用层产品，CLI 仍独立存在。

## 二、总览：Pi 家族如何分工

![四层职责与部署边界](diagrams/02-architecture.svg)

| 模块 | 提供什么 | 不负责什么 |
| --- | --- | --- |
| Pi AI | 统一模型访问、流式交互、提供商适配 | 不管理业务协作对象 |
| Pi Durable | Conversation、Submission、Task、Checkpoint、扩展、恢复 | 不规定应用的页面与业务规则 |
| Chord | 跨进程对象契约、实时引用、文档/存储、principal 与插件装配 | 不替模型推理或定义具体业务权限 |
| Pi Roam base | workspace、thing、roles/ticks、session worker 与 UI 宿主 | 不为每个业务硬编码应用 |
| Roam plugins | 应用、业务对象、页面、工具、提示词、机器和模型提供商 | 仍受契约与底层控制约束 |
| Radius（可选） | 模型访问及远程连接服务 | 并非 Roam 本地使用的必需依赖 |

固定源码 [apps/roam/package.json](https://github.com/earendil-works/pi/blob/a187d38f5f30c7018413163c158da1405d875dab/apps/roam/package.json) 显示 TypeScript/Node、React、WebSocket、构建工具 esbuild、pi-ai、pi-durable、chord、pi-env、pi-codemode 等依赖；Roam 的包入口明确分成 v1、v1/server、v1/worker、v1/web。源码要求的 Node 版本为 >=26.15.1，安装脚本的打包方式与直接开发运行应区分。不要把 CLI 的 Node 要求照搬给 Roam。

### 部署视图与进程视图

Roam 的源码设计索引 [apps/roam/docs/README.md](https://github.com/earendil-works/pi/blob/a187d38f5f30c7018413163c158da1405d875dab/apps/roam/docs/README.md) 明确一个实例的 server 以及每个 session 一个 worker 进程。Web 页面与 worker 都不是最终数据权威；机器是 Agent 工具执行的环境，既可以是 This device，也可以是文档所述的 SSH 或 Radius machine。worker 与执行机器不是同一抽象。多 session 共存意味着进程隔离与独立工作上下文，不意味着 OS 沙箱已成立。

从成本看，独立 worker 提供清楚的生命周期和故障边界，但高并发 session 会消耗 CPU、内存、连接及模型预算。应测空闲回收、恢复延迟及资源峰值，不根据进程拓扑推导无限扩展。

## 三、真正的设计中心：Places、Things 与共享状态

如果应用只是对话，用户与 Agent 各自的消息已经足够；如果共同管理任务、日历、文档，就必须有一种可被多人观察、操作、授权、持久化的世界状态。

![空间、对象、角色与操作](diagrams/03-object-model.svg)

- **Workspace** 是对象归属与配置作用的空间：Global 下是项目等 workspace，再到 session；私有空间是继承边界。
- **Thing** 是某个插件 kind 的实例，例如文档、机器、指令。内容在其归属处使用，配置可影响下级空间，下级可覆盖或禁用。
- **Kind/contract** 描述可见状态、方法、事件、创建条件及 ticks；插件决定某种对象的行为。
- **Principal** 是发起调用的人或 Agent 等身份；Chord 文档规定跨 link 调用附带身份，并通过 reference 访问对象。Roam 的 World 将身份、空间、对象与 grant 联系起来，判断可以做什么。
- **Role vs tick**：Viewer、Participant、Editor、Admin 是角色层级；Read、Write、Use 等 tick 是 kind 决定的具体能力。不能用一个全局角色枚举硬编码一切对象的语义。

官方文档指出，session 的 agents 对自身 session 是 Editor，对上级继承而来的资源最多 Participant。注意：此上限不是主机权限，也不是自动获得所有资源的 Participant；实际 grant、继承与对象的 tick 定义仍然重要。即使 AI 是使用者，它也应该成为可鉴别、可授权的系统主体，而非借用人类的管理员身份。

### Chord：为什么选择对象运行时

其 [README](https://github.com/earendil-works/pi/blob/a187d38f5f30c7018413163c158da1405d875dab/packages/chord/README.md) 把对象类型定义为带版本、实例参数、host、状态和方法的运行时契约；客户端得到已加载、可观察的 reference，而不直接取得对象本体。对象拥有持久化 JSON 文档，可在事务中修改，并可编排 jobs。links 横跨进程，插件 facet 分别向各 host 声明对象与注册项。Web 页面、Worker 工具和 server 方法因此可以围绕同一个契约组织。

与 REST + 手写 WebSocket 客户端相比，这种方式将业务状态、订阅、跨进程调用、生命周期和插件注册抽象成一组一致机制。收益是扩展者避免每次写三套同步逻辑；代价是框架耦合、对象生命周期与引用释放、授权传播、schema 迁移和热更新变得需要理解。不要仅凭 Chord 的设计承诺断言它能解决任意分布式冲突、跨库事务或企业级高可用。

## 四、沿源码走一次：一个最小计数器如何成为应用？

官方 recipe 的三个文件给出一个极小但完整的例子（不是本次新造的 API）。
- [contract.ts](https://github.com/earendil-works/pi/blob/a187d38f5f30c7018413163c158da1405d875dab/apps/roam/docs/recipes/rc-counter/contract.ts)：CounterKind 的状态 count、方法 increment、Read/Write ticks；Viewer 可读，Participant 可写且含读，Editor 才可创建。别把每个 kind 的 Write 误认为一律需要 Editor。
- [server.ts](https://github.com/earendil-works/pi/blob/a187d38f5f30c7018413163c158da1405d875dab/apps/roam/docs/recipes/rc-counter/server.ts)：用 thingValue 定义 version 1、整数 schema、初值 0；通过 thingServer 挂载实现；increment 使用 count.update(n => n+1, ctx)。调用准入由 things 层负责，业务实现无需重新手写用户角色表。
- [web.tsx](https://github.com/earendil-works/pi/blob/a187d38f5f30c7018413163c158da1405d875dab/apps/roam/docs/recipes/rc-counter/web.tsx)：thingPage 注册 CounterScreen；读取 held.data.count；仅当 held.can.write 存在时渲染 +1；useAction 处理 pending 和错误。

![契约是人与 Agent 共同使用的接口](diagrams/04-facets.svg)

这个 counter recipe 没有 worker 工具，说明插件不强制有三个 facet；当业务需要 Agent 操作，再加 worker。小核心 + 可选 facet 比为所有对象强制实现 CRUD、UI、Agent tool 更节制。

思考：如果两个用户同时看到 10，一个人点击后变 11，另一人也点击，应该是 12 而不是 11。核心在服务端执行原子增量，而不是浏览器把旧的 10+1 写回去。具体高并发保证仍需对上游存储实现实测，不能将教学推演当成并发压测。

## 五、真实实现：Markdown 文档插件的四条路径

[contract](https://github.com/earendil-works/pi/blob/a187d38f5f30c7018413163c158da1405d875dab/apps/roam/plugins/markdown-documents/contract.ts)、[server](https://github.com/earendil-works/pi/blob/a187d38f5f30c7018413163c158da1405d875dab/apps/roam/plugins/markdown-documents/server.ts)、[worker](https://github.com/earendil-works/pi/blob/a187d38f5f30c7018413163c158da1405d875dab/apps/roam/plugins/markdown-documents/worker.ts)、[web](https://github.com/earendil-works/pi/blob/a187d38f5f30c7018413163c158da1405d875dab/apps/roam/plugins/markdown-documents/web.tsx) 是此次直接读取的生产插件。

### 1. 创建与实时呈现
DocumentKind 定义实时文本、readText、writeText、edit、send 等方法；server 用 textServer 管理每文档的持久化文本，创建时将初始文本交给 Text.start。Web facet 注册文档视图和 @ mention，并给文档评论注册 transcript renderer。这样同一个文档可以在聊天旁独立展开，不必把内容存进每一条消息。

### 2. Agent 如何编辑
worker 注册 make/write/edit/read；读操作标记 replay: safe，调用时从当前身份取得对应 Read 或 Write 能力（getThingWith），再访问 server 侧对象。edit 是精确替换：每个 old 必须恰好匹配一次；不成立即拒绝整组修改。全量 write 仍有风险：若 Agent 基于过时文本生成替换内容，可能覆盖他人新写部分；源码说明应该先读，小改使用 edit。它不是让模型自行合并所有文档版本。

### 3. 人类反馈如何进入 Agent
文档评论绑定文本 anchor；发给 Agent 时服务端读取当时的真实引用文本，发送身份进入会话；重复 requestId 有去重语义，若锚定文本已被删除也有明确表示。由此可以把人类反馈定位在业务对象内部，而不是把所有协作都退化成自由文本 prompt。

### 4. 上下文如何保持低负担
worker 中 documentText 在 @ mention 展开时按 bytes 和 lines 限制，只带入有权访问的文本；超出部分提示可使用 read 工具取得全文。文档大小上限 2 MiB；评论长度、数量和引用长度都有 schema 或服务端限制。对大业务字典更好的策略也是按需、授权、限量读取，而非无限注入系统提示词。

**工程启示**：同一对象的操作面向人类时是 UI，面向 Agent 时是工具，面向后端时是有类型方法。核心模型只定义一次，权限在取得并调用能力时执行。Agent 的文本输出不是业务状态本身。

## 六、Pi Durable：可靠的 Agent Loop 怎样跨越时间

![持久化任务、重启与重放](diagrams/05-durable.svg)

[Durable README](https://github.com/earendil-works/pi/blob/a187d38f5f30c7018413163c158da1405d875dab/packages/durable/README.md) 的真实机制是将输入、生成、工具及自定义任务作为可恢复的记录：Conversation 保存不可变 entries；Submission 表示请求；Task 是有 phase/checkpoint 的持久状态机；Commit 可以原子追加 transcript、修改文档并创建任务。

一个 input 经 root.submit 之后，pi.generation 调用模型，生成工具调用；pi.tool 作为其子任务执行并回写 tool-result；待所需结果到齐再生成下一轮。模型请求与工具任务的恢复不是简单重新跑整个 Agent Loop。采用持久存储重新打开 Harness 并 resume，可以继续未完成任务；同一个 requestId 返回原 submission。MemoryStorage 只适合内存示例，进程退出不具备持久恢复。

### 容错的关键裂缝

假设任务调用业务 API 成功，进程在记录成功之前崩溃。重启只能知道上次检查点，并不天然知道外部 API 是成功、失败还是正在运行。

| 动作 | 恢复策略 | 适用条件 |
| --- | --- | --- |
| 只读查询 | 可重试 | 仍需考虑数据版本、成本 |
| 幂等赋值 | 有条件可重试 | 目标版本、参数、授权仍匹配 |
| 扣减库存、发信、下单 | 不能盲目重试 | 需稳定外部幂等键、回查或人工介入 |
| 等待审批 | 暂停并持久化 | 指令、审批主体、有效期均可回查 |
| 模型请求 | 有限重试 | 失败尝试计数、预算与截止期限 |

Durable README 对工具 replay 策略有明确区分，只有声明安全才可在中断后重新跑；产品层并未由此获得外部系统 exactly-once 保证。requestId 防的是重复提交，不是每一种外部副作用。金融、预约等场景需要业务 API 的幂等保障。

尤其值得注意：应用状态和 transcript 可以在同一 Durable commit 中更新，这是它对可观察一致性的设计承诺。并不意味着 Chord 中的所有独立对象、所有外部数据库、远端文件都参与同一事务。

### 代码级的小细节：交互如何合流

[compose.ts](https://github.com/earendil-works/pi/blob/a187d38f5f30c7018413163c158da1405d875dab/apps/roam/plugins/harness/compose.ts) 中 Roam 默认 steeringMode / followUpMode 均为 all：运行中的多条 steer 到下一步共同进入，排队的多条 follow-up 共同组成后续 run，而不是为每条用户纠正或子 Agent 报告各自开一个 turn。它还检测重复 extension name 与 settings 字段的注册冲突，报告并保留插件顺序中的第一个贡献，而非任由最后注册者悄悄覆盖。这个策略减少碎片化调用，但也可能令相互冲突的指令同批进入模型；产品还需要主体、优先级和权限控制。没有性能实测，不断言一定降低成本。

## 七、插件热更新与 AI 原生软件的边界

Roam 的特色不是功能堆积，而是允许上层变化，并把变化装进契约。插件目录的 plugin.json 声明身份，contract 定义共有模型；server、worker、web facet 分别在主机加载。Chord 支持逐 host reload；Roam 官方文档描述 Agent 在取得 This device 的 Work 后可以编辑插件并申请应用更新。

![插件演进与生产安全界限](diagrams/06-evolution.svg)

应用能让 Agent 写代码、装插件、再使用新增能力；这是一个构造工具的闭环，而不是自主改变底层一切。基础层仍必须维护认证准入、对象模式、任务持久化、资源限制、版本管理。

热更新尤其考验旧任务对新代码的兼容：正在执行的工具突然变更参数，旧文档 schema 无法被新插件解析，客户端持有旧 reference，这些都是需要显式测试的破坏点。热重载不是无损迁移、版本治理和回滚的同义词。生产系统应将审查、批准、发布、回滚分开；开发环境可以由 Agent 快速迭代。

## 八、安全审查：非常值得研究，但不适合直接上生产

官方 Alpha 公告明确承认：当前尚未提供内置 Agent 沙箱、备份和计划任务等产品功能；运行 Agent 的机器对其提供完整的既有进程权限。Roam 的 Role/tick 约束是对象层权限，不会自动限制 shell 对文件、进程、网络、凭证的访问。这比任何产品宣传更值得记住。

| 层次 | Roam 所给能力 | 企业必须补足 |
| --- | --- | --- |
| 应用对象 | Workspace、grant、roles、ticks | 最小授权、审批及撤销测试 |
| 执行环境 | 机器和工作目录选择 | 独立低权限账户、容器/VM、网络出口策略 |
| 模型与数据 | 多模型与自有实例 | 数据脱敏、区域合规、密钥托管 |
| 插件供应链 | 插件安装和热更新 | 来源审核、版本锁定、签名或可信发布、回滚 |
| 存储 | 状态保存与运行恢复 | 备份、灾难恢复、恢复演练、保留策略 |
| 外部业务动作 | 工具与 replay 机制 | 幂等、权限、审计、补偿与人工审批 |

同事可以读到一个 session，不代表应给其底层服务器 shell。不要用生产账号、患者数据、财务数据库凭证或真实支付能力测试 Alpha；仅在独立测试机/隔离环境先验收安全边界。自托管也不代表使用第三方模型时数据永远不离开本地。

## 九、横向理解：并不是所有 Agent 都应该演进为 Roam

| 方案（职责层次） | 适用问题 | Roam 值得学习的位置 |
| --- | --- | --- |
| Pi CLI（终端 Harness 产品） | 工程师针对单项目使用 Agent | 保持小核心，扩展工具，不必引入共享对象平台 |
| Pi Durable（库） | 自己的应用需要长任务与持续会话 | 可独立借鉴 task、checkpoint、replay |
| Roam（应用平台） | 多人共同操作、可变应用、跨设备接续 | 对象契约 + 多端 facet + 权限边界 |
| 企业 Agent Runtime（架构类型） | 受控业务生产能力和治理 | 借鉴任务恢复与权限；不必开放自编辑、shell |
| 普通 Web 应用 + 独立 Agent 工具（架构类型） | 业务数据已有稳定 API 与权限 | 同一业务 API 面向 UI 和 Agent，接入成本更低 |

选择依据是问题与约束，而不是哪个项目功能更多。单人 SQL 查询工具甚至不需要实时共享 UI。若只是长任务可靠性，则应优先看 Durable 而不是引入 Roam 全栈。若只是多人同时看报告，用服务端已有状态 + 订阅也可能足够。

## 十、对 Agent 内功心法和造物轩的迁移

以下为课程的独立判断，不是作者设计声明。

**Agent Loop**：从一次模型循环转为有状态任务网络；在进入下一步之前提交重要状态。  
**Context Engineering**：上下文读取对象而不是永久堆叠文本；将权限、预算、版本作用到读取入口。  
**状态工程**：区分业务事实、会话记录、任务状态、展示临时状态，明确每类权威源与变更契约。  
**Harness Engineering**：工具执行经过能力校验、调度及记录；提示词可以劝阻，却不能承担权限、事务、幂等约束。  
**业务本体论**：Thing/Kind 是对象和运行时契约的实践，不是现成的业务或数据本体论。可借鉴命名、权限与关系，但指标口径、实体同义词、时间粒度仍需要领域治理。

### 迁移至独立 Data Runtime：最小可行借鉴

先保持既定目标：做更快、更强、更好的取数工具，而不是建设又一个通用 Data Agent 或 Roam 式平台。

![取数能力工程的最小迁移边界](diagrams/07-transfer.svg)

1. 统一语义查询与 SQL 请求的类型契约，绑定用户/服务身份、数据源、允许的字段、指标口径版本和预算。
2. 任务状态与结果 manifest 分离；可获得 requestId、queryId、阶段、traceId、数据版本以及结果引用。能够从 status 查询，而不是 UI 挂断就判数据库执行丢失。
3. 每次查询先进行权限、口径、联表约束与代价校验。只读查询的重试还需考虑时效和查询资源；不默认自动重跑高代价请求。
4. 用工具返回结构化结果；业务看板、财务 Agent 或 BI 消费同一语义接口，先不建设共享 Web IDE、插件热更新、跨设备服务或通用 Chord。
5. 只有实际发生跨端长任务、任务重复、审批等待和多人协作的痛点，分别引入任务存储、恢复策略、权威状态订阅。不因上游优秀实践而提前扩大范围。

## 十一、实验与反证

[独立模拟与验收矩阵](verification.md) 用 Node 内置 SQLite 对输入去重、事务失败和外部副作用不确定性做机制验证；不是上游 SDK、不是性能报告。后续真实安装测试应在隔离机器完成：

| 场景 | 应验证的事实 |
| --- | --- |
| 两个浏览器同一对象 | 双方观察到一致状态；刷新恢复；写入冲突不静默丢失 |
| Viewer/Participant/Editor | 以 counter 的真实 ticks 验证允许/拒绝；尝试调用非授权方法，不能只验证按钮 |
| 任务中杀 worker | resume 后只完成一次逻辑提交；随机注入模型请求、工具调用和检查点前后的崩溃位置 |
| 热加载插件 | 在旧文档、打开页面、运行任务存在时观察更新及兼容失败的行为 |
| 外部命令 | 验证应用授权与主机隔离是两回事；不运行生产命令、不使用真实密钥 |
| 端到端协作 | 电脑创建计划，手机修订，另一位参与者评论，Agent 按新状态处理 |

结论：Roam 值得作为多人 Agent 应用平台的早期架构样本深入跟踪。Alpha 的风险、API 变动、运行开销和持久化极限必须保留；未复现的能力不打分，不以官方演示当作本地实测。

## 参考资料

见独立[证据索引](sources.md)。核心： [Roam 产品](https://pi.dev/roam)、[发布公告](https://earendil.com/posts/pi-roam/)、[Roam 文档](https://docs.earendil.com/pi/latest/roam)、[Durable 官方页](https://pi.dev/durable)、[固定源码](https://github.com/earendil-works/pi/blob/a187d38f5f30c7018413163c158da1405d875dab/apps/roam/docs/README.md)。仓库根 [MIT License](https://github.com/earendil-works/pi/blob/a187d38f5f30c7018413163c158da1405d875dab/LICENSE)；本专题为原创转述和机制图，不转载官网图片或完整源码。
