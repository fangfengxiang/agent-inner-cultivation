# 研习篇 10–12 重制源

以三章的 `lesson.md` 与 `summary.md` 为原始知识来源；封面沿用早期图册的米纸、宋体、墨绿与小印形式。不是旧图复刻。各 JSON 依卡片顺序保存题名、说明、底注和版式；关系图保存节点、边及附注。排版独立，不改变其他章或通用生成管线。

重制环境：Pillow 11.3.0，macOS Songti SC（`/System/Library/Fonts/Supplemental/Songti.ttc`）。在仓库中执行：

```sh
python3 design-system/round02-10-12/render.py /System/Library/Fonts/Supplemental/Songti.ttc
```

字体/渲染版本不同可能导致像素差异；已归档 PNG 和清单 SHA-256 是发布核验口径。
