# 藏于行间，立于业务 · 证据索引

固定研读版本为 NVIDIA/auto-ontology 70e75e5b3ea1ee206a9c6e32518574e14f301016。只对所列路径作实现判断。

- [架构与功能开关](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/docs/architecture.md)  区分探查、定义生成、内部检索和执行。
- [列探查](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/auto_ontology/semantic/visit_enter.py#L1233-L1690)  行采样、不同值探查与持久化。
- [向量构造](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/auto_ontology/semantic/embed.py#L248-L278)  检查 sample_block、属性 path 与 label。
- [目录呈现](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/auto_ontology/retrieval/text_to_sql/react/catalog.py#L544-L576)  完整性是时间截面上的列值声明。
- [运行时提示词](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/auto_ontology/retrieval/text_to_sql/react/prompts.py#L34-L46)  真实值与目录解释的分流。
- [SQL 属性生成](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/auto_ontology/semantic/sql_attribute_extractor.py#L47-L89)  该生成步骤的行级限制。

- [术语名称过滤](https://github.com/NVIDIA/auto-ontology/blob/70e75e5b3ea1ee206a9c6e32518574e14f301016/auto_ontology/dal/terms.py#L159-L166)  按术语名匹配与检索实例的区别。

## 概念及工程比较

- [W3C · OWL 2 Primer](https://www.w3.org/TR/owl-primer/)  类、个体、属性与数据值。文中时态方案为案例设计。
- [Palantir 对象类型与实例](https://www.palantir.com/docs/foundry/object-link-types/object-types-overview)
- [Snowflake 语义视图](https://docs.snowflake.com/en/release-notes/2026/other/2026-06-25-semantic-views-sample-values)
- [Databricks Genie](https://docs.databricks.com/aws/en/genie-agents/tune-quality)
- [FHIR 术语体系](https://www.hl7.org/fhir/terminologies.html)
- [dbt 指标规范](https://docs.getdbt.com/docs/build/latest-metrics-spec)

正文对比采用各项目公开机制，未对商业产品做同环境实测。青岚案例、组织制度、版本、接口和数值均属教学构造。