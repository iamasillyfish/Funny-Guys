# FunnyGuys 稀有度平衡分析报告

生成时间：2026-12-03

## 1. 现状

按当前游戏公式复算全部 **90** 位精选人物：

| 指标 | 数值 |
| --- | ---: |
| 人数 | 90 |
| 最低分 | 179 |
| 最高分 | 404 |
| 平均分 | 272.86 |
| 当前阈值下 SR / SSR / UR | 0 / 0 / 90 |

旧阈值（综合分 SR≥120 / SSR≥140 / UR≥160，或等价的 `tierForX`）已失效：最低分 179 已高于 UR 线 160，因此 **90 人全部判为 UR**。

## 2. 分位数

| 分位 | 分数 |
| --- | ---: |
| P10 | 216.90 |
| P25 | 237.25 |
| P50 | 266.00 |
| P60 | 274.00 |
| P75 | 292.50 |
| P90 | 369.50 |
| P95 | 383.75 |

## 3. 分布（每 10 分一档）

| 分数区间 | 人数 |
| --- | ---: |
| 170-179 | 1 |
| 180-189 | 1 |
| 190-199 | 3 |
| 200-209 | 2 |
| 210-219 | 4 |
| 220-229 | 8 |
| 230-239 | 6 |
| 240-249 | 10 |
| 250-259 | 7 |
| 260-269 | 8 |
| 270-279 | 12 |
| 280-289 | 5 |
| 290-299 | 3 |
| 300-309 | 1 |
| 310-319 | 1 |
| 320-329 | 2 |
| 330-339 | 3 |
| 350-359 | 2 |
| 360-369 | 2 |
| 370-379 | 3 |
| 380-389 | 2 |
| 390-399 | 3 |
| 400-409 | 1 |

观察：分数大致落在 **179–404**，中位约 **266**，上半区拉得较长；并非完全均匀，但中间段（约 230–300）人数最多。

## 4. 目标比例与阈值搜索

参考比例：**SR 60% / SSR 30% / UR 10%** → 目标约 **54 / 27 / 9**。

按名次边界：

- 第 9 名分数 = **374**，第 10 名 = **369**
- 第 36 名分数 = **274**，第 37 名 = **274**

因此若用固定分数线并尽量贴近该比例：

- UR：`score >= 370` 附近
- SSR：`score >= 275` 附近（且 < UR 线）
- SR：其余（精选人物仍不低于 SR）

## 5. 推荐固定阈值

**主推：SSR ≥ 275，UR ≥ 370**

在该阈值下人数：

| 稀有度 | 人数 | 占比 | 目标 |
| --- | ---: | ---: | ---: |
| SR | 57 | 63.3% | 60% |
| SSR | 24 | 26.7% | 30% |
| UR | 9 | 10.0% | 10% |

选择理由：

1. UR 正好 9 人（10%），与目标一致。
2. 避开 **274 分四人同分**（Lady Gaga / Jordan Peterson / Slavoj Žižek / Lily Phillips），避免“同分却被迫整组进 SSR”。
3. UR 边界干净：Rihanna(374) 进 UR，Serena Williams(369) 留 SSR，分数间隔 5 分，比卡在 369 更稳。
4. 固定分数线，后续加人只需复用同一公式，不必按百分位重切。

备选方案：

- SSR≥275 / UR≥370 → SR 57 / SSR 24 / UR 9（主推：避开274四人同分）
- SSR≥274 / UR≥370 → SR 53 / SSR 28 / UR 9（最接近60/30/10）
- SSR≥274 / UR≥369 → SR 53 / SSR 27 / UR 10（Serena进UR）
- SSR≥270 / UR≥370 → SR 50 / SSR 31 / UR 9（SSR略宽）
- SSR≥280 / UR≥370 → SR 62 / SSR 19 / UR 9（SSR略严）
- SSR≥275 / UR≥375 → SR 57 / SSR 25 / UR 8（UR略严）

## 6. 推荐阈值下完整名单

### UR（9）

- 404｜Michael Jordan（athlete）
- 396｜LeBron James（athlete）
- 393｜Beyoncé（artist）
- 391｜Dwayne Johnson（artist）
- 386｜Cristiano Ronaldo（athlete）
- 381｜Usain Bolt（athlete）
- 379｜Roger Federer（athlete）
- 376｜Lionel Messi（athlete）
- 374｜Rihanna（artist）

### SSR（24）

- 369｜Serena Williams（athlete）
- 364｜Taylor Swift（artist）
- 355｜Lewis Hamilton（athlete）
- 350｜Novak Djokovic（athlete）
- 334｜Sophie Rain（pstar）
- 333｜Elon Musk（entrepreneur）
- 330｜MrBeast（entertainer）
- 326｜Kendrick Lamar（artist）
- 323｜Gattouz0（pstar）
- 314｜Adele（artist）
- 302｜Kanye West（artist）
- 298｜Satya Nadella（entrepreneur）
- 296｜Bernard Arnault（entrepreneur）
- 295｜Masayoshi Son（entrepreneur）
- 285｜Mukesh Ambani（entrepreneur）
- 284｜Drake（artist）
- 282｜Billie Eilish（artist）
- 280｜Megan Thee Stallion（artist）
- 280｜Pokimane（entertainer）
- 279｜PewDiePie（entertainer）
- 279｜Violet Myers（pstar）
- 276｜Karol G（artist）
- 276｜Nicki Minaj（artist）
- 275｜Shakira（artist）

### SR（57）

- 274｜Jordan Peterson（philosopher）
- 274｜Lady Gaga（artist）
- 274｜Lily Phillips（pstar）
- 274｜Slavoj Žižek（philosopher）
- 273｜Selena Gomez（artist）
- 270｜Aliko Dangote（entrepreneur）
- 270｜Olivia Rodrigo（artist）
- 269｜Yasmina Khan（pstar）
- 268｜Doja Cat（artist）
- 268｜Ed Sheeran（artist）
- 268｜Johnny Sins（pstar）
- 266｜Abella Danger（pstar）
- 266｜Sabrina Carpenter（artist）
- 262｜Khaby Lame（entertainer）
- 261｜Mia Khalifa（pstar）
- 256｜Dream（entertainer）
- 254｜Kai Cenat（entertainer）
- 253｜Hasan Piker（entertainer）
- 252｜Bad Bunny（artist）
- 252｜Brandi Love（pstar）
- 252｜The Weeknd（artist）
- 251｜Elly Clutch（pstar）
- 249｜Post Malone（artist）
- 247｜Ariana Grande（artist）
- 247｜IShowSpeed（entertainer）
- 246｜Corinna Kopf（entertainer）
- 246｜Lana Rhoades（pstar）
- 245｜Cardi B（artist）
- 245｜Eva Elfie（pstar）
- 244｜Lele Pons（entertainer）
- 243｜Amouranth（entertainer）
- 240｜Zach King（entertainer）
- 239｜xQc（entertainer）
- 238｜Natasha Nice（pstar）
- 237｜Will Smith（artist）
- 234｜Jason Derulo（artist）
- 233｜Bonnie Blue（pstar）
- 231｜Alex Adams（pstar）
- 227｜Bella Poarch（entertainer）
- 226｜Ninja（entertainer）
- 226｜Valkyrae（entertainer）
- 222｜Bhad Bhabie（pstar）
- 222｜Kimberly Loaiza（entertainer）
- 222｜Riley Reid（pstar）
- 222｜Sykkuno（entertainer）
- 221｜Sweetie Fox（pstar）
- 219｜Logan Paul（entertainer）
- 217｜Charli D'Amelio（entertainer）
- 216｜Markiplier（entertainer）
- 215｜Alina Angel（pstar）
- 207｜Angela White（pstar）
- 206｜Domelipa（entertainer）
- 199｜Mariana Martix（pstar）
- 197｜Addison Rae（entertainer）
- 195｜Malik Delgaty（pstar）
- 183｜Cory Chase（pstar）
- 179｜Kendra Lust（pstar）

## 7. 边界人物合理性

- **UR 末位**：Rihanna(374)
- **SSR 首位**：Serena Williams(369)
- **SSR 末位**：Shakira(275)
- **SR 首位**：Jordan Peterson(274)、Lady Gaga(274)、Lily Phillips(274)、Slavoj Žižek(274)

边界判断：

- UR 线合理：顶级运动员/全球流行巨星集中在顶部；Serena 与 Rihanna 只差 5 分，把线放在 370 比放在 369 更不易抖动。
- SSR/SR 线：275 让 Shakira(275) 压线进 SSR；274 四人同分整体落 SR，比强行拆开或整组抬进 SSR 更干净。
- 需注意的“公式副作用”：Sophie Rain(334)、Gattouz0(323) 因天赋排名极高而进入 SSR 中上段，高于部分企业家；这是当前公式 + 现有数值的结果，本轮不改属性/天赋。
- 类别倾斜：athlete 无人落 SR（全员 SSR/UR）；entertainer / pstar 大量落 SR。这符合当前数值结构，若以后要类别内更均衡，应调人物数值而非改阈值逻辑。

同分热点：274分×4；222分×4；268分×3；252分×3；280分×2；279分×2；276分×2；270分×2。

按类别分布（主推阈值）：

| 类别 | SR | SSR | UR | 合计 |
| --- | ---: | ---: | ---: | ---: |
| athlete | 0 | 3 | 6 | 9 |
| artist | 13 | 10 | 3 | 26 |
| pstar | 21 | 3 | 0 | 24 |
| entrepreneur | 1 | 5 | 0 | 6 |
| entertainer | 20 | 3 | 0 | 23 |
| philosopher | 2 | 0 | 0 | 2 |

## 8. 结论（已拍板）

1. 当前公式下精选卡综合分已整体抬到 **~180–400**，旧 140/160 线不可再用。
2. 采用固定分数阈值，而不是每次按百分位重切。
3. **最终采用：SSR = 275，UR = 370**（SR = 未达 SSR 的精选人物；现行目录 57 / 24 / 9）。
4. 实现常量：`CURATED_SSR_SCORE` / `CURATED_UR_SCORE`；精选稀有度由 `curatedTierForScore(scoreForX(...))` 判定。
5. 详细逐人数据见 `rarity-analysis.csv`。
