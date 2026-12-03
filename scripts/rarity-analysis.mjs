import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const TOTAL = 100_000_000_000;
const RARITIES = [
  { key: 'N', threshold: TOTAL },
  { key: 'R', threshold: 1_000_000_000 },
  { key: 'SR', threshold: 10_000_000 },
  { key: 'SSR', threshold: 100_000 },
  { key: 'UR', threshold: 1_000 },
];
const SCORE_A = 3415230401.7532887;
const SCORE_Q = 0.632747328071192;
const TIER_X = [Infinity, SCORE_A, SCORE_A * SCORE_Q ** 2, SCORE_A * SCORE_Q ** 4, SCORE_A * SCORE_Q ** 6];
const CARD_SCORE_THRESHOLDS = [0, 100, 120, 140, 160];
const ATTRIBUTE_KEYS = ['body', 'mind', 'happiness', 'fame', 'looks', 'luck'];
const TIER_NAMES = ['N', 'R', 'SR', 'SSR', 'UR'];
const MIN_CURATED_TIER = 2;

const N_SCORE_X = [66683898974,61448702458,57800361499,54844061924,52274890907,49946018858,47808022551,45770543144,43876621736,42080068673,40435216524,38920721356,37562504717,36324010145,35199444880,34191673115,33261581275,32400622958,31591105148,30833623083,30116973003,29433519546,28777203135,28150527446,27543249165,26963634783,26396400957,25856208165,25327242206,24812542517,24314760769,23829462221,23358472783,22902856489,22455409131,22020963972,21600954037,21191235083,20793412606,20402116403,20022835635,19653919206,19294175942,18945609291,18604016387,18271605255,17945989195,17627726231,17313159162,17007077081,16707804427,16409035425,16117743142,15826285544,15544277273,15263361417,14986692827,14715447878,14449224600,14184312816,13922562140,13667131766,13412063652,13160214874,12910755897,12665011812,12418470012,12174898257,11934171787,11696835548,11460171338,11224361983,10990379318,10757394230,10521876467,10289172455,10057106938,9825765016,9589988843,9356406685,9123689147,8887647895,8649671883,8410823949,8169621857,7924347329,7676217134,7420910167,7161396276,6895249810,6622495362,6336295009,6037428794,5722903550,5381852887,5011164566,4592747772,4088889539];

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const percentileOfRank = (rank) => (TOTAL - rank) * 100 / TOTAL;
const rankForPercentile = (pct) => clamp(Math.round(TOTAL * (1 - pct / 100)), 1, TOTAL);
const tierForRank = (rank) => RARITIES.findLastIndex((rarity) => rank <= rarity.threshold);

function rankForScore(score) {
  if (score < 99) return rankForPercentile(score + 0.25);
  return Math.max(1, Math.floor(RARITIES[1].threshold * 10 ** ((99 - score) / 10)));
}

function cardX(attributes, tags) {
  let sum = 0;
  let count = 0;
  for (const item of attributes) {
    sum += Math.log(item.scoreRank ?? item.rank);
    count++;
  }
  for (const tag of tags) {
    if (tag.tier >= 1) {
      sum += Math.log(tag.rank);
      count++;
    }
  }
  return Math.exp(sum / count);
}

function scoreForX(x) {
  if (x <= SCORE_A) return Math.floor(100 + 10 * Math.log(x / SCORE_A) / Math.log(SCORE_Q) + 1e-9);
  let score = 0;
  while (score < 98 && score < N_SCORE_X.length && x < N_SCORE_X[score]) score++;
  return score;
}

const tierForX = (x) => TIER_X.findLastIndex((limit) => x <= limit);
const cardTier = (score) => CARD_SCORE_THRESHOLDS.findLastIndex((threshold) => score >= threshold);

function percentile(arr, p) {
  const sorted = [...arr].sort((a, b) => a - b);
  const idx = (sorted.length - 1) * p / 100;
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return sorted[lo];
  const w = idx - lo;
  return sorted[lo] * (1 - w) + sorted[hi] * w;
}

function classify(score, ssrCut, urCut) {
  if (score >= urCut) return 'UR';
  if (score >= ssrCut) return 'SSR';
  return 'SR';
}

function countMix(rows, ssrCut, urCut) {
  const c = { SR: 0, SSR: 0, UR: 0 };
  for (const r of rows) c[classify(r.score, ssrCut, urCut)]++;
  return c;
}

const people = JSON.parse(fs.readFileSync(path.join(root, 'data/curated_people.json'), 'utf8'));

const rows = people.map((p) => {
  const attributes = ATTRIBUTE_KEYS.map((key) => {
    const score = p.attributes[key];
    const rank = rankForScore(score);
    return { name: key, score, rank, scoreRank: rank, tier: tierForRank(rank) };
  });
  const tags = p.signatureTalents.map((label, i) => {
    const rank = p.talentRanks[i];
    return { label, rank, tier: tierForRank(rank) };
  });
  const x = cardX(attributes, tags);
  const score = scoreForX(x);
  const tierByX = Math.max(MIN_CURATED_TIER, tierForX(x));
  const tierByScore = Math.max(MIN_CURATED_TIER, cardTier(score));
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    occupation: p.occupation,
    body: p.attributes.body,
    mind: p.attributes.mind,
    happiness: p.attributes.happiness,
    fame: p.attributes.fame,
    looks: p.attributes.looks,
    luck: p.attributes.luck,
    talentRank1: p.talentRanks[0],
    talentRank2: p.talentRanks[1],
    talentRank3: p.talentRanks[2],
    talent1: p.signatureTalents[0],
    talent2: p.signatureTalents[1],
    talent3: p.signatureTalents[2],
    x,
    score,
    currentTier: TIER_NAMES[tierByX],
    tierByScore: TIER_NAMES[tierByScore],
  };
});

rows.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
rows.forEach((r, i) => {
  r.rank = i + 1;
});

const scores = rows.map((r) => r.score);
const mean = scores.reduce((s, v) => s + v, 0) / scores.length;
const currentCounts = Object.fromEntries(TIER_NAMES.map((t) => [t, 0]));
for (const r of rows) currentCounts[r.currentTier]++;

const percentiles = {
  P10: percentile(scores, 10),
  P25: percentile(scores, 25),
  P50: percentile(scores, 50),
  P60: percentile(scores, 60),
  P75: percentile(scores, 75),
  P90: percentile(scores, 90),
  P95: percentile(scores, 95),
};

const bins = {};
for (const s of scores) {
  const key = Math.floor(s / 10) * 10;
  bins[key] = (bins[key] || 0) + 1;
}

const targetUR = 9;
const targetSSR = 27;
const targetSR = 54;
const urHigh = rows[targetUR - 1].score;
const urLow = rows[targetUR].score;
const ssrHigh = rows[targetUR + targetSSR - 1].score;
const ssrLow = rows[targetUR + targetSSR].score;

const candidates = [];
for (let urCut = Math.min(urLow, urHigh); urCut <= Math.max(urLow, urHigh) + 5; urCut++) {
  for (let ssrCut = Math.min(ssrLow, ssrHigh) - 5; ssrCut <= Math.max(ssrLow, ssrHigh) + 5; ssrCut++) {
    if (ssrCut >= urCut) continue;
    const c = countMix(rows, ssrCut, urCut);
    const err = Math.abs(c.UR - targetUR) + Math.abs(c.SSR - targetSSR) + Math.abs(c.SR - targetSR);
    const roundness = (urCut % 5 === 0 ? 0 : 1) + (ssrCut % 5 === 0 ? 0 : 1);
    candidates.push({ ssrCut, urCut, ...c, err, roundness });
  }
}
candidates.sort((a, b) => a.err - b.err || a.roundness - b.roundness || a.urCut - b.urCut || a.ssrCut - b.ssrCut);

// Prefer round-ish fixed thresholds near target mix.
const preferred = [
  { ssrCut: 275, urCut: 370, label: '主推：避开274四人同分' },
  { ssrCut: 274, urCut: 370, label: '最接近60/30/10' },
  { ssrCut: 274, urCut: 369, label: 'Serena进UR' },
  { ssrCut: 270, urCut: 370, label: 'SSR略宽' },
  { ssrCut: 280, urCut: 370, label: 'SSR略严' },
  { ssrCut: 275, urCut: 375, label: 'UR略严' },
];

const preferredEval = preferred.map((p) => ({
  ...p,
  ...countMix(rows, p.ssrCut, p.urCut),
  note: p.label,
}));

const scoreFreq = {};
for (const s of scores) scoreFreq[s] = (scoreFreq[s] || 0) + 1;
const ties = Object.entries(scoreFreq)
  .filter(([, n]) => n > 1)
  .map(([score, n]) => ({ score: Number(score), n }))
  .sort((a, b) => b.n - a.n || b.score - a.score);

// Primary: SSR>=275 / UR>=370.
// Rationale: closest clean fixed cut that keeps UR at ~10%, avoids the awkward
// 4-way tie at 274 (Lady Gaga / Peterson / Žižek / Lily Phillips), and leaves
// Serena (369) just below UR while Rihanna (374) stays UR.
const recommended = {
  ssrCut: 275,
  urCut: 370,
  ...countMix(rows, 275, 370),
  err: Math.abs(countMix(rows, 275, 370).UR - targetUR)
    + Math.abs(countMix(rows, 275, 370).SSR - targetSSR)
    + Math.abs(countMix(rows, 275, 370).SR - targetSR),
  closestAlt: candidates[0],
};

for (const r of rows) {
  r.recommendedTier = classify(r.score, recommended.ssrCut, recommended.urCut);
}

const byTier = { UR: [], SSR: [], SR: [] };
for (const r of rows) byTier[r.recommendedTier].push(r);

const csvEscape = (v) => {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

const csvHeader = [
  'rank', 'id', 'name', 'category', 'occupation', 'score', 'x',
  'currentTier', 'recommendedTier',
  'body', 'mind', 'happiness', 'fame', 'looks', 'luck',
  'talentRank1', 'talentRank2', 'talentRank3',
  'talent1', 'talent2', 'talent3',
];
const csvLines = [csvHeader.join(',')];
for (const r of rows) {
  csvLines.push(csvHeader.map((k) => csvEscape(r[k])).join(','));
}

const csvPath = path.join(root, 'rarity-analysis.csv');
fs.writeFileSync(csvPath, csvLines.join('\n') + '\n');

const categoryMix = {};
for (const r of rows) {
  categoryMix[r.category] ??= { SR: 0, SSR: 0, UR: 0, total: 0 };
  categoryMix[r.category][r.recommendedTier]++;
  categoryMix[r.category].total++;
}

const boundaryPeople = {
  urFloor: rows.filter((r) => r.score === byTier.UR.at(-1)?.score),
  urCeilNext: rows.filter((r) => r.score === byTier.SSR[0]?.score),
  ssrFloor: rows.filter((r) => r.score === byTier.SSR.at(-1)?.score),
  ssrCeilNext: rows.filter((r) => r.score === byTier.SR[0]?.score),
};

const report = `# FunnyGuys 稀有度平衡分析报告

生成时间：${new Date().toISOString().slice(0, 10)}

## 1. 现状

按当前游戏公式复算全部 **${rows.length}** 位精选人物：

| 指标 | 数值 |
| --- | ---: |
| 人数 | ${rows.length} |
| 最低分 | ${Math.min(...scores)} |
| 最高分 | ${Math.max(...scores)} |
| 平均分 | ${mean.toFixed(2)} |
| 当前阈值下 SR / SSR / UR | ${currentCounts.SR} / ${currentCounts.SSR} / ${currentCounts.UR} |

旧阈值（综合分 SR≥120 / SSR≥140 / UR≥160，或等价的 \`tierForX\`）已失效：最低分 ${Math.min(...scores)} 已高于 UR 线 160，因此 **90 人全部判为 UR**。

## 2. 分位数

| 分位 | 分数 |
| --- | ---: |
| P10 | ${percentiles.P10.toFixed(2)} |
| P25 | ${percentiles.P25.toFixed(2)} |
| P50 | ${percentiles.P50.toFixed(2)} |
| P60 | ${percentiles.P60.toFixed(2)} |
| P75 | ${percentiles.P75.toFixed(2)} |
| P90 | ${percentiles.P90.toFixed(2)} |
| P95 | ${percentiles.P95.toFixed(2)} |

## 3. 分布（每 10 分一档）

| 分数区间 | 人数 |
| --- | ---: |
${Object.keys(bins).map(Number).sort((a, b) => a - b).map((k) => `| ${k}-${k + 9} | ${bins[k]} |`).join('\n')}

观察：分数大致落在 **179–404**，中位约 **${percentiles.P50.toFixed(0)}**，上半区拉得较长；并非完全均匀，但中间段（约 230–300）人数最多。

## 4. 目标比例与阈值搜索

参考比例：**SR 60% / SSR 30% / UR 10%** → 目标约 **54 / 27 / 9**。

按名次边界：

- 第 9 名分数 = **${urHigh}**，第 10 名 = **${urLow}**
- 第 36 名分数 = **${ssrHigh}**，第 37 名 = **${ssrLow}**

因此若用固定分数线并尽量贴近该比例：

- UR：\`score >= ${urLow + 1}\` 附近
- SSR：\`score >= ${ssrLow + 1}\` 附近（且 < UR 线）
- SR：其余（精选人物仍不低于 SR）

## 5. 推荐固定阈值

**主推：SSR ≥ 275，UR ≥ 370**

在该阈值下人数：

| 稀有度 | 人数 | 占比 | 目标 |
| --- | ---: | ---: | ---: |
| SR | ${recommended.SR} | ${((recommended.SR / rows.length) * 100).toFixed(1)}% | 60% |
| SSR | ${recommended.SSR} | ${((recommended.SSR / rows.length) * 100).toFixed(1)}% | 30% |
| UR | ${recommended.UR} | ${((recommended.UR / rows.length) * 100).toFixed(1)}% | 10% |

选择理由：

1. UR 正好 9 人（10%），与目标一致。
2. 避开 **274 分四人同分**（Lady Gaga / Jordan Peterson / Slavoj Žižek / Lily Phillips），避免“同分却被迫整组进 SSR”。
3. UR 边界干净：Rihanna(374) 进 UR，Serena Williams(369) 留 SSR，分数间隔 5 分，比卡在 369 更稳。
4. 固定分数线，后续加人只需复用同一公式，不必按百分位重切。

备选方案：

${preferredEval.map((p) => `- SSR≥${p.ssrCut} / UR≥${p.urCut} → SR ${p.SR} / SSR ${p.SSR} / UR ${p.UR}（${p.label}）`).join('\n')}

## 6. 推荐阈值下完整名单

### UR（${byTier.UR.length}）

${byTier.UR.map((r) => `- ${r.score}｜${r.name}（${r.category}）`).join('\n')}

### SSR（${byTier.SSR.length}）

${byTier.SSR.map((r) => `- ${r.score}｜${r.name}（${r.category}）`).join('\n')}

### SR（${byTier.SR.length}）

${byTier.SR.map((r) => `- ${r.score}｜${r.name}（${r.category}）`).join('\n')}

## 7. 边界人物合理性

- **UR 末位**：${boundaryPeople.urFloor.map((r) => `${r.name}(${r.score})`).join('、') || '无'}
- **SSR 首位**：${boundaryPeople.urCeilNext.map((r) => `${r.name}(${r.score})`).join('、') || '无'}
- **SSR 末位**：${boundaryPeople.ssrFloor.map((r) => `${r.name}(${r.score})`).join('、') || '无'}
- **SR 首位**：${boundaryPeople.ssrCeilNext.map((r) => `${r.name}(${r.score})`).join('、') || '无'}

边界判断：

- UR 线合理：顶级运动员/全球流行巨星集中在顶部；Serena 与 Rihanna 只差 5 分，把线放在 370 比放在 369 更不易抖动。
- SSR/SR 线：275 让 Shakira(275) 压线进 SSR；274 四人同分整体落 SR，比强行拆开或整组抬进 SSR 更干净。
- 需注意的“公式副作用”：Sophie Rain(334)、Gattouz0(323) 因天赋排名极高而进入 SSR 中上段，高于部分企业家；这是当前公式 + 现有数值的结果，本轮不改属性/天赋。
- 类别倾斜：athlete 无人落 SR（全员 SSR/UR）；entertainer / pstar 大量落 SR。这符合当前数值结构，若以后要类别内更均衡，应调人物数值而非改阈值逻辑。

同分热点：${ties.length ? ties.slice(0, 8).map((t) => `${t.score}分×${t.n}`).join('；') : '无显著同分'}。

按类别分布（主推阈值）：

| 类别 | SR | SSR | UR | 合计 |
| --- | ---: | ---: | ---: | ---: |
${Object.entries(categoryMix).map(([k, v]) => `| ${k} | ${v.SR} | ${v.SSR} | ${v.UR} | ${v.total} |`).join('\n')}

## 8. 结论（待你拍板）

1. 当前公式下精选卡综合分已整体抬到 **~180–400**，旧 140/160 线不可再用。
2. 建议采用固定分数阈值，而不是每次按百分位重切。
3. **本轮主推：SSR = 275，UR = 370**（SR = 未达 SSR 的精选人物；比例约 63% / 27% / 10%）。
4. 若更看重贴齐 60/30/10，可选备选 **SSR = 274，UR = 370**（53 / 28 / 9），但会把 274 分四人整组抬进 SSR。
5. 详细逐人数据见 \`rarity-analysis.csv\`。

> 本报告只做分析，未修改 \`index.html\` 与正式人物数据。
`;

const reportPath = path.join(root, 'docs/rarity-analysis-report.md');
fs.writeFileSync(reportPath, report);

const meta = {
  count: rows.length,
  min: Math.min(...scores),
  max: Math.max(...scores),
  mean,
  percentiles,
  currentCounts,
  recommended,
  preferredEval,
  candidates: candidates.slice(0, 20),
  ties,
  tierXThresholdsAsScore: {
    R: 100,
    SR: 120,
    SSR: 140,
    UR: 160,
  },
};
fs.writeFileSync(path.join(root, 'scripts/rarity-analysis-meta.json'), JSON.stringify(meta, null, 2));

console.log(JSON.stringify({
  summary: meta,
  top10: rows.slice(0, 10).map((r) => ({ rank: r.rank, score: r.score, name: r.name, category: r.category })),
  bottom10: rows.slice(-10).map((r) => ({ rank: r.rank, score: r.score, name: r.name, category: r.category })),
  csvPath,
  reportPath,
}, null, 2));
