# NVIDIA Auto Ontology · 证据索引

2026-12-26 · [固定提交](https://github.com/NVIDIA/auto-ontology/commit/70e75e5b3ea1ee206a9c6e32518574e14f301016) · [Apache 2.0](<https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/LICENSE>)。上游代码归 NVIDIA 及相应权利人所有。本文独立归纳，实验脚本从读者本地可信检出选取函数，不分发上游源码。

| 阅读问题 | 来源 |
|---|---|
| 目标、范围与评测 | [README.md](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/README.md) |
| 服务、配置、编译与回答 | [docs/architecture.md](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/docs/architecture.md) |
| MCP 包版本 | [mcp/pyproject.toml](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/mcp/pyproject.toml) |
| 规范文件 | [mcp/auto_ontology_mcp/auto-ontology-api.json](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/mcp/auto_ontology_mcp/auto-ontology-api.json) |
| 六项映射与默认排除 | [mcp/auto_ontology_mcp/tools.py#L60-L216](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/mcp/auto_ontology_mcp/tools.py#L60-L216) |
| 启动、客户端身份与注册 | [mcp/auto_ontology_mcp/server.py#L84](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/mcp/auto_ontology_mcp/server.py#L84) |
| 三项探测及聚合 | [mcp/auto_ontology_mcp/readiness.py#L104](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/mcp/auto_ontology_mcp/readiness.py#L104) |
| 流式回答与行数 | [mcp/auto_ontology_mcp/chat.py#L46](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/mcp/auto_ontology_mcp/chat.py#L46) |
| 术语搜索、属性与详情 | [auto_ontology/server/terms/router.py#L59](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/auto_ontology/server/terms/router.py#L59) |
| 表探索 | [auto_ontology/server/exploration/router.py#L100](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/auto_ontology/server/exploration/router.py#L100) |
| 计算属性 | [auto_ontology/server/sql_attributes/router.py#L74](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/auto_ontology/server/sql_attributes/router.py#L74) |
| 编译阶段 | [auto_ontology/semantic/compile.py#L62](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/auto_ontology/semantic/compile.py#L62) |
| 语义外键 | [auto_ontology/semantic/semantic_fk.py#L202](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/auto_ontology/semantic/semantic_fk.py#L202) |
| 逐表加工 | [auto_ontology/semantic/visit_enter.py#L1691](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/auto_ontology/semantic/visit_enter.py#L1691) |
| SQL 检查和执行 | [auto_ontology/retrieval/text_to_sql/react/run_sql.py#L382](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/auto_ontology/retrieval/text_to_sql/react/run_sql.py#L382) |
| 内部动作分派 | [auto_ontology/retrieval/text_to_sql/react/loop.py#L660](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/auto_ontology/retrieval/text_to_sql/react/loop.py#L660) |

版本差异应按实际部署的 tools/list 和后端文档重新核对。本次没有连接企业服务。接口名、可见权限和功能开关可能与其他版本或自行封装不同。
