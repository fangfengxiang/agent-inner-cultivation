# 研习篇 06–07 · 图文校订源

`cards.json` 为逐张版式、解释与收束句的源数据，`render.py` 生成独立 1086×1448 PNG，并刷新两章的图片路径和 SHA-256，不改动其他章、共享渲染器或旧图。第 06 章首条为 `null`，保留原封面 PNG 及哈希。第 07 章首图画实际决策环，其他图分别表示依赖、对照、次序及验收路径。

依赖 Pillow。项目本次在 macOS 使用宋体（Songti SC 的粗体与常规体），完整重现当前 PNG 应使用相同字体；支持传入 Noto Serif CJK 的字体目录作为其他系统的替代排版，但生成的文件哈希可能不同。

```sh
python3 design-system/study-06-07/render.py --fonts /System/Library/Fonts/Supplemental/Songti.ttc
```

另可指定 `--preview 路径.png` 单独预览第 07 章封面，不改归档。正式归档时需同步 `rounds/round-02-archive.json`，校验页面与独立图片；公众号草稿单独核验。
