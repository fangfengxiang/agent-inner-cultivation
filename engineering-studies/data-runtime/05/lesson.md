# 一意多形：Ibis、Malloy 与 SQLGlot 如何表达查询

> “统一查询”究竟要统一什么？把同一笔收入交给三种工程，观察各自保留了哪些信息。

## 一、先做选择题

你有三项任务。第一，经营团队统一回答“收入归哪个分院”。第二，Python 工程师要在连接数据库前组合出筛选、分组和聚合。第三，迁移一批已有 MySQL 查询，目标是 DuckDB。三项工作最后都可能得到 SQL，可是输入、正确性的证据和需要承担的责任完全不同。

![从业务含义到目标方言](diagrams/01-study.svg)

这张分层图是我们的分析视角。三个项目各自可以独立使用。不要为了展示架构完整，让每个请求依次经过三套工具。

## 二、Ibis：让计算在执行前就能被组合

把一张表看作有类型的关系。筛选、分组、聚合后还是可继续计算的关系。Ibis 的表达式让我们先描述计算，再交后端编译或执行。先试一段没有数据库连接的代码。


```python
import ibis
t = ibis.table(dict(branch="string", amount="int64"),name="bill")
summary = t.group_by(t.branch).aggregate(total=t.amount.sum())
print(ibis.to_sql(summary,dialect="duckdb"))
```


实际编译输出的主要部分如下。

```sql
SELECT "t0"."branch", SUM("t0"."amount") AS "total"
FROM "bill" AS "t0"
GROUP BY 1
```

GROUP BY 1 引用第一个选择项。只要输入关系的类型已知，就可以先验证程序如何组合表达式。源码中 Expr 的 execute、compile、to_pyarrow_batches 分别提供执行、编译和批式输出的入口。编译通过只说明目标表达能生成，不证明账单对象存在、用户有权限或目标服务器执行代价合适。

试在上一步继续筛选 total 大于 20,000。这个过滤作用于聚合后的关系，和原始 amount 大于 20,000 完全不同。B01 两条各 15,000 的收入合计应当入选，放错位置却一条也没有。

### 代价

可组合表达式减少手写字符串，但不同后端支持的函数、日期操作和精度规则不同。若已有的 SQL 全部复杂且依赖某一方言，先改写成表达式再编译回去，可能只增加迁移成本。

## 三、Malloy：把度量留在它所属的业务对象上

在 SQL 中，一个字段常常在 JOIN 完成后才被交给 SUM。Malloy 允许在来源中声明维度、度量和关系，按查询涉及的成员选择需要的关联。下面是阅读其建模思想的教学片段，连接名与表名是假设，未在 Malloy 运行。

```text
source: bills is duckdb.table('bill') extend {
  primary_key: id
  measure: income is amount.sum()
}
run: bills -> {
  group_by: branch
  aggregate: income
}
```

假设下一次查询再增加收款次数。一个账单可能有多笔核销。收入属于账单，收款次数属于核销。将两者展成平面后再求和，很容易把账单收入重复计算。把度量放回所属对象，编译器就有机会根据主键和关系处理重复。前提仍是主键可信，关系方向准确。

![两种度量依附于不同事实](diagrams/02-study.svg)

如果只看分院收入，核销关系根本不需要进入查询。按需引入关系还可以减少不必要的联表。只要用户要求同时分析两个事实，就必须重新检查粒度。模型不会代替企业决定“按签约分院还是接诊分院”。

## 四、SQLGlot：让已有 SQL 成为可检查的结构

SQL 文本里有别名、嵌套、引号和函数。直接替换字符时无法可靠地区分列名、字符串常量和同名临时关系。SQLGlot 将输入按指定方言解析为抽象语法树，再按目标方言输出。沿源码的 parse、parse_one、transpile 阅读即可看出三种入口的差异。

### 实验 · 跨方言重写与执行


```python
import sqlglot, duckdb
from sqlglot import exp
q = "SELECT `branch`, SUM(`amount`) AS total FROM `bill` GROUP BY `branch`"
tree = sqlglot.parse_one(q, read="mysql")
print([t.name for t in tree.find_all(exp.Table)])
sql = tree.sql(dialect="duckdb", unsupported_level=sqlglot.ErrorLevel.RAISE)
print(sql)
db = duckdb.connect()
db.execute("CREATE TABLE bill AS SELECT 'B01' AS branch, 15000 AS amount FROM range(2)")
assert db.execute(sql).fetchall()==[('B01',30000)]
```


本次提取到的对象为 bill，MySQL 反引号被生成为 DuckDB 的双引号，执行两笔 15,000 得到 30,000。为了让无法表达的语法尽早暴露，示例要求抛出不支持的转换错误。

### 一条故意为难它的反例

```sql
WITH bill AS (
  SELECT branch,amount FROM approved_bill
)
SELECT branch,SUM(amount) FROM bill GROUP BY branch
```

此时名字 bill 指向临时表达式。遍历所有 Table 节点得到的名字不能直接当作物理血缘。需要作用域解析、目录绑定以及视图展开后的复核。若策略只检查最外层名字，它甚至不知道真正读了哪张表。

![查询能翻译，仍需检查三件事](diagrams/03-study.svg)

另一个常见误判是将“方言支持”当作“结果等价”。同一个除法可能在不同后端产生不同类型。单独做一张边界表，覆盖负数、空值、分母零、月末微秒、大小写以及高精度金额。每次新增适配器，都拿它逐行比较值与类型。

## 五、三种设计怎么取舍

| 方案 | 适合的输入 | 主要收益 | 不能独立保证 |
| --- | --- | --- | --- |
| Ibis | 有类型的关系表达式 | Python 组合和后端编译 | 财务口径 |
| Malloy | 带来源与关系的业务查询 | 度量归属与按需关联 | 错误主键的真实性 |
| SQLGlot | 已有 SQL 文本 | 解析、检查、方言生成 | 授权、代价、跨库等价 |

它们也不是互斥的选型。Ibis 的多个 SQL 后端本身就利用 SQLGlot。把二者当作同一层替代品打分，会让工程决策失真。

## 六、怎样设计自己的双入口

```json
{
  "kind": "metric",
  "metric_id": "receipt_rate",
  "definition": "close_v3",
  "group_by": ["branch_id"],
  "period": "2026-11"
}
```

```json
{
  "kind": "sql",
  "space": "modeled",
  "dialect": "mysql",
  "statement": "SELECT branch_id, income FROM BranchMonth WHERE month_id = ?",
  "params": ["2026-11"]
}
```

这是两份提案。第一份需要指标编译。第二份先绑定模型和参数，再检查语法、对象与执行权限。二者共同留下授权范围、版本、目标源、时间窗、预期粒度和结果形状。身份由服务端绑定。不能以请求里写了 modeled 作为权限凭证。

把两个入口统一到一份能够受控执行的计划即可。不要反过来要求任意探索 SQL 都能还原成指标。没有行业定义的计算应标为临时分析，避免混入正式月报。

## 七、反思与交接

首版保留现有参数化模板，新增少量指标描述和受限 SQL。只有查询组合显著增加、模板重复难以维护时，再引入更完整的关系表达层。验收时把三种表达喂给同一个固定样本，同时比较数值、字段类型和授权结果。下一章把三张表分置三个库，看看查询能够统一表达后，还剩哪些执行问题。

## 课堂检验 · 先独立作答

1. Python 中先组合关系表达式适合哪个项目？

A. Ibis　B. ADBC　C. Trino　D. Arrow

2. 已有 MySQL 查询需要语法树检查，优先研究什么？

A. CSV　B. 消息队列　C. SQLGlot　D. 缓存

3. Malloy 为什么重视度量归属？

A. 提高网络速度　B. 避免多侧展开改变含义　C. 强制所有表联接　D. 不用主键

4. 查出所有表节点可以直接作为授权结果吗？

A. 总是　B. 只有 MySQL 可以　C. 只要只读　D. 需绑定作用域与实际对象

5. 跨库等价如何验证？

A. 比较 SQL 字数　B. 核对边界数据与类型　C. 只看编译成功　D. 只看响应行数

6. 两个入口应共享什么？

A. 只共享别名　B. 同一个 SQL 字符串　C. 执行策略与结果证据　D. 相同的输入字段

## 费曼研读题

向团队解释一次 SUM 为什么既涉及业务对象、关系代数，又涉及目标方言。如果只能先引入一个库，你会根据哪一类存量请求决定？

## 研读资料与实验说明

- [Ibis 内部设计](https://ibis-project.org/concepts/internals)
- [Malloy 给 SQL 使用者的指南](https://docs.malloydata.dev/documentation/user_guides/sql_experts1.html)
- [ibis-project/ibis · core.py](https://github.com/ibis-project/ibis/blob/bc5826bcdb5ebe919e57cc7ef3b688e7795efed6/ibis/expr/types/core.py#L369)
- [malloydata/malloy · README.md](https://github.com/malloydata/malloy/blob/ea401b835abc6469bb84d66ca6c22d6ccc069106/README.md#L5)
- [tobymao/sqlglot · __init__.py](https://github.com/tobymao/sqlglot/blob/e43ff350b195336b1890ed1785d97d165f8889cd/sqlglot/__init__.py#L93)

本章合成数据与实验代码可独立复算。各项目源码是研读快照，实验环境的发行版另列在专题说明中。所有财务口径均为教学假设。
