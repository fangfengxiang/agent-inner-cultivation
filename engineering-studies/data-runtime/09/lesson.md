# 一张表如何抵达调用者？Arrow、ADBC 与混合执行

> 数据库显示查询只用了 300 毫秒，用户却等了 8 秒。先给这 8 秒找一张完整的时间表。

## 一、最后一公里发生了什么

一个业务 Agent 请求十万行经营数据，最终只想知道三家分院的异常情况。查询结束后，驱动可能逐行构造对象，应用生成 JSON，工作进程重新解析，最后才排序、筛选或交给模型。把十万行送入模型还会引入极大的上下文负担。

![从用户点击到完整答案](diagrams/01-study.svg)

首先确认能否在源端直接求出三家。能推到源端的筛选、排序和聚合通常比更换传输编码更值得优先试验。若复杂分析确实需要明细，再考虑高效传输。若结果是一个数，带口径与单位的 JSON 已足够好用。

## 二、Arrow 解决什么

想象三笔实收。编号 B、C、D，对应 8000、10000、缺失。面向对象的消费方式容易逐行创建对象。Arrow 用模式描述字段和类型，并按列组织数据。一个 RecordBatch 中各列行数一致，批与批应遵守约定的模式。

| 位置 | B | C | D |
| --- | --- | --- | --- |
| 实收列是否有效 | 1 | 1 | 0 |
| 实收值 | 8000 | 10000 | 不读取 |
| 是否可当业务零 | 否 | 否 | 需先核对原因 |

空值槽内的底层字节不应拿来推断金额。有效性位图告诉消费者这个位置是否可以读取。字符串列还可能有偏移和内容缓冲区。账单号 001 若落成整数 1，类型信息已经丢失，换上再快的传输协议也无法把原来含义找回来。

![不同接口解决不同层次的问题](diagrams/02-study.svg)

在 Arrow 的 Schema.fbs 里看 Field 和 Schema，可以理解为什么字段名还不够。跨系统要保留精度、可空性、时间单位和时区。金额建议采用已约定的定点精度或明确单位的整数，汇总时还要检查溢出。

## 三、ADBC、Arrow IPC 与 Flight SQL 怎样区分

| 名称 | 回答的问题 | 不能自动决定 |
| --- | --- | --- |
| Arrow | 一列和一批数据在内存中怎样表示 | 指标的业务含义 |
| Arrow IPC | 如何让另一端重建模式与批次 | 服务端授权 |
| ADBC | 应用怎样通过驱动取得列式结果 | 每种数据库都原生支持 |
| Flight SQL | 通过基于 Flight 的服务访问 SQL 的协议 | 是否应把数据移到远端 |

阅读 ADBC 的 C 接口 AdbcStatementExecuteQuery，关注结果通过 ArrowArrayStream 暴露的方式。它允许驱动提供批式结果。底层如果来自行式接口，仍可能需要转换。所有权、缓冲区生命周期、进程间传输和转换成 Python 对象都可能引入复制。不能因为选了 Arrow 就承诺端到端零拷贝。

实验使用 DuckDB Python 的 Arrow 输出，未使用 ADBC 驱动。也未验证 Doris、ADB、MySQL 中任何一个具有相同的原生数据通路。

## 四、实验：为什么批次数不能作为正确性的证据

请求每批 8,192 行，总行数 100,003。先不运行，猜测一共会有多少批。然后再想，如果最后只用批次数乘批大小推断行数，会怎样？


```python
import duckdb, pyarrow as pa
db = duckdb.connect()
q = """SELECT i AS id, CASE WHEN i%10=0 THEN NULL ELSE i END AS cents
FROM range(100003) r(i) ORDER BY i"""
reader = db.sql(q).to_arrow_reader(batch_size=8192)
sizes, missing, total = [], 0, 0
import pyarrow.compute as pc
for batch in reader:
    sizes.append(batch.num_rows)
    col = batch.column(1)
    missing += col.null_count
    total += pc.sum(col).as_py() or 0
print(sizes)
print(len(sizes),sizes[-1],sum(sizes),missing,total)
assert (sum(sizes),missing,total)==(100003,10001,4500200003)
```


在本次 DuckDB 2.0.1 与 PyArrow 25.0.1 环境下，关系入口返回 13 批，前 12 批各 8,192 行，尾批 1,699 行。总行数 100,003，空值 10,001，合计 4,500,200,003。

把 reader 这一行的 db.sql(q) 换成 db.execute(q)，其余不改重新执行。最初对照运行收到驱动关于额外复制的提示，共 17 批，尾批同为 1,699 行。两组总量相同。这是特定版本和这次运行的观察，批次分割可以随实现改变。

![同一结果的两次读取 · 实际批次数](diagrams/03-study.svg)

真正的验收条件是完整消费、模式匹配、总行数、空值数、关键合计及必要的键级对账。即使合计一致，漏一行再重复一行同金额也可能通过，因此高要求任务还要核对键集合和重复次数。没有确定排序时，批与批的位置也不能充当稳定分页游标。

### 为什么分批不等于节省内存

如果下游每秒消费两批，上游每秒产生十批，十秒后积压八十批。每批假设 4 MB，就会积压约 320 MB。给队列设置容量，满时停止拉取，让超时与取消传播到生产者。消费者结束时必须释放读取器和连接。若某层已经一次性拉完数据，后续再切小批也无法挽回那一层的内存峰值。

## 五、MotherDuck 的思路：执行位置可以变化

MotherDuck 的混合执行将部分工作放在客户端，部分工作放在云端。它启发我们按数据位置、计算量与移动成本选择执行地点。它不是本章已经接入的生产依赖，也不能据此假设任意数据库具备自动跨端优化。

假设本地有 200 行经批准的情景参数，远端有一亿行经营流水。若允许参数进入远端，可以上传小表，在远端聚合后只返回少量结果。若参数不能出本地，先确认远端能否仅返回允许的分院月汇总。若两边数据都不能越界且不存在合规的共同执行环境，就不能完成这次拼接，应明确拒绝。

![先明确哪一侧允许移动](diagrams/04-study.svg)

评价两条路线时，记录首次返回、全部读取、峰值内存、扫描字节、传输字节和最终结果一致性。多阶段会重叠，不应把每个线程的耗时简单相加。用户等待时间按请求入口到可使用的完整答案计量。

## 六、让 Agent 消费小结果，计算引擎消费大结果

```json
{
  "query_id": "q09-example",
  "status": "ok",
  "result": {
    "kind": "handle",
    "schema": [["branch_id","string"],["amount","decimal(20,2)"]],
    "rows": 100003,
    "preview_rows": 3,
    "preview_truncated": true,
    "complete": true,
    "handle": "opaque-demo"
  }
}
```

这个示例的完整数据已准备好，仅预览被截断。若源库只返回前三行，complete 就不能设为真。消费句柄时重新鉴权。后续聚合由受控计算接口完成，模型接收摘要和必要证据。避免将数据库密码、内部地址和本地路径带进对话。

## 七、反思

优先减少不必要的传输，其次选择批式交换，最后才是优化特定复制环节。若真实请求多数只返回几十行，不必为每次调用建设列式传输服务。若数据量确实大，保留批处理接口与取消路径，把具体驱动能力作为可以替换的适配项。

下一章把十章的判断压到一次可验证的工具调用中。

## 课堂检验 · 先独立作答

1. 十万行只需三家异常时优先做什么？

A. 全部发模型　B. 改网络协议　C. 全部转 CSV　D. 源端筛选归并

2. Arrow 哪项表示一个位置可否读取？

A. 有效性位图　B. 表名　C. 时区　D. 游标

3. ADBC 属于什么层次？

A. 指标建模　B. 驱动访问接口　C. 权限角色　D. 缓存调度

4. 批次数不同能否判定数据错误？

A. 必然　B. 由标题决定　C. 须核对行、键、空值和合计　D. 只看尾批

5. 下游处理慢，应该如何限制积压？

A. 无限排队　B. 提前复制　C. 多输出日志　D. 限制队列并施加背压

6. 预览只有三行时如何描述完整性？

A. 一律标完整　B. 分开描述预览与完整结果　C. 省略信息　D. 一律标失败

## 费曼研读题

解释为什么 13 批和 17 批都可能正确。再设计一个只返回 3 行预览、允许下一步受控计算的接口，说明何时能说结果完整。

## 研读资料与实验说明

- [Arrow Columnar Format](https://arrow.apache.org/docs/format/Columnar.html)
- [ADBC 官方文档](https://arrow.apache.org/adbc/current/)
- [Flight SQL](https://arrow.apache.org/docs/format/FlightSql.html)
- [MotherDuck 混合执行](https://duckdb.org/library/motherduck/)
- [apache/arrow · Schema.fbs](https://github.com/apache/arrow/blob/ece7b3bcbeac1660154e9afc3865026f3ea27018/format/Schema.fbs#L520)
- [apache/arrow-adbc · adbc.h](https://github.com/apache/arrow-adbc/blob/95de6a6e63da3545568865013554661fc81a9a98/c/include/arrow-adbc/adbc.h#L656)

本章合成数据与实验代码可独立复算。各项目源码是研读快照，实验环境的发行版另列在专题说明中。所有财务口径均为教学假设。
