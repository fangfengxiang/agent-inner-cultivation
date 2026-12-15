# 两篇卡片视觉质量复盘

2026-12-15。用户提供研习篇06课堂封面截图，指出归档卡片矩形化、列表化。根因：共享渲染器将封面与正文统一排版；布局契约缺少原图保真约束；CI 只验证 PNG 格式与尺寸。此前发布不代表视觉验收。

## 布局源静态审计

### design-system/foundation-card-layouts.json

| 章节 | 封面布局 | 各布局数量 |
|---|---|---|
| 01 | hub | hub:1、compare:1、formula:1、loop:2、examples:2 |
| 02 | pipe | pipe:3、nested:1、compare:3 |
| 03 | merge | merge:2、examples:2、loop:1、compare:1、pipe:1 |
| 04 | loop | loop:1、rows:2、pipe:2、grid:1、compare:1 |
| 05 | pipe | pipe:1、rows:4、dag:1、compare:1 |
| 06 | compare | compare:1、lessonSteps:1、rows:2、examples:1、loop:1、pipe:1 |
| 07 | 独立图稿或未配置 | 无共享布局 |
| 08 | loop | loop:1、merge:2、pipe:1、grid:1、compare:1、examples:1 |
| 09 | pipe | pipe:3、timeline:1、grid:1、examples:1 |
| 10 | loop | loop:2、compare:3、rows:1、examples:1、pipe:1 |
| 11 | compare | compare:2、rows:2、examples:1、pipe:2 |
| 12 | loop | loop:1、compare:2、pipe:2、grid:1 |
| 13 | examples | examples:2、rows:1、grid:1、compare:1、network:1、pipe:1 |
| 14 | loop | loop:2、grid:1、pipe:2、compare:1、rows:1、merge:1 |

### design-system/study-card-layouts.json

| 章节 | 封面布局 | 各布局数量 |
|---|---|---|
| r02-01-agent-fundamentals | loop | loop:1、rows:2、grid:1、compare:2、merge:1、pipe:1 |
| r02-02-model-intelligence | pipe | grid:1、pipe:4、compare:2、merge:1、rows:2 |
| r02-04-knowledge-retrieval | rows | rows:9 |
| r02-03-context-engineering | rows | rows:10 |
| r02-05-memory-state-world-model | rows | rows:10 |
| r02-06-tools-skills-action-space | rows | rows:11 |

此为配置审计，不是实际 PNG 逐张验收。筑基篇已有独立图稿和历史原图须保留；共享渲染器生成的卡片需要实际画面复核。研习篇优先恢复课堂封面构图，再逐张修复不合适的列表。原始课堂图源未全部取得，尚未完成视觉替换。
