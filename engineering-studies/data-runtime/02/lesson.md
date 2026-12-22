# 法度之器：Cube Core 的语义运行时架构

> 同一张账，两条都能执行的 SQL，一条给出 60%，另一条给出 65%。怎样让下一个调用者知道自己拿到的究竟是什么？

观澜阁 · AI 原生取数能力工程 · 第 02 章。承接上一章的分院取数案例。本篇依据可核对的课堂内容与源码重建，图解重绘，客观题按原知识点重编，另加两组可运行实验。教学口径、数据和接口提案均为虚构示例。未取得逐字课稿或原题选项。

## 一、先当一次报表使用者

集团财务要看 2026 年 11 月各分院营业收入、实收金额和实收率，按实收率升序排查异常。分院 B01 在这个极小样本里只有两个营业日。暂且假设收入和实收已按同一业务归属期入账，人民币元，退款已冲减，数据完整。

| 分院 | 营业日 | 营业收入 | 实收金额 | 当日实收率 |
| --- | --- | --- | --- | --- |
| B01 | 11 月 1 日 | 10,000 | 8,000 | 80% |
| B01 | 11 月 2 日 | 20,000 | 10,000 | 50% |

如果经营负责人问“平均每天的实收率是多少”，两天各一票，答案是 (80% + 50%) ÷ 2 = 65%。如果财务问“这三万元收入里实收了多少”，每一元各一票，答案是 18,000 ÷ 30,000 = 60%。后一天收入是前一天的两倍，所以它在第二种问题里占两倍权重。

![图一 · 两种权重，两个问题](diagrams/01-rate.svg)

试把第二天拆成两笔各一万元、实收五千元的记录。账没有改变，直接平均行比率却从 65% 变成 60%。这个变化给我们一个比背公式更有用的测试方法：**只改变记录的物理切分，业务结果应当保持不变。** 日均口径也要先还原到日，再做平均。

### 实验一 · 在任意支持这些表达式的环境里复算

```sql
WITH daily(day_id,branch,income,received) AS (
  SELECT '2026-11-01','B01',10000,8000
  UNION ALL SELECT '2026-11-02','B01',20000,10000
  UNION ALL SELECT '2026-11-01','B02',0,0
)
SELECT branch, SUM(income) AS income, SUM(received) AS received,
       1.0 * SUM(received) / NULLIF(SUM(income),0) AS receipt_rate,
       AVG(1.0 * received / NULLIF(income,0)) AS mean_day_rate
FROM daily
GROUP BY branch ORDER BY branch;
```

SQLite 内存实跑返回 B01 的 30000、18000、0.6、0.65。B02 的金额都是零，两个比率均为 NULL。零分母表示本例无定义，不能替换为经营表现 0%。如果完全缺行，GROUP BY 连 B02 都不会返回。要区分未开业、未上报与真零，需引入应报分院清单及完整性标记。

## 二、Cube 选择在哪一层解决问题

第一章的 dbt MCP 让 Agent 可以发现指标、了解维度、提出查询。现在把问题向下追一层：BI、Python 脚本和 Agent 都要用同一个实收率，谁来保证三者在改变时间范围时仍遵守同一条计算规则？

Cube 的切入点是把可复用的业务对象建成模型，允许调用方选成员、时间范围、过滤条件和排序。编译器根据模型决定怎样取数。底下仍然要面对具体数据库的能力、查询成本与刷新策略。把这段从接收请求到返回结果的运行过程称作语义运行时（Semantic Runtime），方便我们讨论各部分职责。

![图二 · 一套定义如何进入不同调用路径](diagrams/02-runtime.svg)

| 概念 | 在分院例子里指什么 | 建错会怎样 |
| --- | --- | --- |
| Cube | 一组有明确粒度的事实及其可查询成员 | 混入不同粒度后金额重复 |
| Dimension | 分院、营业日等分组或过滤依据 | 误用入账日会跨月 |
| Measure | 收入合计、实收合计、实收率 | 先除后加会改变含义 |
| Join | 两组对象的键、关系方向与基数 | 重复匹配或丢掉无匹配行 |
| View | 面向使用者组织开放的成员 | 暴露同名异义字段，增加选择成本 |
| Pre-aggregation | 提前计算并保存可复用的聚合结果 | 粒度或刷新时点不合适会失去价值 |

业务词典告诉人“实收”在本部门如何使用。可执行定义还要指定事实来源、归属日期、冲销规则、计算顺序和合法维度。词典改了释义，历史报表是否重算？这需要一次有版本、有评审的发布决定。把更新后的注释交给模型，无法替代这次决定。

## 三、先建模，再观察查询会要求什么

假设上游已经提供一张干净的日宽表，每个分院每天恰有一行。以下是按 Cube YAML 形式写的教学模型，省略连接、访问策略与物化配置。代码没有接入生产库。

```yaml
cubes:
  - name: branch_daily
    sql_table: mart.branch_daily
    dimensions:
      - name: branch_id
        sql: branch_id
        type: string
      - name: business_day
        sql: business_day
        type: time
    measures:
      - name: income
        type: sum
        sql: income_amount
      - name: received
        type: sum
        sql: received_amount
      - name: receipt_rate
        type: number
        sql: "1.0 * {received} / NULLIF({income}, 0)"
```

仔细看最后一行。它引用两个已经定义的度量，计算顺序因此可以随查询粒度变化而保持一致。只按分院分组时先得到分院的两笔合计。再加月份时，每个分院每月独立求出两笔合计。撤掉分院时，应对全集团重新求比，不能把各分院百分比相加。

### 如果底层其实是指标竖表

同一营业日可能有两行，分别是 income 和 received。模型可以立在一个先做条件聚合的逻辑视图上。下面只保留核心投影。

```sql
SELECT branch_id, business_day,
       SUM(CASE WHEN metric_code='income' THEN amount END) AS income_amount,
       SUM(CASE WHEN metric_code='received' THEN amount END) AS received_amount
FROM finance_metric
WHERE scenario='actual' AND revision='v3'
  AND metric_code IN ('income','received')
GROUP BY branch_id,business_day
```

这里假设已选定一套有效版本，剩余记录允许求和。若竖表存的是多次修订快照，必须先选生效记录。若混有本月累计值，必须先确定期末值或增量算法。缺失项仍为 NULL，跨日 SUM 又可能忽略 NULL；对外出数前应另验应报与实报集合。否则一边少了一天，另一边完整，仍会算出一个看似合理的百分比。

### 原生语义查询

向 REST API 的 /cubejs-api/v1/load 提交如下请求体。示例把月份固定在北京时间，日期范围采用日期形式；真实调用还要配合认证和部署前缀。

```json
{
  "query": {
    "measures": ["branch_daily.income", "branch_daily.received", "branch_daily.receipt_rate"],
    "dimensions": ["branch_daily.branch_id"],
    "timeDimensions": [{
      "dimension": "branch_daily.business_day",
      "dateRange": ["2026-11-01", "2026-11-30"]
    }],
    "timezone": "Asia/Shanghai",
    "order": {"branch_daily.receipt_rate": "asc"},
    "limit": 100
  }
}
```

只筛选时间，不按天拆开。limit 是最多返回的行数，集团超过一百分院时不能把第一页叫作全部。并列值需要稳定的次序和分页策略。零分母单列说明，不应依赖各数据库不同的 NULL 排序判断经营优劣。

### 结构化查询的两种语义

用 SQL 描述意图仍有两种选择。第一种通过 Cube SQL API 的 MEASURE 表达式引用已建模的度量。第二种直接面向物理库。下面分别给出示意，第一段假定 SQL 接口已暴露对应名称。

```sql
SELECT branch_id, MEASURE(income), MEASURE(received),
       MEASURE(receipt_rate) AS rate
FROM branch_daily
WHERE business_day >= '2026-11-01' AND business_day < '2026-12-01'
GROUP BY branch_id ORDER BY rate ASC LIMIT 100
```

```sql
SELECT branch_id, SUM(income_amount), SUM(received_amount),
       1.0 * SUM(received_amount) / NULLIF(SUM(income_amount),0) AS rate
FROM mart.branch_daily
WHERE business_day >= '2026-11-01' AND business_day < '2026-12-01'
GROUP BY branch_id ORDER BY rate ASC LIMIT 100
```

第二段是手写等价逻辑，假定营业日已按本地日期落库，并非 Cube 生成 SQL 的运行截图。把过滤写成左闭右开，避免漏掉最后一天的时分秒。对照时还须统一时区、可见分院、NULL 排序和小数精度。Semantic SQL 的价值在于既能写结构化表达式，又能引用统一口径。物理 SQL 提供更大的自由，也把更多正确性责任交给调用方。

## 四、沿着源码走一遍

本节固定在 cube-js/cube 的 e21495d822fa2e214f610e7e919955e3531cb41a。阅读时把请求的形状写在纸上，每过一层追问一句：这里多知道了什么？还有什么不知道？

### 第一站 · API Gateway

在 gateway.ts 的 load 方法中，先看 getNormalizedQueries，再看 metaConfig 与 filterVisibleItemsInMeta，随后进入 getSqlQueriesInternal。前者把请求整理成内部表示，元数据帮助解释可见成员，后者把查询送去生成 SQL。源码还会为结果准备 annotation。名字、类型和展示信息，决定了下游能否正确消费数值。

```typescript
// 教学转写，省略参数与错误分支
const requests = normalize(input, context)
const meta = visibleMetadata(context)
const plans = await compile(requests, context)
const rows = await Promise.all(plans.map(async (plan, i) => {
  const response = await execute(plan, context)
  return annotate(response, requests[i], meta)
}))
```

这里有两个容易被忽略的细节。其一，隐藏元数据本身不能证明底层数据已经隔离，必须继续检查实际执行时的权限。其二，load 对一组查询使用 Promise.all，说明已有多项请求可以并发处理。它不会替调用者推断出“先找亏损分院，再对这些分院测算盈亏平衡”的依赖图。

源码还从多份结果中选取最早的刷新时间作为整体新鲜度依据。想象收入更新到 10 点，实收只到 8 点。统一显示 10 点会误导用户。标 8 点更加保守，但仍无法证明两边都读到了 8 点的同一快照。财务结账还要核对共同的结账批次。

### 第二站 · Schema Compiler 与 Planner

模型编译把声明变成可解析的成员和关系。查询规划要把本次选择的成员落到具体路径。以 receipt_rate 为根，展开 income 和 received 两个叶子，保留分院键，施加时间约束，再判断能否用已有汇总回答。这里用逻辑依赖解释行为，实际内部阶段会随规划器和版本变化。

![图三 · 派生指标展开与重新聚合](diagrams/03-plan.svg)

为什么不能把实收率字符串直接替换进 SQL？因为同一成员在 WHERE、分组、聚合后过滤中所处的阶段不同。比如“只看实收率低于 70% 的分院”，B01 整月 60% 应入选。若先删掉 80% 那天，最后就只剩 50%。正确做法是先汇总，再对结果过滤，例如 HAVING 或外层查询。

阅读 Cube 时还会遇到 Tesseract。这里把它放在规划器演进的位置。评审引擎切换时，要用同一批模型逐项对比生成 SQL、复杂关联、空值与时间语义。本文没有验证某个版本默认启用哪条规划路径，也不把所有查询都归到同一实现。

### 第三站 · Query Orchestrator

打开 QueryOrchestrator.ts 的 fetchQuery。它先调用 loadPreAggregationsOrFallBack，记录用到哪些物化表及刷新信息，随后在具备实际查询的常规分支进入 queryCache.cachedQueryResult。源码还有只返回构建信息、只允许预聚合以及回源等条件分支。

```typescript
// 只保留与本例有关的控制路径
const loaded = await loadPreAggregationsOrFallBack(request)
if (rollupOnly && !loaded.sourceFallback && noTables(loaded)) {
  throw new Error("预聚合不可用")
}
return cachedQueryResult(loaded.queryBody, loaded.tables)
```

注意调用缓存方法不等于已经命中缓存。也不能从方法名推出每次无匹配都会自动扫描大表。是否允许回源要看部署和请求策略。对于在线高峰期，一次快速而可解释的拒绝，可能比把数百条查数请求同时压进主库更有价值。

### 第四站 · Source Drivers 与 Cube Store

源驱动负责连接和执行，数据库承担实际的过滤、扫描与聚合。采用外部预聚合时，Cube Store 可以存放和查询已构建的汇总数据。编译器知道哪些结果可以复用，执行层知道这些结果是否可用。把两者分开，才能解释“理论上能命中，为何这次却没有命中”。

## 五、缓存到底在节省哪一笔钱

设一千名用户查看相同月报。结果缓存可以复用相同查询的答案。下一位用户改看某一周，原来的整月答案无法拆开。若持有分院每日收入和实收合计，就可能重新聚合出这一周的答案。预聚合保留的是一组可继续计算的事实。

![图四 · 哪些答案可以从日汇总重算](diagrams/04-rollup.svg)

| 已保存的内容 | 新请求 | 能否准确回答 |
| --- | --- | --- |
| 每日分院收入、实收 | 整月分院实收率 | 可以，要求范围完整、维度一致 |
| 每日实收率 | 整月实收率 | 缺少权重 |
| 每月分院两笔合计 | 11 月 3 至 9 日 | 无法拆出指定日期 |
| 每日分院两笔合计 | 按医生计算 | 医生维度已丢失 |
| 每日去重患者数 | 月去重患者数 | 同一人可能跨日出现 |

数学上能算只是第一关。引擎还要匹配维度、过滤、时间粒度、时区、可加性和可用分区。按部门隔离的用户也不能读取一个已丢掉部门维度的全集团汇总来恢复本部门结果。

怎么判断值得建？以一个刷新周期为单位，对比“重复查询节省的扫描和等待”与“构建、存储、刷新及迟到数据修复”。高频固定报表适合做候选，低频探索先保留按需执行。性能实验分冷缓存、热缓存、预聚合命中、过期和构建失败五组。分别记录 P50、P95、源库扫描量、排队时间、命中路径和水位。先验结果等价，再谈加速。

## 六、让一条完全合法的 JOIN 算错账

把同一月的三万元收入拆成三笔，每笔一万元。实收只有两笔，八千和一万元。两张表都能按分院查询。若用分院键把明细直接相连，每笔收入会遇到两笔实收，每笔实收会遇到三笔收入。

![图五 · 三对二的关联如何改变权重](diagrams/05-join.svg)

### 实验二 · 同时看错法、伪修复与正确基线

```sql
WITH income(branch,amount) AS (
  SELECT 'B01',10000 UNION ALL SELECT 'B01',10000
  UNION ALL SELECT 'B01',10000
), receipt(branch,amount) AS (
  SELECT 'B01',8000 UNION ALL SELECT 'B01',10000
), exploded AS (
  SELECT COUNT(*) AS n, SUM(i.amount) AS a, SUM(r.amount) AS b,
         SUM(DISTINCT i.amount) AS dedup
  FROM income i JOIN receipt r ON i.branch=r.branch
), i1 AS (SELECT branch,SUM(amount) AS a FROM income GROUP BY branch),
r1 AS (SELECT branch,SUM(amount) AS b FROM receipt GROUP BY branch)
SELECT n, exploded.a, exploded.b, dedup, i1.a, r1.b,
       1.0*r1.b/NULLIF(i1.a,0) AS rate
FROM exploded CROSS JOIN i1 JOIN r1 ON i1.branch=r1.branch;
```

SQLite 内存实跑得到一行：6、60000、54000、10000、30000、18000、0.6。错误关联给出 54,000 ÷ 60,000 = 90%。金额去重把三笔同额的真实收入折成一笔。示例用 CROSS JOIN 仅为了把单行诊断值并排展示。

正确基线是两侧分别按共同粒度聚合，再对齐。本例只有一个月、一种币种、一个分院。真实环境还要纳入租户、期间、币种等键。仅一侧存在的分院会被内连接丢掉，应从应报清单出发分别左连接，并区分缺报和业务零值。

Cube 通过模型关系、基数和主键为特定度量处理重复计数提供信息。若主键不唯一、维表存在多段历史，模型也可能产生错误。假如用户追问“哪张发票没收齐”，上面的分院合计根本无法回答。需要发票与收款核销关系。只有分院键，不能凭空建立交易对应。

### 三种不同的许可

- 技术可连。两个字段可比较，数据库允许执行。
- 业务可连。双方粒度、有效时间与分摊规则使计算有意义。
- 当前身份可连。业务认可这条路径，当前用户也获准在这个用途下使用它。

三项须分别验证。一个角色可以查看两份汇总，仍可能被禁止拼出患者级明细。直接 SQL、导出后本地拼接和缓存复用应服从相同约束。

## 七、多数据源如何落到自己的问题上

下表是一套用于讨论的部署假设，未对具体连接器做兼容性认证。阿里云产品名称统一写作 AnalyticDB for MySQL（ADB）。

| 来源假设 | 数据形态 | 优先动作 | 验证点 |
| --- | --- | --- | --- |
| Apache Doris | 已结账指标竖表 | 按版本过滤并在源端聚合 | 金额精度、快照、分区裁剪 |
| ADB | BI 日宽表 | 过滤期间，投影必要字段 | 日期边界、超时、查询计划 |
| MySQL | 分院组织关系 | 取指定期间生效的映射 | 历史变更、唯一性、权限 |

Cube 可以面向多个数据源建模。跨源预聚合关联有具体条件，不能由此推导任意跨库 SQL 都可以执行。即使三个源都能通过某种 MySQL 客户端连接，也要分别验证函数、类型、取消查询、计划和负载上限。

![图六 · 多源结果必须先通过对齐检查](diagrams/06-sources.svg)

若两个事实源相互独立，且授权范围已知，可以限并发下推。若组织映射决定可见分院，则先取得受信范围，再下发到事实源。若实收源超时，收入仍可单独展示，实收率必须标成不可计算。不能把超时解释成实收为零。

当月报反复按不同阈值重算时，可以把已授权、已缩减的中间结果暂存到隔离的 DuckDB 工作区。CSV 适合交换，但要额外处理类型、精度和生命周期。中间态应绑定身份范围、口径、来源批次和过期时间。对单次小查询，写盘与读回可能比直接在源端聚合更慢。这里属于造物轩候选方案，和 Cube Store 的产品职责要分开看。

## 八、把设计带回 Agent 的取数契约

以下接口是本课程的设计推演。先让一个普通 Python 程序也能完成调用，Agent 和 Skill 可以复用同一套能力。首版只需两个查询入口，共享身份、策略、执行与结果协议。

| 入口 | 调用者负责 | 运行时负责 |
| --- | --- | --- |
| semantic | 选择度量、维度、范围、筛选 | 绑定口径版本，检查可组合性，生成计划 |
| sql | 声明查询空间和 SQL，传递绑定值 | 解析目标方言，核对对象与关系，限定执行权限 |

sql 下再标清 modeled 或 physical。前者针对语义对象，后者仅对获批的物理对象开放。严禁在语义查询失败时自动换到更宽的物理权限。身份从服务端认证上下文取得，模型不能自行声明租户或授权范围。

### 一次成功调用需要留下哪些证据

```json
{
  "mode": "semantic",
  "metric": "receipt_rate",
  "group_by": ["branch_id"],
  "period": {"from": "2026-11-01", "until": "2026-12-01"},
  "filters": {"branch_id": ["B01"]},
  "definition_version": "v3"
}
```

```json
{
  "status": "ok",
  "query_id": "demo-02",
  "rows": [{"branch_id": "B01", "receipt_rate": "0.6000"}],
  "unit": "fraction",
  "grain": ["branch_id"],
  "definition_version": "v3",
  "snapshot": "demo-nov-close",
  "complete": true,
  "truncated": false
}
```

返回小数比例，展示层负责把 0.6000 显示为 60%。四位小数是示例显示精度。对账需要更高精度时保留原始分子、分母及统一的舍入规则。面向 Agent 的结果只携带必要信息，详细执行计划和脱敏诊断由 query_id 关联到受限审计记录。

### 失败也要能指导下一步

| 观察 | 建议返回 | 调用者下一步 |
| --- | --- | --- |
| 名称同时指本期收款和本期核销 | AMBIGUOUS_METRIC | 询问归属期 |
| 选择了不可组合的维度 | INVALID_GRAIN | 换合法维度或换模型 |
| 关系未授权 | JOIN_DENIED | 停止，给出允许的汇总选择 |
| 月份缺报 | INCOMPLETE_PERIOD | 呈现缺口，不做完整排名 |
| 一侧超时 | SOURCE_TIMEOUT | 在预算内重试失败侧，核对批次 |

如果每种错误都返回“SQL 执行失败”，模型只能反复猜测。给出错误类型、失败阶段和允许的下一步，能让 Agent Loop 在有限轮次内收敛。反过来，暴露完整堆栈、库名和敏感字段，既增加上下文成本，也可能越权。

## 九、横向会审与工程反思

| 方案 | 最有价值的能力 | 仍要自己回答的问题 |
| --- | --- | --- |
| 参数化业务查询 | 固定报表容易验证，早期成本低 | 新增维度是否每次都要改服务 |
| dbt MCP 与 MetricFlow | 可发现的指标接口和指标编译路径 | 怎样承接受控物理 SQL 和异构来源 |
| Cube Core | 多接口共享模型，规划与执行分工，有预聚合体系 | 谁维护模型，如何验证方言、刷新和关联 |
| 自研轻量运行时 | 能贴合竖表、授权与批次制度 | 会不会逐渐重写一套不完整的查询优化器 |

### Cube 做得好在哪里

第一，把重复出现的业务决策放进可审查的模型。第二，允许同一个定义在多个入口复用，减少报表与对话各写一套公式的机会。第三，查询计划和实际执行可分别观察，排查错误时可以区分“选错成员”“编译不符合预期”和“读到旧数据”。

### 哪些代价容易被低估

一个错误口径一旦被共享，错误也会被同时放大。关系图越自由，歧义路径越多。预聚合增加刷新任务、存储和回填。纯粹为几个固定月报引入整套系统，可能增加维护成本。反过来，若几十个系统都独立写同一条计算规则，继续维护模板也可能更贵。

### 以《Agent 内功心法》审视

- 工具与动作空间。给模型可组合的合法动作，让它选择要观察的业务事实。把不能由文本承诺保证的权限放到执行边界。
- 上下文工程。先展示可选成员，再按需给出特定口径、可用维度和失败原因。模型不需要每轮读取全库结构。
- 状态与记忆。会话可以记得上次查了 B01，运行态必须记得上次用的版本和批次。旧答案不能充当新数据。
- 规划与反馈。可以确定的依赖交给程序调度。遇到“实收按哪个月份归属”这类语义分歧，保留向人澄清的动作。
- 评测。用物理切分不变、跨入口一致、无权必拒、缺报必显等性质检验系统。只测能否执行会放过本章两个错误答案。

### 造物轩应当先做什么

先在一个已验证的数据源上建一张竖表和一张宽表，给三个指标、一条合法关联与一条禁止关联建立对账样本。语义查询和受限 SQL 同时交付，共用一个策略入口、只读连接与统一结果。把 Cube 作为对照组，测同样的问题。第二轮再接其他数据源，逐一测精度、超时取消和执行计划。只有高频重复计算被证实时才增加物化或本地中间态。

判断“更快”，量到正确答案的端到端耗时，同时看调用轮数、排队、源库成本。判断“更强”，看固定用例中能在允许范围内正确回答多少类问题。判断“更好”，看口径一致性、错误可恢复性、可追溯性与误放行。权限违规不能被平均分掩盖。

反过来审视这个建议：如果参数化查询已经覆盖主要场景，新增语义层没有减少重复定义或错误，就应延后复杂建模。如果工具已经可以按确定规则完成任务，就不必为了“AI 原生”在查询内部再调用一次模型。

## 十、六道客观题

以下为重编自测题。先独立作答，再到随章 quiz.json 核对解析。

1. 第二天一笔业务拆成两笔后，哪种月度实收率算法保持不变？

A. 直接平均每行实收率　B. 取最后一行　C. 汇总实收除以汇总收入　D. 对金额去重后求和

2. 需要找月实收率低于 70% 的分院，应在哪一步筛选？

A. 先筛每日比率　B. 分院月度聚合后　C. 对原始金额做去重　D. 只读最近一天

3. 三笔收入、两笔实收只按分院关联。没有逐笔映射，怎样取得分院月报？

A. 按金额去重　B. 取前两行　C. 直接相连再分组　D. 两侧先聚合到共同粒度再核对

4. 日汇总需要支持按周重算实收率，至少保留什么？

A. 日期、分院及两笔可加金额　B. 每日百分比　C. 月末百分比　D. 各日排名

5. 多个数据源刷新时间不同，取最早时间能说明什么？

A. 已实现分布式事务　B. 已消除缺报　C. 可给出保守刷新时间，仍需核对批次　D. 允许忽略时区

6. 用户无权关联两张明细表，下一步如何处理？

A. 拆成两次导出后拼接　B. 停止该路径并提供获准的汇总方式　C. 改用物理 SQL　D. 交由另一个 Agent 执行

## 十一、费曼研读题

假设你负责一个医疗集团的取数能力，现有 Doris 指标竖表、ADB 经营宽表、MySQL 组织表，团队希望两周内交付能对账的首版。Cube 的哪些思想必须保留？哪些组件直接采用、简化或推迟？如果你决定完全不部署 Cube，如何证明同一指标经两个入口仍能得到相同结果？

请从第一性原理解释什么叫一次正确取数，从系统性思维说明身份、粒度、时间、成本和失败如何相互影响，从渐进式交付说明第一步、反例和撤销决定的条件。最后用非技术语言向财务解释为什么 65% 和 90% 都不能填进这张月报。

## 研读资料与证据边界

- [Cube 模型参考](https://docs.cube.dev/reference/data-modeling/cube) · 对照成员定义。
- [REST 查询格式](https://docs.cube.dev/reference/core-data-apis/rest-api/query-format) 与 [SQL 查询格式](https://docs.cube.dev/reference/core-data-apis/sql-api/query-format) · 对照请求空间。
- [API Gateway 源码](https://github.com/cube-js/cube/blob/e21495d822fa2e214f610e7e919955e3531cb41a/packages/cubejs-api-gateway/src/gateway.ts#L2755-L2844) · 规范化、元数据、并发和刷新时间。
- [Query Orchestrator 源码](https://github.com/cube-js/cube/blob/e21495d822fa2e214f610e7e919955e3531cb41a/packages/cubejs-query-orchestrator/src/orchestrator/QueryOrchestrator.ts#L261-L349) · 预聚合、回源与结果缓存。
- [模型关联](https://docs.cube.dev/docs/data-modeling/joins) · 基数与主键。
- [预聚合](https://docs.cube.dev/docs/pre-aggregations) 与 [跨预聚合关联](https://docs.cube.dev/docs/pre-aggregations/joining-pre-aggregations) · 验证可复用条件与限制。

源码定位固定到研读提交，在线文档可能继续更新。两组内存 SQL 已执行，未部署 Cube，未连接三种业务数据库，也未做吞吐、权限或跨源一致性实测。所有性能建议均为待验证假设。

下一章研读 Wren AI。即使已经有统一的指标定义，Agent 仍然可能引用旧例子、选错月份、拼错关联。我们将追踪一个业务问题怎样经过上下文选择、语义规划、校验和执行，找到每一步能发现的错，以及仍会漏掉的错。
