import { useEffect, useRef } from "react";

/*
  Butterflies — point-cloud butterflies drifting all over the page,
  evenly spread out (one grid cell each).

  1. Wings
     A forewing and a hindwing are written down as outlines. Random points
     are kept only if they fall inside, so each wing is a cloud of points
     in its real shape. Points near the body are brighter.

  2. Flight
     The wings rise and fall on each butterfly's own beat. The body dips a
     little as the wings come down, faces its back toward you so the wings
     read clearly, and leans into a turn.
*/

// ---------- 1. Wings ----------

// Right-side outlines in body units. Body runs along y (head at negative y).
const FOREWING = [
  [0.04, -0.12], [0.3, -0.7], [0.62, -0.98], [0.95, -0.92],
  [1.05, -0.62], [0.88, -0.3], [0.55, -0.08], [0.1, 0.0],
];
const HINDWING = [
  [0.06, 0.02], [0.5, 0.0], [0.82, 0.22], [0.8, 0.55],
  [0.55, 0.85], [0.28, 0.88], [0.1, 0.55], [0.04, 0.2],
];

function inside([x, y], poly) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

// Keep random points only if they land inside the outline.
function sampleWing(poly, count) {
  const xs = poly.map((p) => p[0]);
  const ys = poly.map((p) => p[1]);
  const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
  const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
  const pts = [];
  while (pts.length < count) {
    const p = [x0 + Math.random() * (x1 - x0), y0 + Math.random() * (y1 - y0)];
    if (!inside(p, poly)) continue;
    // Brighter near the body.
    const d = Math.hypot(p[0], p[1] * 0.8);
    pts.push({ x: p[0], y: p[1], b: Math.max(0.25, 1 - d * 0.7) });
  }
  return pts;
}

function makeWings(density) {
  const wing = [...sampleWing(FOREWING, density), ...sampleWing(HINDWING, Math.round(density * 0.7))];
  const body = [];
  for (let i = 0; i < 26; i++) body.push({ x: (Math.random() - 0.5) * 0.04, y: -0.32 + (i / 25) * 0.82, b: 1 });
  return { wing, body };
}

// ---------- 2. Flight ----------

// The screen is split into a grid with one cell per butterfly. Each
// butterfly wanders freely but is gently pulled back toward its own cell,
// so the flock stays evenly spread over the whole page.
function homes(count, w, h) {
  const cols = Math.max(1, Math.round(Math.sqrt((count * w) / Math.max(h, 1))));
  const rows = Math.ceil(count / cols);
  const cw = w / cols;
  const ch = h / rows;
  const out = [];
  for (let i = 0; i < count; i++) {
    const r = Math.floor(i / cols);
    // Centre a short last row so it doesn't bunch to one side.
    const inRow = r === rows - 1 ? count - r * cols : cols;
    const rw = w / inRow;
    const c = i - r * cols;
    out.push({ x: rw * (c + 0.5), y: ch * (r + 0.5), rx: cw * 0.45, ry: ch * 0.45 });
  }
  return out;
}

function makeButterfly(home, density) {
  return {
    ...makeWings(density),
    home,
    x: home.x + (Math.random() - 0.5) * home.rx,
    y: home.y + (Math.random() - 0.5) * home.ry,
    size: 14 + Math.random() * 14,
    heading: Math.random() * Math.PI * 2,
    speed: 22 + Math.random() * 22, // px per second
    beat: 5 + Math.random() * 4,    // flaps per second, each its own
    phase: Math.random() * Math.PI * 2,
    seed: Math.random() * 1000,
    hue: Math.random(),
  };
}

function step(bf, t, dt, w, h) {
  // Wandering heading from a few slow sines; turn rate drives the lean.
  const s = bf.seed;
  let turn = 0.9 * Math.sin(t * 0.7 + s) + 0.5 * Math.sin(t * 1.9 + s * 2.3);
  // Drift back toward its own cell once it strays too far.
  const dx = (bf.x - bf.home.x) / bf.home.rx;
  const dy = (bf.y - bf.home.y) / bf.home.ry;
  const away = Math.hypot(dx, dy);
  if (away > 1) {
    const want = Math.atan2(-dx, dy); // heading that points back home
    const diff = Math.atan2(Math.sin(want - bf.heading), Math.cos(want - bf.heading));
    turn += diff * Math.min(3, 1.5 * away);
  }
  bf.heading += turn * dt;
  bf.turn = turn;
  bf.x += Math.sin(bf.heading) * bf.speed * dt;
  bf.y -= Math.cos(bf.heading) * bf.speed * dt;
  bf.x = Math.max(10, Math.min(w - 10, bf.x));
  bf.y = Math.max(10, Math.min(h - 10, bf.y));
}

function draw(ctx, bf, t, colors) {
  const flapT = t * bf.beat * Math.PI * 2 + bf.phase;
  const open = Math.sin(flapT);              // +1 wings up, -1 wings down
  const flap = 0.15 + 0.55 * (open + 1);     // radians lifted off the flat plane
  const lean = Math.max(-0.6, Math.min(0.6, bf.turn * 0.45));
  const dip = -Math.cos(flapT) * 0.06;       // dips while the wings come down

  const cosH = Math.cos(bf.heading);
  const sinH = Math.sin(bf.heading);
  const size = bf.size * (1 - dip);
  const ox = bf.x;
  const oy = bf.y + dip * bf.size * 2;
  const color = colors[Math.floor(bf.hue * colors.length) % colors.length];
  ctx.fillStyle = color;

  const plot = (X, Y, Z, b) => {
    const p = 3 / (3 - Z);                   // simple perspective, back faces viewer
    const px = X * p * size;
    const py = Y * p * size;
    ctx.globalAlpha = b;
    ctx.fillRect(ox + px * cosH - py * sinH, oy + px * sinH + py * cosH, 1.4, 1.4);
  };

  for (const side of [1, -1]) {
    const a = flap + side * lean;            // lean into the turn
    const c = Math.cos(a);
    const sn = Math.sin(a);
    for (const pt of bf.wing) plot(side * pt.x * c, pt.y, pt.x * sn, pt.b * 0.85);
  }
  for (const pt of bf.body) plot(pt.x, pt.y, 0.05, pt.b);
}

// ---------- React wrapper ----------

export default function Butterflies({
  count = 12,
  density = 260,
  colors = ["#c084fc", "#a855f7", "#d8b4fe"],
  className = "absolute inset-0 h-full w-full",
}) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0, last = performance.now();

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const spots = homes(count, w, h);
    const flock = spots.map((home) => makeButterfly(home, density));
    const onResize = () => {
      resize();
      homes(count, w, h).forEach((home, i) => (flock[i].home = home));
    };
    window.addEventListener("resize", onResize);

    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      ctx.clearRect(0, 0, w, h);
      for (const bf of flock) {
        if (!still) step(bf, t, dt, w, h);
        else bf.turn = 0;
        draw(ctx, bf, still ? 0 : t, colors);
      }
      ctx.globalAlpha = 1;
      if (!still) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [count, density, colors.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <canvas ref={ref} aria-hidden="true" className={className} />
  );
}
