# Agent 内功心法

面向 Agent 工程实践的持续学习课程：从概念到原理，从原理到系统性工程。

## 学习方式

三遍读书法：筑基篇 → 研习篇 → 会通篇。课程结合知识图解、工程案例、费曼检验和认知纠偏。参考李博杰《深入理解 AI Agent》与吴恩达《Agentic AI》，课程内容为学习整理及工程扩展，不是教材原文的复制。

[统一教材与理论文献库](resources/reading-library.md) · 主教材、按章理论底本、专题精读；每章引用明细见本章末尾。

## 筑基篇 · 已整理章节

| 章节 | 教学正文 | 卡片绘图语料 | 正式图片 |
|---|---|---|---|
| 1. 何谓 Agent？ | [阅读](chapters/round-01/01-agent-fundamentals/lesson.md) | [语料](chapters/round-01/01-agent-fundamentals/knowledge-cards/cards.json) | 原图待上传 |
| 2. 上下文工程 | [阅读](chapters/round-01/02-context-engineering/lesson.md) | [语料](chapters/round-01/02-context-engineering/knowledge-cards/cards.json) | 原图待上传 |
| 3. 记忆与知识工程 | [阅读](chapters/round-01/03-memory-knowledge/lesson.md) | [语料](chapters/round-01/03-memory-knowledge/knowledge-cards/cards.json) | 待重制 |
| 4. 工具与能力工程 | [阅读](chapters/round-01/04-tools-capabilities/lesson.md) | [语料](chapters/round-01/04-tools-capabilities/knowledge-cards/cards.json) | 待生成 |
| 5. 规划与任务编排 | [阅读](chapters/round-01/05-planning-orchestration/lesson.md) | [语料](chapters/round-01/05-planning-orchestration/knowledge-cards/cards.json) | 待生成 |
| 6. 反思与自我纠正 | [阅读](chapters/round-01/06-reflection-correction/lesson.md) | [语料](chapters/round-01/06-reflection-correction/knowledge-cards/cards.json) | 待生成 |
| 7. Harness 工程 | [阅读](chapters/round-01/07-harness-engineering/lesson.md) | [语料](chapters/round-01/07-harness-engineering/knowledge-cards/cards.json) | 待生成 |
| 8. Coding Agent 与通用 Agent | [阅读](chapters/round-01/08-coding-general-agents/lesson.md) | [语料](chapters/round-01/08-coding-general-agents/knowledge-cards/cards.json) | 待生成 |
| 9. 交互与长时任务 | [阅读](chapters/round-01/09-interaction-long-running/lesson.md) | [语料](chapters/round-01/09-interaction-long-running/knowledge-cards/cards.json) | 待生成 |
| 10. Agent 评估工程 | [阅读](chapters/round-01/10-evaluation-engineering/lesson.md) | [语料](chapters/round-01/10-evaluation-engineering/knowledge-cards/cards.json) | 待生成 |
| 11. 模型训练与能力边界 | [阅读](chapters/round-01/11-model-training-boundaries/lesson.md) | [语料](chapters/round-01/11-model-training-boundaries/knowledge-cards/cards.json) | 待生成 |
| 12. Agent 持续进化 | [阅读](chapters/round-01/12-agent-evolution/lesson.md) | [语料](chapters/round-01/12-agent-evolution/knowledge-cards/cards.json) | 待生成 |
| 13. 多 Agent 协作 | [阅读](chapters/round-01/13-multi-agent-collaboration/lesson.md) | [语料](chapters/round-01/13-multi-agent-collaboration/knowledge-cards/cards.json) | 待生成 |
| 14. Agent 系统工程 | [阅读](chapters/round-01/14-agent-system-engineering/lesson.md) | [语料](chapters/round-01/14-agent-system-engineering/knowledge-cards/cards.json) | 待生成 |

## 视觉规范

[Design System V1](design-system/README.md) · [课程维护规范](AGENTS.md)

## 课程网站

GitHub Pages 目标地址：https://fangfengxiang.github.io/agent-inner-cultivation/ （须启用 Pages 并成功部署后才可访问）。

功能：三遍学习导航、前十四章教程/卡片语料、交互式概念图谱、96 道客观题及 27 道主观题、离线客观题评分、浏览器本地答题与错题本、公开作者复盘、知识检索、自定义 OpenAI-compatible AI 导师。

作者于 2026-12-08 明确授权自己的答题内容公开。网页可以展示现有公开复盘。其他读者的回答和 AI 点评保存在其浏览器，不自动上传 GitHub；主动调用 AI 导师时将当前主观题、回答与公开知识语料发送至自己配置的 API。

端点和模型用 localStorage 保存，API Key 默认仅当前页面会话保留，可显式勾选本地记住。localStorage 明文存储，不具备密钥保险库的安全性。API 需要支持浏览器 CORS，本站无后端代理，不应在源码内写入 Key。

## 构建与部署

Node.js 22，无第三方 npm 依赖。执行 `npm test` 进行语法与数据校验并生成 dist；通过本地 HTTP 服务预览 dist。GitHub Settings → Pages → Build and deployment → Source 选择 GitHub Actions。推送 main 或手动运行 Learning site workflow。唯一 Pages artifact，PR 仅构建、不部署。

## 当前状态

前十四章教学正文、112 张卡片内容契约、复盘及原题题库已接入。图片尚未正式归档，网页诚实展示文字图解语料；第一章恢复历史教学整理稿；第二、三章为待原文核对的恢复稿，含新绘课堂 SVG。第四至八章已实际授课并完成客观题，各 7/7；主观题暂缓，卡片原图待生成。第九章客观题7/7，主观题待答；第十章已完成客观题。第十一章已授课待答；第十二章客观题7/7。第十三章客观题7/7。第十四章客观题7/7。筑基篇14章、研习篇12章、会通篇13章全部讲授归档，成绩按实际答卷独立统计。研习篇归档资产与真实测评状态见下方独立清单。部署是否上线以 Actions 结果为准。

## AI 原生入口
- [AGENTS.md](AGENTS.md)：仓库维护规范。
- [llms.txt](llms.txt)：LLM 友好的知识导航。
- 构建同步发布课程 Markdown/JSON 与图谱，检查 LLM 索引本地链接，网站与 AI 共用课程资产。标准索引参考 https://llmstxt.org/ 。

## 知识卡片图集

网站支持高清原图画廊、移动端双列、全屏弹窗、左右切换、打开原图。前两章各八张历史原图已经整理为待上传资产，按章节 knowledge-cards/cards/01.png–08.png 放置；构建自动检查 SHA-256 并发布，无须重新改前端。原件缺失时显示待归档，不冒充已上传。第三章仍待重制。

正式教程以 lesson.md 为唯一正文，图解在 diagrams/。章节精要与正式教材分离，网站不再以短文替代课程正文。

知识卡片模块采用「章节卡片 → 章节精要 → 费曼学习／公开复盘」阅读顺序。文案直接取自章节 knowledge-cards/post.md，可复制或查看原文；正式教程独立读取 lesson.md。

网站公开模块统一命名为「知识卡片」，卡片后的正文命名为「章节精要」；knowledge-cards/ 是与传播渠道无关的统一知识资产目录。

网站导航：教程、图谱、卡片、题目、错题、心法、拓展。AI 导师配置由题目页面进入，不单独占用导航栏目。

## 心法

[工程心法](principles/engineering.md) · [经典名言](principles/classics.md) · [课程点睛](principles/insights.md)。Markdown 为唯一内容源，构建生成机器可读 JSON，网站不重复硬编码知识内容。

## 学习进度

已评定客观题累计 88/89（98.88%）；第十一章7道客观题待答；第十四章7/7。正式卡片原图仍待上传验收。

主观题采用独立进度：前十四章共27道，5道已答，22道待答或待补答；未答不计错题。

## 问道

[高价值问题档案](inquiries/README.md)：保存忠实整理后的学习者追问、完整讨论和图解，跨章节关联，供研习篇与会通篇阶段回顾。网站入口为「心法 → 问道」，Markdown 为唯一内容源，不把问题混入题库或错题本。

第六章十一节正文及十一张重绘 SVG 已归档；原课堂交互演示以静态图与公式保留，八张正式知识卡片图片待制作。

第七、八章各十二节教程、十二张重绘 SVG 与九道课堂原题已归档；交互图解保留为静态图与公式，知识卡片原图待生成。

问道002：[系统提示词是 Agent 的灵魂吗？](inquiries/002-agent-soul-system-prompt/discussion.md)——保存语义保真整理后的学习者提问、七节讨论及七张独立图解；使命体系与宪章理念作为课程讨论，后续两遍学习继续验证。

第九、十章正文、原题、课堂 SVG 重绘与复盘已归档。新版卡片规则固定首图封面、尾图心法，数量自由；标题、正文与图片分开输出，心法独立研读整章提炼，不以中间图逐一总结。第九章初次归档时待答；2026-12-11 已补答客观题7/7，主观题仍待答。

第十一、十二章各十二节课堂整理、课堂 SVG 重绘、完整原题、逐题评价与认知深化、章节总结、参考资料及卡片内容契约已归档。第十一章题解为依据课堂补充的标准解析，未伪造个人回答；第十二章复盘记录实际成绩。正式贴图号图片尚未生成验收。

第十三章十三节实际课堂整理、十四张 SVG 重绘（含复盘图）、原题与逐题评价和认知深化已归档；静态站复用既有交卷机制。贴图号交付顺序为先图、再标题、最后正文。

## 三遍学习

[筑基篇总复盘](rounds/round-01-review.md) · [研习篇 · 课程设计](rounds/round-02-plan.md)。第一遍目录和历史记录不变；后续轮次独立归档，图谱、心法、问道跨轮次共享。

## 研习篇 · 学习进度

[第一章 Agent 的本质与智能边界](chapters/round-02/r02-01-agent-fundamentals/lesson.md) 已授课；[复盘](chapters/round-02/r02-01-agent-fundamentals/review.md)：客观题7/7，主观题1/2（第8题独立85、引导92；第9题待补答）。独立 SVG 课堂重绘与卡片内容契约已归档，正式卡片原图尚待制作。各轮成绩独立统计。

[第二章 模型智能与推理原理](chapters/round-02/r02-02-model-intelligence/lesson.md) 已授课；客观题7/7，主观题0/2暂缓；12张课堂 SVG、11张独立卡片版式及贴图号文案已归档，CI 渲染 PNG。各篇独立统计。

## 拓展阅读

[外部学习资源目录](resources/extended-reading.md) · 通识入门、经典课程、学术公开课、工程实践及中文教材。网站入口为「拓展」，支持分类与搜索，外部课程打开新标签页；与教材引用库分开维护。

[问道008 · 目标工程](inquiries/008-goal-engineering/discussion.md) 已确认纳入教学：研习篇第07章为原理主线，其他章节关联，会通篇拟独立深化。专题研习不替代章节进度。

## 实践

[独立工程实践目录](practices/README.md) · [实践001 · 财务 Agent 的状态工程建设](practices/001-agent-state-practice/practice.md)。关联[问道009](inquiries/009-agent-state-engineering/discussion.md)，不计课程进度。


## 研习篇归档清单

[12章完整课程目录及卡片归档核验](rounds/round-02-archive.json)（机器可读清单，由归档脚本生成）。每章保留正文、图解、复盘、核心认知、题库、主观题参考解答、参考资料、卡片标题和文案。保留现有卡组，不为统一张数删减历史卡片；卡片 PNG 成品以逐张 SHA-256 校验，源 SVG 独立保留。学习记录按实际作答统计，未答不计错。自动验收不替代人工视觉验收。

## 会通篇

[课程设计（试学）](rounds/round-03-plan.md) · [第一章 智能的本质与系统边界](chapters/round-03/r03-01-intelligence-system-boundaries/lesson.md) 已授课；七道客观题待答、两道主观题答前参考基线已归档，未评分。课堂 SVG 为保真重建，正式 PNG 由专项归档任务生成，人工视觉验收独立记录。

- [会通篇第02章 · 世界、语言与认知](chapters/round-03/r03-02-world-language-cognition/lesson.md)：已授课，答题待完成。
- [会通篇第03章 · 目标、价值与自主性](chapters/round-03/r03-03-goals-value-autonomy/lesson.md)：已授课，答题待完成。

- [会通篇第04章 · 系统性思维与复杂性](chapters/round-03/r03-04-systems-thinking-complexity/lesson.md)：已授课，答题待完成。

- [会通篇第05章 · 控制、反馈与不确定性](chapters/round-03/r03-05-control-feedback-uncertainty/lesson.md)：已授课，答题待完成。

- [会通篇第06章 · 智能的分工、协作与制衡](chapters/round-03/r03-06-division-collaboration-governance/lesson.md)：已授课，答题待完成。

- [会通篇第07章 · 时间、记忆与认知连续性](chapters/round-03/r03-07-time-memory-continuity/lesson.md)：已授课，答题待完成。

- [会通篇第08章 · 经验、元认知与持续进化](chapters/round-03/r03-08-experience-metacognition-evolution/lesson.md)：已授课，答题待完成。

- [会通篇第09章 · 真理、证据与智能评估](chapters/round-03/r03-09-truth-evidence-evaluation/lesson.md)：已授课（编辑恢复稿），答题待完成。

- [会通篇第10章 · 智能原生架构与设计哲学](chapters/round-03/r03-10-ai-native-architecture-design/lesson.md)：23节合并归档，答题待完成。

- [会通篇第11章 · 可靠智能与工程治理](chapters/round-03/r03-11-reliability-governance/lesson.md)：已归档，答题待完成。
- [会通篇第12章 · 智能系统工程总论](chapters/round-03/r03-12-intelligent-system-engineering/lesson.md)：前十一章综合工程篇，财务教学案例及双实验。
- [会通篇第13章 · 工程哲学与知行之道](chapters/round-03/r03-13-engineering-philosophy/lesson.md)：由工程入哲学，由深返浅，全书终章。

会通篇十三章完整教材及题库独立归档；全书39章。[会通篇 PNG 归档清单](rounds/round-03-archive.json)由专项流程生成。恢复、人工视觉验收与答题状态如实记录。
