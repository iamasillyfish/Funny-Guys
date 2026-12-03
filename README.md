# FunnyGuys

现实精选人物与确定性生成角色的收藏抽卡游戏。基于 [100bcards](https://github.com/eric-thy/100bcards) 的静态页面、抽卡与视觉系统改造。

## 本地运行

在项目目录执行 `python -m http.server 8000`，然后打开 [FunnyGuys 本地页面](http://localhost:8000/)。游戏在浏览器读取 `data/curated_people.json`，需要 HTTP 静态文件服务，无需应用后端或帐号。

继续使用原来保存 100bcards 进度的浏览器来源（协议、主机和端口），FunnyGuys 会在首次读取时迁移该来源下的可用记录。浏览器会把直接打开的本地文件与 HTTP 网站的数据分开保存。

## 素材与数据

- 精选人物事实、来源和代表性天赋维护在 `data/curated_people.json`。稳定 ID 使用 `real-...`。精选人物的 `attributes` 提供六维分数（`body`、`mind`、`happiness`、`fame`、`looks`、`luck`），`talentRanks` 按 `signatureTalents` 的顺序提供天赋排名。综合评分仍由 `cardX()` / `scoreForX()` 计算；精选人物稀有度再按固定分数阈值判定：`< 275` 为 `SR`，`275–369` 为 `SSR`，`≥ 370` 为 `UR`。阈值常量见 `index.html` 的 `CURATED_SSR_SCORE` / `CURATED_UR_SCORE`，未来新增人物沿用同一固定线，不按百分位重切。随机角色固定为 `R`。
- 程序角色和模拟属性属于游戏内容。详情页可查看精选人物的资料来源。
- 原代码与视觉参考见 `original/`。配套历史分析和本次改动说明在 `docs/`。稀有度平衡分析见 `docs/rarity-analysis-report.md`。
