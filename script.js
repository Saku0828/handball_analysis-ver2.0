const radii = [80, 150, 220];
const centerRatioY = 0.75;

// チーム別データ
const shotCounts = [
  Array.from({ length: 3 }, () => Array(6).fill(0)),
  Array.from({ length: 3 }, () => Array(6).fill(0))
];

const xGSums = [
  Array.from({ length: 3 }, () => Array(6).fill(0)),
  Array.from({ length: 3 }, () => Array(6).fill(0))
];

let scores = [0, 0];
let xGs = [0, 0];
let xGTable = {};

// CSV読み込み
async function loadXGTable() {
  const res = await fetch("xg_table.csv");
  const text = await res.text();
  const lines = text.trim().split("\n");
  lines.shift();

  lines.forEach(line => {
    const [d, a, c, f, p] = line.split(",");
    xGTable[`${d}_${a}_${c}_${f}`] = parseFloat(p);
  });

  drawAll();
}
loadXGTable();

// シュート追加
function addShot() {
  const team = +document.getElementById("team").value;
  const d = +document.getElementById("distance").value - 1;
  const a = +document.getElementById("angle").value - 1;
  const c = document.getElementById("course").value;
  const f = document.getElementById("free").value;
  const goal = +document.getElementById("goal").value;

  const key = `${d + 1}_${a + 1}_${c}_${f}`;
  const xg = xGTable[key] ?? 0;

  shotCounts[team][d][a]++;
  xGSums[team][d][a] += xg;
  scores[team] += goal;
  xGs[team] += xg;

  updateBoard();
  drawAll();
}

// 描画まとめ
function drawAll() {
  drawHeatmap(
    document.getElementById("heatCountA").getContext("2d"),
    shotCounts[0]
  );
  drawHeatmap(
    document.getElementById("heatCountB").getContext("2d"),
    shotCounts[1]
  );
  drawHeatmap(
    document.getElementById("heatXGA").getContext("2d"),
    xGSums[0]
  );
  drawHeatmap(
    document.getElementById("heatXGB").getContext("2d"),
    xGSums[1]
  );
}

// ヒートマップ描画（共通）
function drawHeatmap(ctx, values) {
  const canvas = ctx.canvas;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const cx = canvas.width / 2;
  const cy = canvas.height * centerRatioY;

  const max = Math.max(...values.flat(), 1);

  for (let d = 0; d < 3; d++) {
    for (let a = 0; a < 6; a++) {
      const val = values[d][a];
      if (val === 0) continue;

      const alpha = val / max;
      ctx.fillStyle = `rgba(255,0,0,${alpha})`;

      const start = Math.PI + a * Math.PI / 6;
      const end = start + Math.PI / 6;

      const rInner = d === 0 ? 0 : radii[d - 1];
      const rOuter = radii[d];

      ctx.beginPath();
      ctx.arc(cx, cy, rOuter, start, end);
      ctx.arc(cx, cy, rInner, end, start, true);
      ctx.closePath();
      ctx.fill();
    }
  }

  // 枠線
  ctx.strokeStyle = "#444";
  radii.forEach(r => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI, 2 * Math.PI);
    ctx.stroke();
  });
}

// スコア更新
function updateBoard() {
  document.getElementById("scoreA").textContent = scores[0];
  document.getElementById("scoreB").textContent = scores[1];
  document.getElementById("xgA").textContent = xGs[0].toFixed(2);
  document.getElementById("xgB").textContent = xGs[1].toFixed(2);
  document.getElementById("xgDiff").textContent =
    (xGs[0] - xGs[1]).toFixed(2);
}
