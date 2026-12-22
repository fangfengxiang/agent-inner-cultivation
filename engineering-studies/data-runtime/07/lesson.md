# 一笔账算几次？Looker、Cube 与受控联表

> 如果同一张账在联表后出现两次，数据库只知道出现了两行。哪一笔收入应当算一次，需要我们告诉它。

## 一、先用纸笔判一张账

继续第三章的十一月账单，观察截止到十二月二日。这一次加入一张尚未收到任何款项的 D。账单 B 一万元、C 两万元、D 一万元。B 核销八千，C 核销一万元和四千。D 没有核销。在这个实验里，核销流水已完整，未匹配才可以解释为尚未收款。

| 账单 | 收入 | 一对多关联后的核销 |
| --- | --- | --- |
| B | 10,000 | 8,000 |
| C | 20,000 | 10,000 |
| C | 20,000 | 4,000 |
| D | 10,000 | 无 |

从上到下求和，收入六万、实收两万二。财务总账却是四万。直接用 SUM(DISTINCT amount) 修补，又得到三万。为什么？B 与 D 的金额相同，身份不同。金额去重同时抹去了另一笔真实交易。

![同一张总账的三种收入计算](diagrams/01-study.svg)

本题正确答案是 22,000 ÷ 40,000 = 55%。如果错误改用 INNER JOIN 令 D 消失，再对 C 去重，会得到 73.33%。这恰好等于第三章没有 D 时的正确答案。昨天的正确结果不能作为今天的恒定期望。

## 二、两种看起来一样的膨胀

第一种，账单和核销按真实账单 ID 关联。C 有两笔核销，收入随其重复，这叫扇出。第二种，收入和实收只有分院这一共同维度。在一个分院有三笔收入、两笔实收时，明细直接相连会形成六行。它们没有逐笔对应，不能从六行里还原哪笔钱核销了哪张单。

![只有共同分院，缺少逐笔对应](diagrams/02-study.svg)

第一种可以按账单 ID 把核销先聚成一行。第二种若只需要分院月报，按共同键分别汇总再对齐。若要逐笔核销，缺少关系时应明确回答无法推断。这是信息缺失，继续生成更多 SQL 也无济于事。

## 三、Looker 怎样在膨胀后识别事实

Looker 的 symmetric aggregates 用主键识别度量所属的事实，借助方言支持的计算让重复出现的一笔事实只贡献一次。理解这条设计不必背下数据库具体生成的表达式，可以先写一个概念算法。

```python
seen = {}
for row in joined_rows:
    key = (row.tenant, row.bill_id)
    if key in seen and seen[key] != row.amount:
        raise ValueError("同一事实出现冲突金额")
    seen[key] = row.amount
income = sum(seen.values())
```

这是解释身份语义的教学伪代码，与 Looker 生成 SQL 的具体实现不同。核销金额必须按核销 ID 识别，不能也按账单 ID 去重。若同一账单跨租户重复编号，键还应纳入租户。若存在多次版本修订，先选生效版本。

Looker 官方文档强调主键与关系声明。它的价值是使用者在探索时可以自由增加一些维度，仍由模型维护聚合语义。代价是需要真实且稳定的唯一键、更复杂的查询和执行成本。对固定报表，先聚合再联接往往更容易审查。

## 四、Cube 为什么需要一张 JoinGraph

在 Cube 的 JoinGraph.ts 中寻找 buildJoinEdges 与 multiplicationFactor。前者帮助建关系边，后者揭示规划器需要考虑哪些对象会被放大。关系图可协助选路径并识别某些乘法效应。它无法自动验证生产表真的符合所有基数声明。

举例，医生表到组织表都可以经“当前执业分院”和“账单发生时分院”到达。二者可能都是多对一，都不会膨胀，历史收入却被分到不同区域。错误来自边的业务角色。应将两条关系命名到可区分，要求查询显式选择或按已发布报表固定。

### 历史组织的第二个陷阱

```sql
SELECT f.bill_id, COUNT(d.branch_id) AS matches
FROM bills f
LEFT JOIN branch_history d
  ON f.tenant_id = d.tenant_id
 AND f.branch_id = d.branch_id
 AND f.billed_at >= d.valid_from
 AND (d.valid_until IS NULL OR f.billed_at < d.valid_until)
GROUP BY f.tenant_id, f.bill_id
HAVING COUNT(d.branch_id) <> 1
```

这是一条诊断查询。零个匹配表示维表缺口，大于一个表示生效期重叠。半开区间避免交接日同时落入两段。此处要求事实一笔一行，若输入本身有明细粒度，先以真实事实键校验。

## 五、实验：一次看见三种结果


```python
import duckdb
db = duckdb.connect()
db.execute("""
CREATE TABLE bill(id,amount) AS SELECT * FROM (VALUES ('B',10000),('C',20000),('D',10000));
CREATE TABLE paid(id,cash) AS SELECT * FROM (VALUES ('B',8000),('C',10000),('C',4000));
""")
bad = """SELECT SUM(amount), SUM(DISTINCT amount), SUM(cash)
FROM bill LEFT JOIN paid USING(id)"""
good = """WITH p AS (SELECT id,SUM(cash) AS cash FROM paid GROUP BY id)
SELECT SUM(amount),SUM(COALESCE(cash,0)),SUM(COALESCE(cash,0))/SUM(amount)
FROM bill LEFT JOIN p USING(id)"""
print(db.execute(bad).fetchone(),db.execute(good).fetchone())
assert db.execute(bad).fetchone()==(60000,30000,22000)
assert db.execute(good).fetchone()==(40000,22000,0.55)
```


实际输出为 (60000, 30000, 22000) 和 (40000, 22000, 0.55)。第一组依次是错误收入、按金额去重后的错误收入和实收；第二组是正确收入、实收及实收率。

试把 paid 整张表替换成未到齐的同步结果。相同 SQL 仍会给出数字，COALESCE 会把缺报变成零。一个技术上正确的防空值处理需要一个业务前置条件：该期间的数据已到齐。

## 六、把“允许联表”写成可检查的契约

![允许关联需要连续通过的检查](diagrams/03-study.svg)

```json
{
  "edge": "bill_to_receipts",
  "left_key": ["tenant_id", "bill_id"],
  "right_key": ["tenant_id", "bill_id"],
  "cardinality": "one_to_many",
  "role": "allocation",
  "purposes": ["branch_month_close"],
  "right_reduce_to": ["tenant_id", "bill_id"],
  "allowed_output_grain": ["branch_id", "month"],
  "allow_local_copy": false
}
```

这是造物轩候选契约。运行时从服务端获取授权用途与组织范围。先验证关系方向、键和用户能否使用这条路径，再确定聚合策略与输出粒度。最小策略从已批准关系集开始。禁止规则优先，无法识别的路径拒绝或请求补充建模。

两张表允许单查，仍可以禁止彼此关联。A 到 B、B 到 C 分别获批，不能推导 A 到 C 整条路径自动获批。聚合结果可能通过很小的人群分组重新暴露敏感明细。物理 SQL、视图展开、跨库合并和本地缓存都要考虑最终输出。

## 七、工程审查清单

| 故意加入的坏数据 | 应看到的反应 |
| --- | --- |
| 两张账金额相同 | 两笔都计入 |
| 同一账单拆出两次核销 | 收入不变，核销合计正确 |
| 新增未收账单 | 分母增加，不漏行 |
| 同一时点有两段组织记录 | 报关系冲突 |
| 去掉有效权限 | 全路径停止，不能改在本地拼接 |
| 仅有分院键却要求逐笔核销 | 报缺少对应关系 |

把这六条存成回归测试，价值高于只在一张干净表上演示十次成功查询。下一章把对账后的结果暂存在进程内，看看性能收益需要付出什么代价。

## 课堂检验 · 先独立作答

1. 两张等额账单如何辨别？

A. 金额　B. 行号　C. 事实主键　D. 四舍五入

2. D 尚无收款，分母应怎样处理？

A. 保留 D　B. 删掉 D　C. 按实收排序　D. 改成负值

3. 只有共同分院能否推断逐笔核销？

A. 一定能　B. 不能　C. 只要有金额　D. 小表就行

4. 哪项足以证明联表被允许？

A. 两表可见　B. 都有同名列　C. 同一数据库　D. 身份用途与完整路径获批且满足约束

5. 维表同一时点匹配两行时？

A. 随机选一条　B. 检查生效区间和重复　C. 乘二　D. 平均

6. 何时可将未匹配核销视为零？

A. 任意情况　B. 系统超时　C. 已确认数据完整且业务约定如此　D. 数据库断开

## 费曼研读题

给财务解释为什么 60,000 和 30,000 都不对。再为账单和核销设计一条获准的月报路径及一条被拒绝的明细路径，说明为什么移到本地也不能改变决定。

## 研读资料与实验说明

- [Looker 关联关系](https://docs.cloud.google.com/looker/docs/working-with-joins)
- [Looker 主键](https://docs.cloud.google.com/looker/docs/reference/param-field-primary-key)
- [Cube 模型关联](https://docs.cube.dev/docs/data-modeling/joins)
- [cube-js/cube · JoinGraph.ts](https://github.com/cube-js/cube/blob/9803dd892810c62fea86485163da3450064fdea6/packages/cubejs-schema-compiler/src/compiler/JoinGraph.ts#L28)

本章合成数据与实验代码可独立复算。各项目源码是研读快照，实验环境的发行版另列在专题说明中。所有财务口径均为教学假设。
