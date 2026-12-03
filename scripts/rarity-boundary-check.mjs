import fs from 'fs';

const lines = fs.readFileSync('rarity-analysis.csv', 'utf8').trim().split(/\r?\n/).slice(1);
function parse(line) {
  const p = [];
  let cur = '';
  let q = false;
  for (const c of line) {
    if (c === '"') {
      q = !q;
      continue;
    }
    if (c === ',' && !q) {
      p.push(cur);
      cur = '';
      continue;
    }
    cur += c;
  }
  p.push(cur);
  return {
    rank: +p[0],
    name: p[2],
    cat: p[3],
    score: +p[5],
  };
}
const rows = lines.map(parse);

function classify(score, ssr, ur) {
  if (score >= ur) return 'UR';
  if (score >= ssr) return 'SSR';
  return 'SR';
}

function summarize(ssrCut, urCut) {
  const labeled = rows.map((r) => ({ ...r, t: classify(r.score, ssrCut, urCut) }));
  const c = { SR: 0, SSR: 0, UR: 0 };
  for (const r of labeled) c[r.t]++;
  const urList = labeled.filter((r) => r.t === 'UR');
  const ssrList = labeled.filter((r) => r.t === 'SSR');
  const srList = labeled.filter((r) => r.t === 'SR');
  const by = {};
  for (const r of labeled) {
    by[r.cat] ??= { SR: 0, SSR: 0, UR: 0 };
    by[r.cat][r.t]++;
  }
  return {
    cuts: { ssr: ssrCut, ur: urCut },
    counts: c,
    urTail: urList.slice(-3),
    ssrHead: ssrList.slice(0, 3),
    ssrTail: ssrList.slice(-5),
    srHead: srList.slice(0, 5),
    around274: labeled.filter((r) => r.score >= 270 && r.score <= 280),
    around370: labeled.filter((r) => r.score >= 360 && r.score <= 380),
    byCategory: by,
  };
}

const options = [
  [274, 370],
  [275, 370],
  [270, 370],
  [275, 375],
  [280, 370],
  [274, 369],
];

const out = Object.fromEntries(options.map(([a, b]) => [`SSR${a}_UR${b}`, summarize(a, b)]));
fs.writeFileSync('scripts/rarity-boundary-check.json', JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
