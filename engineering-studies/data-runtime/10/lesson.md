# 从一次取数到独立运行时：十章会审与造物轩交接

> 财务只问了一个数。系统要有能力解释它为什么是这个数，也要知道什么时候不能给出这个数。

## 一、回到第一天的目标

我们要做一个更快、更强、更好的 Agent 取数工具。称为 Data Runtime，是为了强调它能独立承接一次有边界的取数动作。业务 Agent、Skill、报表程序和测试脚本在相同身份与快照条件下应得到可对账的结果。工具不替财务负责人制定制度，也不必主动接管整个经营分析任务。

最后一课只接一个委托。取北京区域十一月各分院月末实收率，列出低于 70% 的分院并说明缺口。约定缺口指距离 70% 还差的实收金额。若要解释经营原因，那是下一项分析任务。

| 分院 | 收入 | 归属实收 | 数据状态 |
| --- | --- | --- | --- |
| B01 | 30,000 | 18,000 | 已关账 |
| B02 | 0 | 0 | 已关账 |
| B03 | 40,000 | 未上报 | 缺一侧 |
| B04 | 20,000 | 14,000 | 已关账 |

先手算。B01 为 60%，距离 70% 差 10 个百分点，金额差 3,000 元，全部未收金额却是 12,000 元。B04 正好等于 70%，不满足严格小于。B02 无定义。B03 不知道。可以报告已确认 B01 低于目标，不能说全北京只有一家低于目标。

![四家分院的结果不能只剩一个百分比](diagrams/01-study.svg)

如果工具只返回一行 B01 和一个 60%，用户很可能读出一个错误的全局结论。结果必须能表达可见范围、完整程度和无法计算的原因。

## 二、把前九章放在一张决策表上

| 研读 | 解决的问题 | 带进首版 | 暂缓与理由 |
| --- | --- | --- | --- |
| 01 · dbt MCP | 如何设计动作 | 发现、描述、查询 | 全部底层工具会增加选择成本 |
| 02 · Cube | 共享定义与执行 | 口径版本、统一计划 | 未证实热点前不建全量物化 |
| 03 · Wren AI | 理解模型与检查查询 | 区分规划、校验和执行 | 推理及记忆先由调用方承担 |
| 04 · MetricFlow | 指标依赖 | 可加金额、差额、比率 | 暂缓通用指标编译器 |
| 05 · Ibis 等 | 查询表达 | 语义参数与受限 SQL | 不强求无损跨方言翻译 |
| 06 · Trino 等 | 跨源计划 | 分源下推、限并发、快照检查 | 暂缓常驻联邦集群 |
| 07 · Looker、Cube | 关联正确性 | 已批准路径、粒度与主键 | 禁止猜任意联接关系 |
| 08 · DuckDB 等 | 重复计算 | 任务内复用和清理 | 默认不落盘，不跨用户共享 |
| 09 · Arrow 等 | 交付成本 | 小结果与大结果分开 | 驱动替换要靠压测证明 |

这九行的价值在于可以同时做减法。观察到同一项目同时具备十种能力，并不意味着我们的第一版也要启动十项基础设施。

## 三、先画出可以独立运行的最小架构

![独立运行的取数能力](diagrams/02-study.svg)

推荐从一个 Python 包和薄服务入口开始。普通程序可以只导入核心方法做离线测试。同一核心再由 HTTP 或 MCP 适配给现有 Agent。业务词典可先使用现有版本化资料。数据库凭据由运行环境管理，服务端验证调用身份，不接受模型自报的高权限角色。

| 组件 | 输入与输出 | 应有的独立测试 |
| --- | --- | --- |
| 目录 | 当前身份到可发现成员 | 不应暴露受限字段 |
| 绑定 | 候选指标到明确版本与期间 | 歧义应要求澄清 |
| 规划 | 逻辑请求到受限执行步骤 | 依赖与过滤阶段正确 |
| 策略 | 身份、用途、路径到允许或拒绝 | 两表可读但联接禁止 |
| 执行 | 已批准计划到源端结果 | 超时、取消、有限重试 |
| 对账 | 结果和预期清单到质量状态 | 缺报、重复、错版、零分母 |
| 交付 | 质量状态与结果到摘要或句柄 | 预览截断不能假装全量 |

这是代码边界，七项职责可以放在同一个进程里。

## 四、设计一个 Agent 真正可以用的动作

建议只有三个主要动作。discover 发现可选对象，describe 解释特定对象的口径和限制，query 执行取数。query 使用互斥的语义参数与 SQL 两种请求。已知正式指标时可以直接查询，无须每次再走两轮发现。

### 语义请求

```json
{
  "mode": "semantic",
  "dataset": "branch_close",
  "metrics": ["income", "received", "receipt_rate", "gap_to_target"],
  "dimensions": ["branch_id"],
  "filters": {"region": "BJ"},
  "period": {"start": "2026-11-01", "end_exclusive": "2026-12-01"},
  "timezone": "Asia/Shanghai",
  "definition": "close_v3",
  "target_fraction": "0.70",
  "having": {"receipt_rate": {"lt": "0.70"}},
  "quality": "include_exceptions"
}
```

### 受限 SQL 请求

```json
{
  "mode": "sql",
  "space": "modeled",
  "dialect": "mysql",
  "statement": "SELECT branch_id, income, received FROM BranchClose WHERE region=? AND month_id=?",
  "params": ["BJ", "2026-11"]
}
```

第二条请求取得相同的基础量。让同一评测程序重算比率并核对异常集合，才能与语义路径对账。它本身没有筛选低于目标的分院。物理 SQL 只向另有授权的调用者开放，并绑定已批准对象。未知方言、无法解析的结构或无法验证的范围均拒绝。

### 返回值

```json
{
  "query_id": "demo-close-11",
  "status": "partial",
  "definition": "close_v3",
  "snapshot": "2026-11-close",
  "scope": {"expected": 4, "computable": 2},
  "rows": [
    {"branch_id": "B01", "income": "30000.00", "received": "18000.00",
     "receipt_rate": "0.6000", "gap_to_target": "3000.00"}
  ],
  "exceptions": [
    {"branch_id": "B02", "reason": "ZERO_DENOMINATOR"},
    {"branch_id": "B03", "reason": "MISSING_RECEIPTS"}
  ],
  "complete": false,
  "truncated": false
}
```

这里有四家应报、两家可计算、一家低于目标。B04 已计算但不入选。结果没有分页截断，仍不完整。对外可以说“已核实 B01 为 60%，距目标差 3,000 元。B02 无收入，B03 实收缺报，暂不能确定完整名单。”

## 五、让运行时承担可以确定的步骤

![一次查询的关键决策](diagrams/03-study.svg)

```python
# 架构伪代码，不代表生产实现
async def query(request, identity, deadline):
    scope = await authorize(identity, request)
    spec = bind(request, scope, versions())
    plan = compile_and_check(spec, scope)
    parts = await run_ready_tasks(plan, deadline)
    checked = reconcile(parts, plan.expected_keys)
    return present(checked, scope)
```

先验证调用者和数据集，再按模型展开检查实际路径。独立节点在各来源的并发上限和同一个总截止时间内执行。分母与分子同源时可以合并扫描。若某源故障，不把所有成功查询重新发一次；能固定快照才重试失败侧。借助 query_id 留下受限审计证据，错误消息只提供允许的下一步。

### 最小可运行的对账实验


```python
from decimal import Decimal as D
def finish(i,c):
    if i["scope"] != c["scope"]: return "DENIED"
    if i["batch"] != c["batch"]: return "SNAPSHOT_MISMATCH"
    if i["keys"] != c["keys"]: return "INCOMPLETE"
    if any(x["value"] is None for x in [i,c]): return "MISSING"
    if i["value"] == 0: return "UNDEFINED"
    return D(c["value"])/D(i["value"])
i = dict(scope="east",batch="nov-v3",keys=("B01",),value=30000)
c = dict(i,value=18000)
cases = [finish(i,c),finish(i,dict(c,scope="other")),
         finish(i,dict(c,batch="nov-v2")),finish(i,dict(c,keys=())),
         finish(i,dict(c,value=None)),finish(dict(i,value=0),c)]
assert cases==[D("0.6"),"DENIED","SNAPSHOT_MISMATCH","INCOMPLETE","MISSING","UNDEFINED"]
print(cases)
```


六个断言依次覆盖正常、范围不同、批次不一、键集合不一、值缺失和分母零。它仅验证两份单键聚合结果的判定顺序，scope 比较不能替代实际授权。真正系统还应验证应报集合、唯一键、币种、精度、定义以及两侧是否来自可信来源。两边都丢掉同一个分院时，互相比对仍会通过。

## 六、用四个分院做端到端验收

```python
import duckdb
db = duckdb.connect()
rows = db.execute("""
WITH base(branch, income, cash) AS (VALUES
 ('B01',30000,18000), ('B02',0,0),
 ('B03',40000,NULL), ('B04',20000,14000))
SELECT branch,
 CASE WHEN cash IS NULL THEN 'MISSING_RECEIPTS'
      WHEN income=0 THEN 'ZERO_DENOMINATOR'
      WHEN cash < 0.70*income THEN 'BELOW'
      ELSE 'MET' END AS state,
 CASE WHEN income>0 AND cash IS NOT NULL
      THEN GREATEST(0,0.70*income-cash) END AS gap
FROM base ORDER BY branch
""").fetchall()
assert rows==[("B01","BELOW",3000),("B02","ZERO_DENOMINATOR",None),
              ("B03","MISSING_RECEIPTS",None),("B04","MET",0)]
print(rows)
```

这个查询先保留所有分院的质量状态，最后再将低于目标者与异常者分开展示。把 WHERE rate < 0.7 放在最外层之前，先问缺报证据是否还有单独的交付路径。若没有，异常会在过滤时消失。

## 七、速度提高十倍，先决定量什么

![假设一次取数耗时十秒](diagrams/04-study.svg)

假设基线 10 秒，模型多次往返占 6 秒，源端占 3 秒，其他占 1 秒。即使源端查询瞬间结束，整体仍有 7 秒，最多约 1.43 倍。若要到 1 秒，必须同时改变模型往返、源端扫描与交付路径。以上是假设分解，未进行系统跑分。

| 目标 | 观察指标 | 反证 |
| --- | --- | --- |
| 更快 | 正确答案端到端 P50、P95，模型轮次、排队、扫描、传输 | 只改善单条 SQL，用户等待不变 |
| 更强 | 竖表、宽表、联表、派生、多源、情景的正确覆盖 | 支持更多语法却答错更多 |
| 更好 | 正式口径一致、拒绝正确、缺报显式、可追溯 | 成功率升高是因为放松权限或忽略缺报 |

选同一批问题、相同身份和数据快照。分开测冷启动、缓存复用、并发和源端失败。以现有 DB EXEC 工作流为基线，分别加入正式指标请求、受控并行、任务内复用。每轮只改变一个因素，记录错误与超时，不能只统计成功的快请求。

## 八、交给造物轩的第一轮工单

| 顺序 | 交付 | 通过条件 |
| --- | --- | --- |
| 1 | 合成竖表、宽表、核销表、组织清单 | 四家分院的人工基准可以复算 |
| 2 | 单源双入口与统一结果 | 基础量、粒度、异常集合相同 |
| 3 | 一条获批路径和一条被禁路径 | 同额不同账、未收账单和禁止关联都正确 |
| 4 | 第二数据源及批次对齐 | 一侧超时、不一致时不生成正式比率 |
| 5 | 第三数据源、取消与并发预算 | 核实各连接器真实行为与源端负载 |
| 6 | 可选中间态与批式结果 | 证明总成本改善，撤权与过期后拒绝复用 |

第一轮先结束于第 3 项。后续每项以前一轮的证据作为进入条件。连接真实数据源前，先用脱敏样本验证兼容性，不从协议名称推断实际支持。

## 九、哪些证据会让我们改变主意

若固定报表覆盖几乎全部需求，保留模板，少建抽象。若模型不断重复写相同计算，优先提升正式指标覆盖。若跨源明细不可避免且应用层难以处理，试验联邦引擎。若查询很慢却没有重复计算，先找扫描和传输根因。若大量失败来自业务口径不清，先修定义和澄清流程。

只有当任务持续需要观察结果、改变查询策略、反复试探，且既有业务 Agent 不能稳定完成时，才比较引入专门的取数 Agent。给两种方案相同任务、预算与权限。若多一层模型没有提升正确完成率或显著降低调用方复杂度，就撤销它。

## 十、结课

第一章我们问，Agent 能调用什么。最后一章，我们能够回答更难的一问：当它调用成功，凭什么相信那个数？

因为我们知道谁有权问，问的是哪套定义，事实属于什么时间和粒度，哪一步可能重复或遗漏，系统何时必须停止，以及下一次如何复算。十章形成的成果，是这套可以被检验、也允许被推翻的设计判断。

观澜阁研读至此结束。造物轩从四家分院的样本和第一条会失败的测试开始。

## 课堂检验 · 先独立作答

1. B01 距目标的金额差是多少？

A. 12000　B. 3000　C. 18000　D. 21000

2. B04 是否低于目标？

A. 是　B. 无法判断　C. 等于目标，不低于　D. 数据缺失

3. B03 缺报还能说全区仅一家不达标吗？

A. 不能　B. 可以　C. 看排名　D. 看模型

4. 声称十倍提速要比较什么？

A. SQL 字数　B. 服务数　C. 工具名称　D. 相同条件下正确完成的端到端耗时

5. 什么证据支持新增取数 Agent？

A. 模型更大　B. 对照任务确实获益且预算可接受　C. 需要多一层　D. 有空闲资源

6. 首版优先验收什么？

A. 所有方言　B. 无限并发　C. 双入口对账和受控关系　D. 全量物化

## 费曼研读题

请把完整方案讲给财务负责人和工程负责人分别听。前者要理解为什么只能确认一家，后者要理解哪条测试会阻止错误结果上线。再说明什么证据会让你改选联邦执行或专门的取数 Agent。

## 研读资料与实验说明

- [Wren 架构](https://docs.getwren.ai/oss/reference/architecture)
- [MetricFlow](https://docs.getdbt.com/docs/build/about-metricflow)
- [Trino 动态过滤](https://trino.io/docs/current/admin/dynamic-filtering.html)
- [ADBC](https://arrow.apache.org/adbc/current/)

本章合成数据与实验代码可独立复算。各项目源码是研读快照，实验环境的发行版另列在专题说明中。所有财务口径均为教学假设。
