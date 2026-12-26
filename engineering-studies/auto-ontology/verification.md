# 验证记录 · 2026-12-26

固定源码 70e75e5b3ea1ee206a9c6e32518574e14f301016。在 Python 3.12.16、Pydantic 2.13.4 与内存 SQLite 环境执行。四个输入文件来自同一提交的 mcp/auto_ontology_mcp 目录，分别为 tools.py、readiness.py、chat.py、auto-ontology-api.json。复现时将 [脚本](labs/verify.py) 的唯一参数指向受信任的该版本仓库根目录。

```sh
python labs/verify.py /path/to/auto-ontology
```

脚本按名称抽取指定类、函数和常量执行，绕开 FastMCP 服务器、身份、模型和外部数据库。前六条路由按 operationId 核对，两条自定义工具按 AST 检查函数名，实际注册位置另读 server.py。它没有发起 tools/list 请求。403 通过 FORBIDDEN 哨兵模拟；无效 JSON 警告是专门构造的负例。SQLite 数据独立构造。

```text
Result payload was a string but not JSON; dropping rows
operations 127 mapped 6 manual ['check_readiness', 'ask_question']
search_terms /api/terms ['query', 'sort_by', 'descending', 'filter_zone_ids', 'filter_owner_ids', 'filter_certifications', 'filter_tag_ids', 'skip', 'limit']
get_term /api/terms/{term_id} ['term_id']
get_term_columns /api/terms/{term_id}/column-attributes ['term_id', 'skip', 'limit']
get_term_sql_attributes /api/terms/{term_id}/sql-attributes ['term_id', 'skip', 'limit']
get_sql_attribute /api/sql-attributes/{attr_id} ['attr_id']
describe_table /api/exploration/tables/{table_id}/details ['table_id', 'skip', 'limit']
drift ['GET /api/terms']
all (True, 0, 0)
zero (False, 1, 0)
status403 (False, 1, 0)
conn403 (True, 0, 1)
catalog403 (True, 0, 1)
missing (False, 1, 0)
0 0 0 False
100 100 100 False
101 101 100 True
137 137 100 True
base / fanout / exists (2, 1000, 65, 6.5) (3, 1100, 85, 7.7273) (2, 1000, 65, 6.5)
OK
```

未覆盖真实网络、登录、工具运行时输入封装、生产库方言、模型性能与完整编译。页面上的参与次数实验为教学公式模拟。
