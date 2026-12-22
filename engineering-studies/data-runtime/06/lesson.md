# 数在何处，计算就在哪里吗？多源取数与联邦执行

> 一条查询跨过三个库，决定成本的往往是数据移动的方向。决定能否出数的，则可能是三张表各自的时间。

## 一、把 B01 的月报拆到三个系统里

本章假设 MySQL 保存组织历史和权限，Apache Doris 保存按版本发布的收入竖表，阿里云 AnalyticDB for MySQL（ADB）保存归属到原收入月份的核销汇总。三者均为教学分工，实际环境以数据字典为准。

现在需要北京区域各分院十一月实收率。先问一个比引擎选型更重要的问题。财务和运营各有一份北京区域名单，十月调出的分院计入谁的历史？为了复算，约定采用十一月关账日生效的财务组织树，并另取当前登录者有权查看的范围。历史归属与当前访问权取交集。

![先获得可见集合，再并行取两侧](diagrams/01-study.svg)

两个来源相互独立，却都依赖授权。如果把三个任务同时丢进线程池，前两份数据可能在授权确认前就被取回。正确的并行单位是依赖已满足且允许执行的任务。

## 二、先从最小方案估算移动量

假设有一千万行，每行投影后 80 字节。按分院聚合后仅 100 行，每行 64 字节。传明细约 800 MB，传汇总约 6.4 KB。这个算式刻意忽略协议、压缩和引擎开销，只用于建立数量级直觉，不是压测结论。

如果需要查某一笔收款，提前丢掉账单键就无法回答。以数据量最小作为唯一目标同样会出错。应先确定后续动作不可缺的粒度，再尽早减少无关行列。

| 路线 | 哪些数据移动 | 合适的前提 | 风险 |
| --- | --- | --- | --- |
| 应用层分别取数 | 只搬授权后的汇总 | 共同键稳定，结果小 | 应用承担对齐和部分失败 |
| Doris 外部目录 | 按实际计划读取外部来源 | 已有 Doris 运维体系 | 推送能力、外库负载 |
| Trino 联邦查询 | 连接器读入，必要时分布式交换 | 经常跨源，大规模组合 | 资源池、网络与治理复杂度 |
| 关账时预先汇集 | 批量搬运可复核快照 | 高频固定月报 | 延迟与修订回填 |

## 三、读 Trino：把能做的推给来源

查询 SELECT branch_id, SUM(amount) ... WHERE month_id = ? GROUP BY branch_id 可能有三种不同的执行情况。源库只接收列投影；源库还能筛选月份；源库连聚合也一起完成。能否下推由连接器、表达式和目标库共同决定。

在 PushPredicateIntoTableScan.java 中搜索 getRemainingFilter。规则需要知道还有哪些约束没有被落实。举例说，来源能理解月份，不能保证某个字符串比较和本地语义完全一致。此时可以先筛月份，保留其余谓词在上层计算。若把所有条件都当作已经执行，结果会混入不应出现的行。

![下推以后，谁来完成剩余条件](diagrams/02-study.svg)

动态过滤是另一件事。先从一侧获得少量满足条件的键，运行时再尽量缩小另一侧扫描。它取决于连接器和执行计划。对我们的系统，先拿到 12 个授权分院再限制事实源，是功能正确性的要求；引擎能否利用键减少扫描则是性能问题。不能把动态过滤当成访问控制。

## 四、读 Doris：如何证明远端到底做了什么

Doris 的 JDBC Catalog 可把外部关系映射为目录对象。研究官方 3.x 文档的谓词下推示例时，要盯住 EXPLAIN 中对应执行节点和实际发送的 QUERY，同时查看来源侧扫描与慢查询记录。

```sql
EXPLAIN
SELECT branch_id, SUM(amount)
FROM finance_catalog.reporting.branch_daily
WHERE period_id = 202611
GROUP BY branch_id;
```

这条 SQL 使用示意目录。验证三件事。实际远端查询是否包含期间过滤？是否只读需要的列？SUM 是否仍由本侧完成？一次只改一个条件，例如换成月份函数，再观察下推是否变化。不要只看 SQL 最终能否返回。

ADB 具有 MySQL 兼容能力，不能由此推断它与所有 MySQL 连接器、函数或取消语义完全一致。驱动握手、定点精度、日期边界、预编译参数、超时取消都列为独立验证项。本课未连接实际集群。

## 五、读 Calcite：为何同一问题可以有多份计划

Calcite 把查询表示成关系表达式树，规则尝试在保持语义的前提下变换表达式。FilterJoinRule 的 perform 与 classifyFilters 让我们看到条件分类和移动需要考虑所在一侧与联表类型。规则提供候选，代价与可用信息影响取舍。

例如，左连接后在 WHERE 里要求右表状态为有效，会删除没有匹配记录的分院。把同一条件移入 ON 并移除外层条件，却可能保留这些分院。优化前必须先证明含义一致。三套项目各有自己的实现，本章借 Calcite 理解优化思想，未假定 Trino 和 Doris 使用相同的规划器。

## 六、实验：两份计划都通过，为什么仍然错？

本地 DuckDB 模拟关系变换，不模拟网络和分布式执行。十万笔每笔 100 分，均匀分到一百个分院。范围表只列 7 号分院。先预测结果，再运行。


```python
import duckdb
db = duckdb.connect()
db.execute("""
CREATE TABLE sales AS SELECT i AS id,i%100 AS branch,100 AS cents FROM range(100000) r(i);
CREATE TABLE scope AS SELECT 7 AS branch;
""")
a = "SELECT SUM(cents) FROM sales JOIN scope USING(branch)"
b = """WITH s AS (SELECT branch,SUM(cents) v FROM sales GROUP BY branch)
SELECT SUM(v) FROM s JOIN scope USING(branch)"""
def value(sql):
    return db.execute(sql).fetchone()[0]
assert value(a)==value(b)==100000
print(value("SELECT COUNT(*) FROM sales"),value("SELECT COUNT(DISTINCT branch) FROM sales"))
db.execute("INSERT INTO scope VALUES (7)")
assert value(a)==value(b)==200000
assert value("SELECT SUM(cents) FROM sales WHERE branch IN (SELECT branch FROM scope)")==100000
```


第一次两种计划都得到 100,000 分。把范围表中的 7 再插入一次，两者都得到 200,000 分。两份查询相互对照会一起通过。用业务不变量去验，每个合法交易只能被授权一次，立即发现错误。

本例需求是集合成员判断，IN 或 EXISTS 合适。如果业务需要按多条真实分摊记录计权，简单去重又会丢失含义。要先厘清关系表达的是存在、归属还是分摊。

## 七、跨源一致性比并发更难

![两边都成功，月报仍不可发布](diagrams/03-study.svg)

收入读取到批次 N，实收仍在 N-1，即使两条 SQL 都成功，也不能将它们拼成已关账月报。共同时间戳通常也不足以证明一致性。需要约定同一业务批次，或有证据证明两份快照属于同一发布集合。

若实收超时，仅在原时间预算内重试，且确认原收入快照仍可读取。无法固定版本时重新获取两侧或返回不完整。缺失一侧可以独立呈现另一侧有证据的事实，不得生成正式比率和排名。

## 八、工程决策

先做受限的分源聚合，按授权集合与关账批次对齐。记录每项排队、扫描、源端耗时、传输字节、合并耗时、取消是否生效。如果需要不断搬运高基数中间表，应用端内存变得不可控，拿同一批请求试验 Doris 外部目录或 Trino。若主要是重复月报，先比较预先汇集的成本。

下一章把放大问题单独拿出来。允许关联、能算对和有权看到结果是三个独立条件。

## 课堂检验 · 先独立作答

1. 两个事实任务何时能并发？

A. 任意时刻　B. 结果返回后　C. 授权与依赖就绪后　D. 模型说可以时

2. 如何验证谓词下推？

A. 看源端查询与计划　B. 只看 SQL 长度　C. 只看结果　D. 看表名

3. 动态过滤能替代授权吗？

A. 可以　B. 不能　C. 只在小表可以　D. 只在离线可以

4. 成员名单有重复，优先使用什么表达？

A. 明细相乘　B. 平均金额　C. 窗口排名　D. 存在性判断

5. 来源批次不同时怎么办？

A. 取最大值　B. 对齐快照或报缺口　C. 并行重试一切　D. 求平均

6. 何时优先研究联邦引擎？

A. 仅一张表　B. 一条固定 SQL　C. 频繁大规模跨源组合　D. 只有接口命名问题

## 费曼研读题

给出按分院月报与逐笔核销两份计划。指出哪一项必须串行，哪两项可以并行，哪些键不可丢，以及如果实收晚一个批次怎样返回。

## 研读资料与实验说明

- [Trino 动态过滤](https://trino.io/docs/current/admin/dynamic-filtering.html)
- [Doris JDBC Catalog](https://doris.apache.org/docs/3.x/lakehouse/catalogs/jdbc-catalog-overview/)
- [Calcite 关系代数](https://calcite.apache.org/docs/algebra.html)
- [阿里云 ADB](https://help.aliyun.com/en/analyticdb/analyticdb-for-mysql/)
- [trinodb/trino · PushPredicateIntoTableScan.java](https://github.com/trinodb/trino/blob/8eda163291665358a564346825c75b6504070e0f/core/trino-main/src/main/java/io/trino/sql/planner/iterative/rule/PushPredicateIntoTableScan.java#L273)
- [apache/calcite · FilterJoinRule.java](https://github.com/apache/calcite/blob/783cbdce3e2370a758323cf97cc5133d107b0edd/core/src/main/java/org/apache/calcite/rel/rules/FilterJoinRule.java#L74)

本章合成数据与实验代码可独立复算。各项目源码是研读快照，实验环境的发行版另列在专题说明中。所有财务口径均为教学假设。
