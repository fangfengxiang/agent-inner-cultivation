# 明义之器：Wren AI 如何让机器理解数据的意义

> 名有所指，数有所据，行有所界。

第一章讨论如何让 Agent 发现和使用工具。第二章把业务定义交给编译器，让它在分组改变时重新计算实收率。今天再加一个条件。假设业务模型、执行引擎、SQL 校验都已经具备，为什么财务仍会退回一份数字完全对得上的月报？

## 一、一条完全正确的 SQL，为什么会给出错误的答案？

财务负责人问“帮我查一下北京区域 B01 分院，2026 年 11 月的实收率”。先把两张账摆在桌面，金额为元。

| 账单 | 收入确认日 | 营业收入 |
| --- | --- | --- |
| A | 10 月 30 日 | 5,000 |
| B | 11 月 3 日 | 10,000 |
| C | 11 月 19 日 | 20,000 |

| 核销账单 | 收款日期 | 实收金额 |
| --- | --- | --- |
| A | 11 月 1 日 | 5,000 |
| B | 11 月 5 日 | 8,000 |
| C | 11 月 25 日 | 10,000 |
| C | 12 月 2 日 | 4,000 |

Agent A 按收款发生日筛选，把十月账单 A 的回款也纳入十一月，得到 23,000 ÷ 30,000 = 76.67%。这是当月现金流入相对于当月收入的比例。

Agent B 先圈定十一月确认的 B、C 两张账，再把观察时间停在十一月末。只计入 8,000 和 10,000，得到 60%。这解释了当期收入在月末的回收情况。

Agent C 保持账单集合不变，把观察时间推到十二月二日结束。再加 4,000，得到 73.33%。这解释了同一批收入截至指定日期的回收进度。

![三种口径共用同一收入分母](diagrams/01-study.svg)

分母相同，分子受两只钟控制。第一只钟决定谁进入集合，第二只钟决定观察到什么时候。三条 SQL 都能执行，三种算法也都有业务含义。正式月报只能选用制度认可的一种。

| 检查 | 需要的证据 | 仍可能漏掉 |
| --- | --- | --- |
| 语法正确 | 目标库能解析并接受 | 选错字段 |
| 数据正确 | 主键、过滤、聚合、样本对账 | 日期归属选错 |
| 语义正确 | 指标定义、版本、期间和截止点得到确认 | 源头缺报或迟到 |

### 复算 · 改一只钟，固定另一只

原课堂用 SQLite 复算，归档新增以下 DuckDB 复现实验。日期采用八位整数，只演示边界。生产时间戳应明确业务时区。这里先从账单单独求分母，避免一张账有两笔核销时重复计算收入。


```python
import duckdb
db = duckdb.connect(":memory:")
db.execute("""
CREATE TABLE bill(id, branch, day_id, amount) AS
SELECT * FROM (VALUES
 ('A','B01',20261030,5000),('B','B01',20261103,10000),
 ('C','B01',20261119,20000));
CREATE TABLE paid(id, pay_day, cash) AS
SELECT * FROM (VALUES ('A',20261101,5000),('B',20261105,8000),
 ('C',20261125,10000),('C',20261202,4000));
""")
def scalar(q, args=()):
    return db.execute(q, args).fetchone()[0]
den = scalar("SELECT SUM(amount) FROM bill WHERE day_id BETWEEN 20261101 AND 20261130")
flow = scalar("SELECT SUM(cash) FROM paid WHERE pay_day BETWEEN 20261101 AND 20261130")
def cohort(t):
    return scalar("""SELECT SUM(cash) FROM paid JOIN bill USING(id)
                     WHERE day_id BETWEEN 20261101 AND 20261130 AND pay_day < ?""", [t])
assert (den, flow, cohort(20261201), cohort(20261203)) == (30000,23000,18000,22000)
print([f"{n/den:.2%}" for n in [flow,cohort(20261201),cohort(20261203)]])
```


试把十二月回款改到十二月三日。前两项不动，第三项应该回落到 60%。如果三项一起变化，至少有一个筛选条件放错位置。

## 二、认识 Wren AI

选读 Canner/WrenAI 的 3aa34050 提交，重点关注可组合的查询能力。架构里的调用者可以是外部 Agent、普通 Python 程序或命令行用户。语义模型和确定性执行因而可以独立测试。下面将官方组件按职责重新组织，图是课堂重绘。

![运行时与调用者的边界](diagrams/02-study.svg)

| 组件 | 承担的工作 | 本例中的问题 |
| --- | --- | --- |
| Skills | 指导发现、查询、校验和复核 | 遇到两个口径时怎么做 |
| Memory | 检索上下文与已确认案例 | 去年月报选过哪个定义 |
| CLI、SDK、MCP | 为不同调用者提供入口 | 谁在发出请求 |
| MDL | 描述模型、字段、关系及业务定义 | 账单和核销是什么关系 |
| Python 规划层 | 解析 SQL、处理模型引用和方言 | 逻辑查询会展开成什么 |
| Wren Core | 使用 Rust 与 DataFusion 处理语义规划 | 模型表达式如何进入计划 |
| Connector | 访问数据源并返回结果 | 目标库能否执行 |

拿掉 Agent，预定义的月报依然可以由程序执行。拿掉模型中关于收入归属的规则，最聪明的调用者仍可能给出三种答案。设计独立 Data Runtime 的第一条理由，由此成立。

## 三、MDL 如何表示业务世界

数据库给出 org_id、metric_code、metric_value、period、version，并没有说组织是集团还是分院、金额还是人数、版本是修订还是情景、期间是收款还是收入归属。MDL 即 Modeling Definition Language，让团队把部分业务知识表达成机器可以处理的模型。

![从业务世界到可计算的事实](diagrams/03-study.svg)

从现实中的诊疗、开单、收款出发，先明确分院、账单与核销的身份和关系，再映射到字段、主键及生效期间。这里假设已经构建 BranchFinance，每行代表一个分院在一个营业日确认的收入及其截至统一截止点的实收。若上游只把同日收款与同日收入并排放置，下面的比例会回答 A 的问题。

```yaml
name: branch_operation
base_object: BranchFinance
measures:
  - name: total_income
    expression: SUM(income)
    type: DOUBLE
  - name: total_received
    expression: SUM(received)
    type: DOUBLE
  - name: receipt_rate
    expression: SUM(received) / NULLIF(SUM(income), 0)
    type: DOUBLE
dimensions:
  - name: branch_id
    expression: branch_id
    type: VARCHAR
time_dimensions:
  - name: business_date
    expression: business_date
    type: DATE
```

这段按官方 Cube 示例设计，未部署验证。DOUBLE 便于教学，正式财务口径要测试定点精度和舍入。语义模型能固化已经达成共识的规则。制度未定时，应返回候选解释供确认。

## 四、最值得学习的工具契约

| 用户当前需要 | Wren MCP 工具 |
| --- | --- |
| 知道有哪些模型 | list_models、describe_model |
| 知道有哪些指标及维度 | list_cubes、describe_cube |
| 调试模型和环境 | get_mdl、get_data_source、list_functions |
| 提交结构化指标请求 | query_cube |
| 观察规划、校验目标库 | dry_plan、dry_run |
| 执行 SQL | run_sql |

先让调用者看可用对象，再按需给出成员与限制。把两千个指标一次性塞进上下文，既增加阅读成本，也让同名口径更容易混淆。

![同一业务模型，两种表达](diagrams/04-study.svg)

### 原生语义取数

```bash
wren cube query --cube branch_operation \
  --measures total_income,total_received,receipt_rate \
  --dimensions branch_id --time-dimension "business_date:month"
```

这条命令展示按月分组，尚未限定十一月。按月分组与只取指定月份是两件事。用它回答 B01 之前还要应用分院、月份和获准的数据范围。

### 结构化 SQL

临时需求是“连续三个月收入下降、实收率上升的分院”。先约定连续下降三次需要四个月。对已有月度语义视图可以从下列窗口开始。

```sql
SELECT branch_id, month_id, income, rate,
       LAG(income) OVER (PARTITION BY branch_id ORDER BY month_id) AS prev_income,
       LAG(rate) OVER (PARTITION BY branch_id ORDER BY month_id) AS prev_rate
FROM BranchMonth
```

这是第一步。LAG 取上一行，缺了八月时九月可能与七月相邻。要补齐月历或核实年月序号连续，再对连续三次变化计数。缺报时暂停判断。面向模型的 SQL 与直连物理对象的 SQL 应标出各自边界。语义入口失败不能成为开放物理权限的理由。

## 五、一条查询如何进入数据库

读 engine.py 从 query 进入 dry_plan，再看 _plan。先识别输入引用的表和视图，按目标方言解读名称，在条件允许时提取相关定义，建立语义会话，通过 CTE 重写得到目标方言 SQL，校验输出，最后交连接器。下列是控制路径的教学转写。

```python
def query(sql, limit, properties):
    planned_sql = dry_plan(sql, properties)
    return get_connector().query(planned_sql, limit)
```

![语义重写前后各有一道检查](diagrams/05-study.svg)

### 为什么按需提取模型

财务查询可能只引用收入和核销，企业模型却还覆盖医疗、供应链和人力。规划器可以先提取相关依赖。这和 Agent 只读取相关背景、Skill 按需交付、数据库做列裁剪有相同的动机。源码也包含提取失败的处理条件，不能假定每次都成功裁剪，更不能凭此宣称性能提升。

### 为什么规划、验证与执行分开

dry_plan 观察展开结果，可以用于离线转换。dry_run 调用连接器校验，不返回业务结果行，仍然需要目标库。run_sql 才获取实际结果。只做规划的环境可用 --no-connect 限制可用工具。

若每次都让模型依次选三次工具、读三次返回，稳定月报也要增加模型往返。对已验证指标，运行时可以在一次外部调用内部执行必要检查。探索查询可先看计划，高代价请求则先检查预算。内部边界清晰与外部调用简短可以同时实现。

### 为什么输入和输出都要检查

简单的 SELECT 引用视图后可能展开为复杂 SQL。源码在计划前调用 validate_sql_policy，重写后调用 validate_planned_sql。前者限制输入行为，后者检查实际将执行的语句。二者都不能充当完整的数据权限证明。

尤其容易误读的是“只读”。固定提交的 MCP 指南指出，默认配置下仍可能引用未建模的物理表，--strict 才进一步限定到模型或视图。SDK 的 read_only 参数与 MCP 配置也要分别核实。应用仍应使用受限数据库身份，并对可见行、列、用途和联表范围独立授权。

## 六、业务词典、Skill、语义层与记忆怎样分工

“北京最近哪些分院经营得不好？”这句话没有唯一的指标。业务词典帮助理解京区，分析 Skill 可能要求先看利润率、收入达成率、固定成本覆盖率及连续亏损月份。过去财务确认的案例有参考价值。最终公式仍要从当前生效的语义定义读取。

![案例能提示方向，定义决定口径](diagrams/06-study.svg)

| 载体 | 适合存放 | 失效时怎样处理 |
| --- | --- | --- |
| 业务词典 | 名称、别名与业务解释 | 重新解析歧义实体 |
| 语义层 | 计算、关系、允许的维度 | 按版本重新编译 |
| Skill | 诊断步骤、取数顺序和核验方法 | 更新工作流与测试 |
| Memory | 已确认的经验与查询示例 | 比对版本，过时则降为参考 |

例如上月口径 v2 按收款日，本月 v3 按收入归属。检索到 v2 示例时先校验当前指标版本、模型版本、适用范围、验证状态和验证时间。不要直接重放旧 SQL。对于稳定小词典，先用已发布的静态条目即可，不必因为 Wren 有检索能力就立刻建设向量库。

## 七、横向会审

| 研读对象 | 应带走什么 | 还要自己解决什么 |
| --- | --- | --- |
| dbt MCP | 发现和调用数据能力的契约 | 业务工具怎样裁剪 |
| Cube Core | 多入口共享模型、规划与预聚合 | 谁维护模型和刷新水位 |
| Wren AI | 语义规划、可检查的执行流程与经验复用 | 如何控制企业范围与失败恢复 |

Wren 的长处在于把独立调用、可观察的计划、灵活表达、知识检索和可组合工具放到一起。局限也具体。Doris、阿里云 AnalyticDB for MySQL（ADB）、MySQL 的驱动和方言要逐项验证。多库路由、竖表指标更新、宽表单位、跨源快照、联表用途、并发预算与本地中间态生命周期均需专项验收。仅看一条查询演示不能证明这些问题已经解决。

## 八、综合架构与心法

![七项能力可以共存于一个进程](diagrams/07-study.svg)

我们暂把能力分为发现、语义、规划、策略、执行、计算和结果七项。它们可以放在同一进程。语义和 SQL 从两个入口进入，策略在规划、数据移动和结果复用处都要生效。跨源、临时计算与自动推理由实验证据决定何时启用。

让模型处理简称、意图、复杂分析和澄清。让经过审核的规则决定收入归属、权限和计算。让调度器处理确定的依赖，让质量检查核对完整性。业务知识尚不稳定时，人和模型共同探索；稳定后，把结论写进词典、模型、契约和自动化测试，减少重复推理。

下一章继续追问：一个看似简单的指标请求，怎样一步步变成可执行的 SQL？

## 课堂检验 · 先独立作答

1. Wren AI 中 MDL 最重要的工程价值是什么？

A. 替代数据库存储数据　B. 将业务对象及关系表达成可参与查询规划的定义　C. 替代所有自然语言理解　D. 保证所有数据库查询自动加速

2. SQL 成功执行且数学结果无误，为何仍可能答错？

A. 数据库一定有缺陷　B. 模型参数量不足　C. 业务口径可能与用户意图不同　D. 没有使用向量数据库

3. dry_plan 与 dry_run 的关键区别是什么？

A. 前者观察规划转换，后者在目标库校验　B. 前者写入，后者读取　C. 没有区别　D. 都必须返回完整数据

4. 已确认的历史 SQL 怎样复用？

A. 永久照用　B. 优先于当前定义　C. 问题相似就执行　D. 参考并复核版本与权限

5. 三个内部组件是否要求 Agent 每次分别调用？

A. 必须　B. 按风险与复杂度在运行时组合　C. 全部交给 LLM　D. 取消校验

6. 现阶段更合理的取数设计是什么？

A. 多个 Data Agent　B. 任意 SQL　C. 独立双入口共享治理和执行　D. 完全禁止 SQL

## 费曼研读题

你负责一个有动态词典、财务竖表、经营宽表、Doris、ADB、MySQL、部分受限联表和既有业务 Agent 的企业。请划分 Agent、Skill、语义层和独立运行时的职责。如果要求取数速度提高十倍，你会先优化模型、工具契约、查询规划、数据库执行、并行调度还是中间态复用？怎样验证？

## 研读资料与实验说明

- [Wren AI 架构](https://docs.getwren.ai/oss/reference/architecture)
- [MDL](https://docs.getwren.ai/oss/reference/mdl)
- [MCP 与严格模式](https://github.com/Canner/WrenAI/blob/3aa34050e3429cd041b61d37d896c0e49cdf79f4/docs/core/guides/mcp.md)
- [WrenEngine](https://github.com/Canner/WrenAI/blob/3aa34050e3429cd041b61d37d896c0e49cdf79f4/core/wren/src/wren/engine.py#L121-L293)
- [Rust 语义引擎](https://github.com/Canner/WrenAI/tree/3aa34050e3429cd041b61d37d896c0e49cdf79f4/core/wren-core/core)

本章合成数据与实验代码可独立复算。各项目源码是研读快照，实验环境的发行版另列在专题说明中。所有财务口径均为教学假设。
