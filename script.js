const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");

let width, height;

function resize() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
}
window.addEventListener("resize", resize);
resize();

// ---------------- CONFIG ----------------
const heartPointsCount = 1000;
const heartPointCount = 200;
const traceCount = 50;

const config = {
  traceK: 0.4,
  timeDelta: 0.01
};

// ---------------- HELPERS ----------------
const rand = Math.random;

// Heart parametric equation
function heart(t) {
  return {
    x: 16 * Math.pow(Math.sin(t), 3),
    y:
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t)
  };
}

// Precompute heart points
let heartPoints = [];
for (let i = 0; i < heartPointCount; i++) {
  let t = (Math.PI * 2 * i) / heartPointCount;
  let p = heart(t);
  heartPoints.push({
    x: width / 2 + p.x * 20,
    y: height / 2 - p.y * 20
  });
}

// ---------------- PARTICLES ----------------
let e = [];

for (let i = 0; i < heartPointsCount; i++) {
  let x = rand() * width;
  let y = rand() * height;

  e[i] = {
    x,
    y,
    vx: 0,
    vy: 0,
    R: 2,
    speed: rand() + 5,
    q: ~~(rand() * heartPointCount),
    D: i % 2 ? 1 : -1,
    force: 0.2 * rand() + 0.7,
    f: `hsla(0,${~~(40 * rand() + 60)}%,${~~(
      60 * rand() + 20
    )}%,0.3)`,
    trace: []
  };

  for (let k = 0; k < traceCount; k++) {
    e[i].trace.push({ x, y });
  }
}

// ---------------- ANIMATION ----------------
function loop() {
  ctx.clearRect(0, 0, width, height);

  for (let i = 0; i < e.length; i++) {
    let p = e[i];
    let hp = heartPoints[p.q];

    let dx = hp.x - p.x;
    let dy = hp.y - p.y;

    p.vx += dx * p.force * config.timeDelta;
    p.vy += dy * p.force * config.timeDelta;

    p.x += p.vx;
    p.y += p.vy;

    p.vx *= 0.9;
    p.vy *= 0.9;

    // Trace
    p.trace.pop();
    p.trace.unshift({ x: p.x, y: p.y });

    ctx.beginPath();
    for (let k = 0; k < p.trace.length; k++) {
      let t = p.trace[k];
      ctx.lineTo(t.x, t.y);
    }
    ctx.strokeStyle = p.f;
    ctx.stroke();

    p.q += p.D;
    if (p.q >= heartPointCount) p.q = 0;
    if (p.q < 0) p.q = heartPointCount - 1;
  }

  requestAnimationFrame(loop);
}

loop();
