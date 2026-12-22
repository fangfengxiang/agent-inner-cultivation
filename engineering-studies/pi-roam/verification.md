# Pi Roam · 独立机制实验与后续验收

## 已执行（2026-12-23）

使用 Node v24.24.0 内置 SQLite，在临时目录内运行 [verify-mechanisms.mjs](labs/verify-mechanisms.mjs)：

```sh
node engineering-studies/pi-roam/labs/verify-mechanisms.mjs
```

退出码 0；原始输出：

```text
PASS: duplicate submission 1; reopen pending; rollback leaves no transcript; idempotent external effect 1 vs naive 2; state+transcript+task atomic commit.
```

| 条件 | 观测结果 |
| --- | --- |
| 同一 requestId 提交两次 | task 表 1 行 |
| 关闭再打开数据库 | 仍有 pending 状态 |
| 在本地事务内写 task 与 transcript 后回滚 | 仍 pending，transcript 0 行 |
| 外部模拟服务成功后，本地尚未记录即重新打开数据库 | 同一个业务键再次调用，外部计数 1 |
| 无幂等保护重做两次 | 外部计数 2 |
| 本地最终原子提交 | task done、transcript 1、plan.done 1 |

这是纯确定性机制模拟，不调用 LLM、Pi Roam、Pi Durable 或真实外部服务，不模拟 OS 进程突然被杀、SQLite WAL 损坏或真实分布式事务。外部状态是测试进程内的 Map/Set，不代表跨真实服务持久化；它用于建立反例。实测 Roam 必须对照正文验收矩阵并另记环境、版本、日志及失败结果。

## 待验证

- 隔离环境真实安装；多端同一 session 双向更新、断连重连。
- counter 权限 grant/tick 改变、撤销后旧 reference 的执行行为；直接调用方法而不只验证 UI。
- Durable 在模型调用、工具调用前后与 checkpoint 前后的进程终止；重启恢复状态。
- 热 reload 时数据迁移、旧 task、打开的页面；异常回滚与诊断。
- 远程连接认证、会话隔离、执行机和对象权限边界；不用真实生产数据或凭证。

运行与数据均未取得；不提前评分。
