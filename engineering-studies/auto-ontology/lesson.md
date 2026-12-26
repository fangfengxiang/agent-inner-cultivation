# NVIDIA Auto Ontology：从八个 MCP 工具读懂语义层

> 观澜阁 · 工程研读 005　｜　2026-12-26
> NVIDIA/auto-ontology · 固定提交 [70e75e5b3e](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/README.md) · MCP 包 1.5.0
> 阅读顺序为调用者、工具契约、系统意图、源码与工程取舍。本文运行了选定的上游函数和独立 SQLite 实验，未连接生产库或启动整套 NVIDIA 服务。分院、表名、标识符与金额均为虚构教学数据。

## 一、站在调用方，先接到一道题

「十一月，参加过活动的分院，合起来每收一百元，扣完总部摊派还剩多少？」

假设你是调用 Auto Ontology 的经营助手。目录里有两张表。一张每院每月一行，另一张每院每次活动一行。甲院参加两次，乙院参加一次。问句里的“参加过”究竟要求把三次活动都算进去，还是只鉴别哪些分院有资格进入统计？

先把问题放在这里。下面按一个陌生客户端遇到的困难来读工具。读每个工具时只问三件事：调用前不知道什么，返回后可以确认什么，还不能据此做什么。

![八个工具与调用方的三项选择](diagrams/01-map.svg)

| MCP 工具 | 调用时最少需要 | 交给调用者的东西 |
|---|---|---|
| check_readiness | 无参数 | 部署检查结果与未核实项 |
| search_terms | 可空，建议给 query | 术语候选、ID、数量 |
| get_term | term_id | 定义、同义词与关系 |
| get_term_columns | term_id | 字段映射和表标识 |
| get_term_sql_attributes | term_id | 该术语下可复用的表达式 |
| get_sql_attribute | attr_id | 一条表达式的详情 |
| describe_table | table_id | 术语、历史查询与联表证据 |
| ask_question | question | 后端 Agent 的回答、SQL 和结果 |

这是工具目录，不要求每次走八步。已知术语 ID 可以从详情开始。只解释术语可以在读完定义后结束。选择让后端完整作答时，ask_question 本身就是入口。原始依据见 [工具清单](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/mcp/auto_ontology_mcp/tools.py#L60-L127) 和 [服务组装](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/mcp/auto_ontology_mcp/server.py#L184)。

## 二、check_readiness　一个布尔值背后的三个问题

第一次调用无人维护的测试环境，回答为空。有可能问题太难，也可能仅仅是连接尚未配置。若把第二种失败当成第一种，改写十遍问题也无济于事。

调用 check_readiness({})。它用 asyncio.gather 并行读取三个端点，把三个结果交给 _summarise。接口没有 question 参数，这已经说明它无法判断「分摊后利润率」这个特定指标是否存在。

| 端点 | 实际读取 | 这项检查的局限 |
|---|---|---|
| /api/semantic-compilation/status | calculated | 已编译不代表定义符合财务口径 |
| /api/connections | count 是否大于零 | 配置存在不保证下一条 SQL 能成功 |
| /api/datasources/dbs | data 中有名称的库 | 有目录不保证所需月份已入库 |

![相同的拒绝状态为何得到不同结论](diagrams/02-ready.svg)

最有意思的是权限不足。读取连接列表被拒，普通用户可能仍能提问。若语义状态端点返回 403，当前实现把它当作不能使用问答的阻断条件。401 则在探测阶段直接报身份错误。三者不能被折叠成“服务挂了”。

我将其他输入固定为正常，用该版本的 _summarise 运行以下测试。403 通过上游定义的 FORBIDDEN 哨兵模拟，未发送网络请求。

| 单项变化 | ready | blockers 数 | unverified 数 |
|---|---|---|---|
| 三项可见且成立 | true | 0 | 0 |
| 连接数为零 | false | 1 | 0 |
| 编译状态禁止读取 | false | 1 | 0 |
| 连接列表禁止读取 | true | 0 | 1 |
| 目录禁止读取 | true | 0 | 1 |
| 目录读取失败 | false | 1 | 0 |

这里有一处值得亲自读源码的细节。工具描述概括为无权读取的事实进入未核实项，实际函数对编译状态单独处理。客户端若仅仅读工具描述，可能遗漏这个分支。[探测与归并](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/mcp/auto_ontology_mcp/readiness.py#L104-L244) · [并行入口](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/mcp/auto_ontology_mcp/readiness.py#L265)

如果自己的平台还有 check_answerable，先读它的输入与返回契约。固定版本的官方 MCP 没有这个名字。部署能工作、当前问题有足够信息、当前调用者有权取得答案，是三项独立判断。

## 三、search_terms 与 get_term　从口语找到业务对象

### 02　search_terms　怎样缩小候选范围

尝试 search_terms({"query":"利润","skip":0,"limit":10})。请求映射到 GET /api/terms。此处有个很容易想当然的地方。后端有 pgvector，但这个端点的 query 契约是术语名称的大小写不敏感子串过滤。不能指望把「每收一百块还剩多少」原样送进去就能找到“经营利润率”。

默认按 name 排序。可选 sort_by 与 descending 控制次序。filter_zone_ids、filter_owner_ids、filter_certifications、filter_tag_ids 接受逗号分隔的值。同一组中命中任意值，指定的各组都要满足。首次试探可先给小页，用 total 判断有多少结果。省略 limit 可能取回全部匹配项。

terms 之外还返回 column_attribute_counts、sql_attribute_counts、related_counts。这些数量可以指导下一步。若某个候选关联了计算定义，值得查看；数量多不能充当口径正确的投票。若结果为空，先用标准名的短词、核对过滤范围，再判断词典是否缺失。[路由与查询约定](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/auto_ontology/server/terms/router.py#L59-L145)

### 03　get_term　怎样排除一个字之差

假设候选是「分摊前经营利润」「分摊后经营利润」。用 get_term({"term_id":"T17"}) 读取 GET /api/terms/{term_id}。示例 ID 代表上一步真实返回的 id，实际调用不要拼接编号。

后端按 ID 取完整对象，找不到则返回 404，再补 related_terms。读取 data 中的 description、synonyms、tables、zones 与认证信息。名称获认证和解释获认证可以分别记录。相关术语也不等于同义词，例如分摊费用和分摊后利润有关，却不能互换。

在这道题里，“扣完”已经给了方向，没必要再问是否分摊后。若问题简化为“哪家利润率高”，且两种定义都适用，就应该先解释差别再请用户选。不要拿默认字母排序的第一项替用户决定。[详情实现](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/auto_ontology/server/terms/router.py#L332)

![如何从术语分叉到字段、公式和表关系](diagrams/03-ids.svg)

## 四、三个属性工具　同一个概念，三件不同的事

### 04　get_term_columns　数字落在哪个字段

get_term_columns({"term_id":"T17","skip":0,"limit":20}) 对应 GET /api/terms/{term_id}/column-attributes。它给出列属性的分页结果。primary_column 和 referenced_columns 让调用方从语义属性走到目录中的列，另有 table_id、datatype、source_column、description 等字段可供核对。

设术语映射到了 monthly_finance.profit_after。现在知道了取哪个值。仍然要看一行表示一个分院一个月，还是一个分院一个月一条业务线。列名相同，汇总规则可能完全不同。对指标竖表而言，金额可能全部放在 value 这一列。只有连同 metric_code、期间、组织维度和版本过滤，才构成完整取数条件。这一层是企业接入时要补的约束。

分页响应的 count 是本页条数，total 是全部条数。只读第一页后宣称没有某列，属于调用方错误。[映射与计数](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/auto_ontology/server/terms/router.py#L146-L175)

### 05　get_term_sql_attributes　有没有现成的算法

get_term_sql_attributes({"term_id":"T17"}) 进入 GET /api/terms/{term_id}/sql-attributes。按术语读取一页 SQL 属性。结果含 id、name、expression、term_id、source、certified、review_status 等字段。它查询已有的计算定义，调用本身不会替你计算十一月利润率。

这里只有一处很小的语言差异。院长问「平均一家分院的利润率」和「所有分院合在一起每百元剩多少」。前者每院权重相同，后者每元收入权重相同。两者都可以叫平均利润率。最有价值的步骤是先把权重讲清楚，再挑表达式。

列表为空可能源于本来就没建计算属性、生成路径没启用、当前术语选错或分页偏移。它不等于业务上不存在该指标。此时回到受控指标库或请口径负责人确认。[分页入口](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/auto_ontology/server/terms/router.py#L239-L263)

### 06　get_sql_attribute　怎样复核选中的定义

get_sql_attribute({"attr_id":"A42"}) 读取 GET /api/sql-attributes/{attr_id}。它用属性 ID 直达一项定义，找不到返回 404。检查 expression、description、term_id、database_name 和来源字段。列表已经给出完整对象时可以省略本次调用；若配置、日志或其他对象只交给你一个属性 ID，直达详情便很有用。

对本题，候选表达式应当体现利润合计除以收入合计。核对它是否已扣总部费用，是否在正确层次聚合，以及收入为零时按什么业务规则处理。即使描述里用了“已复核”这样的字样，也应以实际记录的审查和认证状态为准。[属性详情](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/auto_ontology/server/sql_attributes/router.py#L74-L85)

有了 term_id 以后，列映射与 SQL 属性清单的输入互不依赖。如果两者都需要，调用方可并行请求。选择某个 attr_id 后再取详情，拿到 table_id 后再查表。依赖来自返回值，不能仅靠在提示词里写一句“尽量并行”。

## 五、describe_table　可以联上，为什么还会算错

### 07　从表反查术语、关系与用法

describe_table({"table_id":"F1","skip":0,"limit":10}) 对应 GET /api/exploration/tables/{table_id}/details。data 中有 terms、terms_total、queries、semantic_fks。这是站在某张表上观察它参与了哪些语义关系。工具没有提供随意遍历整库的入口。

对 semantic_fks，先看源列与目标列，再读 method、rationale、containment、data_backed、join_verified、use_in_join_paths。分别追问关系从哪里来、有何数据支持、是否验证过联接、是否参与路径选择。字段可为空时保留未知。即使两表确实有匹配行，仍需验证业务键是否完整、匹配是否唯一。[表详情入口](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/auto_ontology/server/exploration/router.py#L100-L111) · [响应模型](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/mcp/auto_ontology_mcp/auto-ontology-api.json)

### 先猜一次，再看实验

| 分院 | 收入 | 分摊后利润 | 参加的活动 |
|---|---|---|---|
| 甲 | 100 | 20 | X、Y |
| 乙 | 900 | 45 | X |

甲院利润率 20%，乙院 5%。平均一家分院赚多少？按院平均为 12.5%。两院合计每百元收入剩多少？按收入加权为 6.5%。现在把分院月表和活动表按分院直接联接后，再用同一个“合计除合计”表达式。答案会是多少？

![业务对象没有增加，联表却给甲院多算了一次权重](diagrams/04-fanout.svg)

| SQLite 运行结果 | 参与行数 | 收入和 | 利润和 | 合计利润率 |
|---|---|---|---|---|
| 原月表 | 2 | 1000 | 65 | 6.5% |
| 按分院直接 JOIN | 3 | 1100 | 85 | 7.7273% |
| 用 EXISTS 判断参加过 | 2 | 1000 | 65 | 6.5% |

这里只使用一个月，活动均在统计期间，两家都参加过。实际跨月数据还须限定期间。EXISTS 回答“至少有一次吗”，满足后每个事实行只保留一份。若要按活动分别归因，则需要另外的分配规则，不能照搬 EXISTS。

还可以故意让两院利润率相同。此时重复联接会同时放大分子和分母，比例恰巧不变。只比较最终答案的评测会放过错误。因此测试中还应检查业务键、行数与分子分母。这是本实验最重要的反例。实验独立于 NVIDIA 系统，不能据此断言其 Agent 必定生成错误 SQL。

## 六、ask_question　调用一次，后端做了多少事

### 08　把求解权交给另一个 Agent

当调用者希望直接得到结论，可传入 question，例如「在十一月参加过至少一次活动的分院中，按每院每月汇总，分摊后利润合计除以收入合计是多少？同时给出两项合计与分院数。」这是示例输入，并非线上实测回答。

必填 question。可选 conversation_id 延续会话，要求有相应写权限，同一会话正在运行时不能再塞进第二问。evidence 可单独提供已核准的证据，例如“活动只用于筛选分院，不按次数加权”。证据进入请求不保证模型遵从，仍须查验结果。REST 支持的 target_db 在此 MCP 工具中没有开放。ctx 是框架上下文，客户端不填。

![一次工具调用的内部时间线](diagrams/05-stream.svg)

它向 POST /api/chat/completions 发流式请求。客户端看到一个工具调用，内部却是一条持续到结论产生的事件流。_decode_event 略过心跳、空行和结束标记。step 报进度，result 从 answer 组装结果，error 抛出错误。连接正常结束却没有 result 也会报告失败。不要把“任务结束”和“取得答案”混在一起。

| 输出 | 实际含义 |
|---|---|
| answer、sql | 文本回答与最终 SQL，纯解释可能没有 SQL |
| rows | 被解析成记录后取前 100 行 |
| row_count、truncated | 包装器截断前的已解析行数与截断标记 |
| reasoning | 后端可能返回的过程信息，显示策略由客户端决定 |

[工具入参与事件分派](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/mcp/auto_ontology_mcp/chat.py#L149) · [记录解析与截断](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/mcp/auto_ontology_mcp/chat.py#L67-L124)

在本地给原函数输入 100、101、137 条模拟记录，返回行数分别是 100、100、100，truncated 分别为 false、true、true。row_count 是 100、101、137。假如上游 SQL 自己已经 LIMIT 100，包装器看不到第 101 条，truncated 仍可为 false。不能据此推断业务全量只有 100 行。

还有一个容易忽略的分支。格式不正确的单元素 JSON 字符串列表可能被解析成空列表。空 rows 还可能属于纯文字解释。先区分有无 SQL、请求有无错误、结果是否成功解析，再判断数据库是否真的零行。要统计全部分院，应让数据库按目标粒度聚合，别在前一百行上拼集团合计。

### 两条完整的调用路线

路线甲，保持外层 Agent 的取数控制权。先核实组织、期间与口径，从 search_terms 取得 term_id，按需并行读取定义、列与计算属性。用返回的 ID 核对相关表和表达式。把核准的业务对象交给自己的受控取数工具执行。最后两步属于调用方集成设计，官方八个工具中没有一个通用的 db-exec。

路线乙，让 Auto Ontology 作答。在陌生环境先检查部署，明确题目和约束后直接 ask_question。若答案异常，再反查术语、表达式与表关系。先前查询的 term_id 不会自动成为 ask_question 的强制约束，工具签名中没有这个参数。多个问题是否拆开，取决于它们是否共享计算和上下文，不能把八个工具固定串成一条链。

## 七、回到作者的出发点　为什么给 Agent 看这些东西

读完外部工具，再看 [NVIDIA 的项目说明](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/README.md#introduction)。作者把可靠性放在分析任务的中心。企业积累了模式、注释、历史 SQL 和业务定义，但这些材料分别回答不同的问题。一个模型知道表中有 amount，也很难只凭这个名字判断它对应开票、回款还是确认收入。

一个自然的初稿方案，是让模型每次先看所有表，再读财务制度，最后写 SQL。它有两个代价。同一句术语每次重新解释；上一次人工确认的判断，下一次可能毫无痕迹。Auto Ontology 选择把其中可以复用的部分提前做出来，形成可修改、可检查、可被不同调用者读取的语义对象。

| 从问题中拆出的判断 | 具体载体 | 仍然需要谁负责 |
|---|---|---|
| “利润”在这里怎么解释 | Term、同义词、描述 | 业务负责人界定口径 |
| 原始值从哪来 | ColumnAttribute、物理目录 | 数据团队检查映射与粒度 |
| 计算怎样复用 | SqlAttribute 与已有 SQL | 指标负责人复核计算规则 |
| 表之间如何到达 | Semantic FK 与路径 | 查询方验证基数和时间条件 |
| 此刻应该回答多少 | 本次查询与执行结果 | 调用方核对范围和证据 |

“Auto”主要落在形成第一稿。业务专家仍需判断何时确认收入、哪些顾客算活跃。系统的价值可以通过同一模型、同一问题集、有无本体的结果差异来检验。自动生成术语的数量只能说明产量。[作者的评测入口](https://github.com/NVIDIA/auto-ontology-eval)

## 八、能力架构　先建设可复用的定义，再求解一次具体问题

![从源库到语义层，再从语义层回到源库](diagrams/06-system.svg)

先沿建设路径走。接入服务读取源库目录、允许采集的数据特征与已有上下文。编译把描述、列、术语、计算属性和关系写入 PostgreSQL，pgvector 存放向量表示。已有模型还可通过 Ossie YAML 导入导出。组织不必先废弃自己的词典。

再沿回答路径走。MCP 服务经公共 API 进入网关。后端读取目录和语义对象，必要时调用模型、向业务源库执行 SQL。MCP 客户端无须加载数据库驱动，服务也没有靠一个固定用户的身份替所有人提问。CallerAuth 每次请求取得调用者令牌，共用 HTTP 客户端。具体部署的行列权限仍要单独验收。[服务图](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/docs/architecture.md#services) · [调用者身份](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/mcp/auto_ontology_mcp/server.py#L137-L183)

思考一个变更。今天又有一笔新收入入账，结构和口径没有变化。下一次查询应读新的业务事实，不必为这笔交易重新生成“营业收入”的定义。若财务把开票额改成确认收入，即使表结构完全没动，也要重新检查语义映射、历史期间和表达式。两个时钟分别驱动着经营数据和业务知识。

## 九、编译器如何从表里长出第一版本体

### 第一遍，先看一张表

在 [process_table](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/auto_ontology/semantic/visit_enter.py#L1691) 里观察逐表阶段。目录中的表名、类型、主外键和可用描述提供结构。样本、值域及日期格式提供线索，是否读取这些内容受配置影响。模型提出术语、同义表达、描述和候选关系，确定性处理再把这些对象同原始列连接。若企业禁止样本离开数据边界，必须在接入时决定是否采样，并检查实际发送给模型的内容。

试想一列 status，取值为 0、1。看到一万行也未必知道 1 代表有效还是注销。更有价值的证据可能是一条正式字典定义、一处有业务含义的注释，或历史查询中带标签的 CASE 表达式。统计特征能排除部分猜想，无法凭空赋予编码以组织约定。

### 第二遍，让多张表互相校正

[编译总控](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/auto_ontology/semantic/compile.py#L78) 在逐表之后组织表族、扩展表、语义外键、未匹配列、SQL 属性建议、桥接表与属性描述等处理。旧表和新表可能拥有几乎一致的列名，分开看都很像正确答案。表族与跨表处理保留了“同形但不一定同用”这层信息。

![从结构线索到可复核的关系](diagrams/07-fk.svg)

对外键先看声明，再看推断。缺乏声明时，可利用向量候选、模型选择、取值包含和实际联接探测。验证存在开关。某次联接能产生一行，说明至少有匹配，不能证明每一行都匹配，更无法证明每行只匹配一次。上游还要为运行时选择默认联接边。[语义外键入口](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/auto_ontology/semantic/semantic_fk.py#L202) · [联接探测构造](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/auto_ontology/semantic/semantic_fk.py#L1639)

对计算属性同样要分来源。该版本文档中，按单表列直接提出派生公式默认关闭，从历史查询提取建议默认开启，桥接表还有独立生成路径。历史 SQL 可以暴露重复使用的计算习惯，也可能原样保留历史错误。文档特别说明每个术语取到的前十个候选不等于最常用的十个。历史频率和正式审批也要分别看待。

### 第三遍，人工修订后的系统怎样继续运行

[编译输出与认证说明](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/docs/architecture.md#output-and-certification) 有四条对接入方十分重要的限制。

- 保存编辑后会重新嵌入。已有术语的表通常不再按新表重新生成。因此外部业务词典被改过，不等于现有语义对象已自行同步。
- 如果生成名称失败留下 fallback 占位术语，表同样可能被后续编译跳过。应专门检查占位项，不能只盯着编译完成标志。
- 联接默认选择在编译时会重新计算。若企业明确禁止某条联接，应在执行层落实禁止规则，不宜只依靠一次手动切换。
- 认证标识能表示复核情况，文档没有承诺内部检索自动只用认证项。调用方可在 search_terms 显式过滤，仍须单独验证最终 SQL 的取材。

如果要对接经常修改的指标竖表，先确定稳定外部 ID 与上游对象 ID 的对应关系。用一条改名、一条改公式、一条停用分别验证哪些对象发生变化，比较保存后和再编译后的行为。这里提出的是接入验收方法。八个官方 MCP 工具没有发布词典写入接口，维护须另走受控 API、导入流程或 UI。

## 十、内外两套工具，调用权在哪一层

![外部 MCP 清单与内部 ReAct 回路](diagrams/08-loop.svg)

外层客户端看到的 search_terms 与内层 retrieve 有不同职责。前者从术语列表按名称查找；后者可结合语义和名称检索，搜索属性、计算定义和分析，必要时补看未被语义层覆盖的目录信息，并提供通往已有表的路径。外部搜索没找到“摊派”一词，不足以证明内层问答也一定失败。

在常见的 SQL 求解路径中，模型逐步决定要看什么。retrieve 让相关表进入本轮可见范围。run_sql 负责探索，submit 尝试提交最终结果。信息类问题可以用文字结束。grep、ask_user、predict 等能力取决于配置、调用环境和任务模式，不能把内部可选工具列成对外 MCP 接口。[循环分派](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/auto_ontology/retrieval/text_to_sql/react/loop.py#L660-L708) · [配置与退出条件](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/docs/architecture.md#tools)

继续跟到 [check_query](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/auto_ontology/retrieval/text_to_sql/react/run_sql.py#L382-L414)。它先对照目录检查，再看绑定目录、可能过时的已审 SQL 及本轮没有展示过的表。查不到相关表时要补证据，不能随便猜表。进入 [run_sql](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/auto_ontology/retrieval/text_to_sql/react/run_sql.py#L501-L549) 后还有次数预算、连接器选择、查询检查、执行异常与结果裁剪。这里还会生成联接放大的提示。提示给了模型修正机会，不能据此假定所有重复计算都被拦截。

这也解释了两个“100 行”的差别。内部探索结果展示限制影响模型能观察多少数据，外部 _build_answer 的截断影响客户端收到多少记录。即便两个默认数字刚好相同，也属于两个独立阶段。

## 十一、接口设计中最值得带走的一刀

上游 OpenAPI 里有多少操作？tools.py 文件头的说明仍写 87。固定提交随包规范中按 HTTP 方法实际计数为 127。我们从中找出六项 GET 映射，加上两个手写工具。更新文档数字无法替代对真实契约的检查。

[tools.py](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/mcp/auto_ontology_mcp/tools.py#L129-L216) 用精确匹配的路径模板和 HTTP 方法选择路由，末尾排除其余路径。名称由 operationId 映射，把面向前端开发者的描述改写成 Agent 选择工具时需要的提示。参数与请求体继续来自规范。[load_spec](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/mcp/auto_ontology_mcp/server.py#L84-L105) 在启动时检查已选路由是否仍然存在。

这次的实验把 GET /api/terms 从内存里的规范副本移除，原函数报告缺少该路由。反方向也值得思考。后端明天新增一个管理接口，默认不会进入 Agent 的工具表。但路径未变、字段改义也可能出错，仍须对必需字段和代表性请求做契约回归。

为什么另有两个手写工具？check_readiness 把三次读取合成一个判断；ask_question 把一串时间上展开的事件收束为一次结果。两者都跨越了单条 REST 操作的自然边界。给 Agent 设计工具时，可以先观察哪些判断经常被重复执行、哪些状态容易被误读，再决定是直接映射、聚合，还是交给独立求解过程。

## 十二、把判断放回企业取数系统

| 场景 | 推荐起点 | 不应省掉的验证 |
|---|---|---|
| 财务已有批准公式与固定取数链路 | 用术语和属性工具辅助识别，保留原执行入口 | 公式版本、授权范围、事实粒度 |
| 自助探索陌生库 | 试用 ask_question，回查 SQL 与来源 | 同名异义、近似表、联接放大 |
| 人工持续维护业务词典 | 从权威系统维护映射和变更记录 | 改名、停用、占位与重编译后的回归 |
| 仅问指标含义 | 定义与属性足够就结束 | 不为纯解释发起完整数据求解 |

本文的工程判断是先分清谁负责最终执行。外层已有明确查询规范和工具时，拿到可核验的映射就可以停。若要评价后端整套求解能力，另开一组问题做对照。两条路各自记录成本与失败原因，不必在一次用户请求里各算一次再让模型挑喜欢的答案。

### 一个可以推翻上述建议的实验

固定模型、题目、数据库快照和权限。第一轮只改变有无语义层，按官方评测思路比较结果正确率、工具次数、Token 和耗时。第二轮固定语义层，比较外层受控执行与 ask_question 整体委派。第二轮改变了控制流程，差异不能归功于本体本身。

样本至少覆盖同名异义、分子分母、参与多次活动、同名新旧表、无权读取、空结果、术语修订和超过一百行。对每题准备能核对的预期结果与中间量，允许等价 SQL。若外层自建路径持续漏掉上下文，完整委派在相同权限要求下明显更稳且成本可接受，就应调整分工。上述对照尚未在企业环境运行。

### 合上源码，试着回答

- 连接列表不可读且 ready 为 true，为什么可以尝试问答，却不能承诺查询成功？
- 把“参加过活动”改为“按参加次数加权”，同一段 JOIN 为什么可能获得新的业务意义？
- 只看二者都叫“利润率”，哪一步最适合决定分母，哪一步能证明落地时没多算一行？
- 如果明天只新增第九个 MCP 工具，你会把哪一种可复用判断交给它？它需要哪些证据，失败时应返回什么？

## 参考资料

- [NVIDIA 原项目与评测目标](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/README.md) · [官方架构与配置](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/docs/architecture.md) · [MCP 使用说明](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/mcp/README.md)
- [发布包与版本](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/mcp/pyproject.toml) · [工具选择](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/mcp/auto_ontology_mcp/tools.py) · [服务注册](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/mcp/auto_ontology_mcp/server.py) · [Apache 2.0 许可](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/LICENSE)
- [逐项源码索引](sources.md) · [验证记录与复现方式](verification.md) · [实验脚本](labs/verify.py)
