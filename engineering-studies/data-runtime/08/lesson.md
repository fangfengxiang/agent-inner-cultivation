# 留下什么，何时丢弃？中间态与本地计算

> 同一个用户接连追问十次，哪些工作只值得做一次？哪些工作每次都必须重做？

## 一、把对话还原为计算

运营负责人先查分院盈亏平衡点，又想知道固定成本下降 5%、10%、15% 后缺口怎样变化。如果每次都回源扫描同一期间的交易明细，几次轻量算术会触发多次重查询。

建立一个教学模型。固定成本 F 为 60 万，贡献毛益率 m 为 40%，实际收入为 120 万。在产品结构不变、成本在有效区间内线性变化的假设下，盈亏平衡收入为 F ÷ m。若 m 小于等于零，这个简化模型没有正的有限平衡点，不能机械地继续相除。

| 固定成本变化 | 目标收入 | 相对实际收入的缺口 |
| --- | --- | --- |
| 不变 | 150 万 | 30 万 |
| 下降 5% | 142.5 万 | 22.5 万 |
| 下降 10% | 135 万 | 15 万 |
| 下降 15% | 127.5 万 | 7.5 万 |

![固定成本下降时的盈亏平衡收入 · 万元](diagrams/01-study.svg)

这四个答案可以从同一组基础量产生。只有四个情景，直接用程序里的十进制运算就足够。若有数千家分院、多套业务线和几十组情景，才值得比较本地关系计算。先分清重复工作，再决定用什么工具。

## 二、什么时候值得把数据取到本地

设一次源端查询与返回成本为 R，首次提取和写入成本为 B，每次本地计算成本为 L，清理与复核成本为 C。若前提相同且 N 次都可以复用，比较 N×R 与 B+N×L+C。

令 R=2 秒、B=5 秒、L=0.1 秒、C=0.5 秒。第三次时回源累计 6 秒，本地累计 5.8 秒，刚刚划算。若第二次之后定义版本就变了，B 又要付一次。若 R 本来低于 L，再多次也不能靠复用摊平。数值仅是演算，实际需看源端缓存、传输、并发和失败重建。

![三次计算，哪条路径更省时？](diagrams/02-study.svg)

做决定之前还有一道硬约束。数据不允许离开来源，或经过脱敏后仍会暴露敏感事实，就应在允许的执行环境里计算。更便宜的路径也不能越过它。

## 三、DuckDB：进程内查询为什么适合这种场景

DuckDB 可以嵌入进程，直接处理关系、文件和中间表。内存库让一次任务不需要独立数据库服务。临时表适用于在连接范围内多次使用同一份数据。缓冲管理器和部分算子可以利用临时存储处理超出可用内存的情况。

阅读 standard_buffer_manager.cpp 中的 SetTemporaryDirectory 和 EvictBlocksOrThrow。两处名字已经提示代价。内存受限时，能否释放缓冲、能否写临时文件以及磁盘是否足够，都影响任务完成。内存数据库仍可能产生磁盘文件。不要把 memory_limit 当成整个宿主进程的绝对上限。

### 实验 · 更快地拿到一个已经过时的答案


```python
import duckdb
db = duckdb.connect(":memory:")
db.execute("CREATE TABLE raw AS SELECT i%100 AS branch,100 AS cents FROM range(100000) t(i)")
db.execute("CREATE TEMP TABLE base AS SELECT branch,SUM(cents) AS v FROM raw GROUP BY branch")
def count_over(t):
    return db.execute("SELECT COUNT(*) FROM base WHERE v >= ?",[t]).fetchone()[0]
assert [count_over(t) for t in (90000,100000,110000)]==[100,100,0]
db.execute("INSERT INTO raw VALUES (1,20000)")
assert count_over(110000)==0
db.execute("CREATE OR REPLACE TEMP TABLE base AS SELECT branch,SUM(cents) AS v FROM raw GROUP BY branch")
assert count_over(110000)==1
print("刷新前 0，刷新后 1")
db.close()
```


十万行按一百分院聚合后每家 100,000 分。超过或等于 110,000 分的分院原本为零。源表新到 20,000 分，临时表仍答零，显式重建才答一。

如果用户问的是“沿用刚才关账快照继续试算”，保留原答案反而合理。如果用户问“最新结果”，旧答案就错了。中间态需要明确冻结快照和刷新到最新是两种不同的使用方式。

## 四、DataFusion 与 chDB 各自在优化什么

DataFusion 是可嵌入的查询引擎。关注 DataFrame 的 collect 与 execute_stream。前者把结果收集起来，后者使调用者能逐批消费。下面用 Python 绑定运行一条微型查询。


```python
from datafusion import SessionContext
ctx = SessionContext()
df = ctx.sql("SELECT column1, SUM(column2) AS v FROM (VALUES ('B01', 10000),('B01', 20000)) t GROUP BY column1")
rows = [row for batch in df.execute_stream() for row in batch.to_pyarrow().to_pylist()]
print(rows)
assert rows[0]["v"] == 30000
```


本次输出为 B01、30000。为了打印样本，把这一行收集为 Python 对象。大结果应在循环内做归并、写入或交给下游，持续追加到列表会重新占满内存。流式输出也不保证算子全程低内存，全局排序等操作可能先积累状态。

chDB 把 ClickHouse 的分析能力带入进程内，适合已有 ClickHouse 表达和函数习惯的团队。本次查阅其连接与查询示例，未做本地实跑。它、DuckDB 和 DataFusion 之间的取舍要看宿主语言、SQL 兼容、可扩展计划、文件格式与实际压力，不能用一条微型 SUM 排名。

| 方案 | 值得尝试的条件 | 第一项反证 |
| --- | --- | --- |
| Python 直接计算 | 几个标量或少量情景 | 是否出现大表和重复联接 |
| DuckDB | SQL 为主，已有列式数据或临时分析 | 写入和重建是否比回源贵 |
| DataFusion | 需要定制算子或 Arrow 流程 | 团队能否承担集成成本 |
| chDB | 已有 ClickHouse 分析习惯 | 方言、并发和内存边界是否符合要求 |
| 现有源库 | 单次筛选且下推充分 | 重复扫描是否挤占其他任务 |

## 五、CSV、Parquet、内存表和临时库怎样选

CSV 适合人工交换。前导零的分院编号、精度、空串与 NULL、时间时区都需要显式约定。Parquet 保留类型与列式结构，适合跨阶段读取少数列。内存对象适合单进程小结果。临时库适合需要反复联表、排序和分组的任务。任何落盘格式都不能自动解决权限、过期和清理。

![临时数据必须有退出路径](diagrams/03-study.svg)

一个可复用中间结果的描述至少包含下面这些要素。示例不传递可猜测的文件路径。

```json
{
  "handle": "opaque_example",
  "scope_ref": "server_bound",
  "definition": "close_v3",
  "snapshot": "nov_closed",
  "grain": ["branch_id", "month"],
  "purpose": "scenario_analysis",
  "reuse": "same_request_group",
  "ttl_seconds": 900
}
```

900 秒只是演示。访问时重新授权，核对请求范围、口径、批次和用途。即使尚未过期，权限撤回也要使句柄不可再读。任务取消或进程崩溃后，依靠独立回收任务处理遗留物。连接池复用前清理会话态，隔离并发用户。

## 六、关于循环计算的反思

有解析解时直接计算。参数网格可以批量评估。确实需要迭代时定义初值、误差容限、最大次数、时间预算和失败返回。若某个成本台阶会突然变化，先解释分段模型，再选择算法。迭代不收敛时应保留最后状态和原因，不能将最后一次猜测写成已达标。

造物轩先将同一请求组的中间结果限制在内存与单一授权范围，关闭跨用户复用。待真实请求证明重复读取是瓶颈，再开启受控物化。下一章专门看从数据库到本地这一段传输。

## 课堂检验 · 先独立作答

1. 只有四组标量试算先考虑什么？

A. 分布式集群　B. 再调四次 LLM　C. 直接算术　D. 强制落盘

2. 何时可复用中间态？

A. 同名文件　B. 范围、用途、版本与快照一致且获准　C. 尚未超时即可　D. 用户同名

3. 为什么内存库也要管磁盘？

A. 只能写 CSV　B. 要生成图片　C. 完全不需管理　D. 部分算子可能写临时文件

4. 流式输出能保证全局排序只用一批内存吗？

A. 不能　B. 必然能　C. 只要用 Python　D. 只要返回很少

5. 贡献毛益率为零且固定成本为正时？

A. 平衡点为零　B. 直接相除　C. 报告模型下无有限平衡点　D. 改成 1

6. 哪项可以使尚未过期的结果不可用？

A. 页面滚动　B. 权限撤销　C. 切换图表颜色　D. 标题变化

## 费曼研读题

在固定成本、收入和毛益率已知时，分别设计 4 个情景与 5 万个情景的执行路径。说清是否落盘、如何估算拐点、何时主动失效。

## 研读资料与实验说明

- [DuckDB 内存管理](https://duckdb.org/2024/07/09/memory-management)
- [ClickHouse 对 chDB 的解释](https://clickhouse.com/resources/engineering/what-is-chdb)
- [duckdb/duckdb · standard_buffer_manager.cpp](https://github.com/duckdb/duckdb/blob/fb14e8592695c59f9173c7664748bad2061b216d/src/storage/standard_buffer_manager.cpp#L73)
- [apache/datafusion · mod.rs](https://github.com/apache/datafusion/blob/3f47099ee7622cd6286b5f02af20e02a31ec5882/datafusion/core/src/dataframe/mod.rs#L1779)
- [chdb-io/chdb · README.md](https://github.com/chdb-io/chdb/blob/e1d70206059b6d0ced4c36f3b9203211aab27edd/README.md#L230)

本章合成数据与实验代码可独立复算。各项目源码是研读快照，实验环境的发行版另列在专题说明中。所有财务口径均为教学假设。
