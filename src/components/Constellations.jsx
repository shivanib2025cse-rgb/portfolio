import { useEffect, useRef } from "react";
import { addSkyTarget, glowLevel } from "./skyClicks";

/*
  Real constellations in the background.
  Star positions are the familiar shapes, scaled into a 0..1 box
  (x to the right, y downwards). Lines join the stars the usual way.
  The sky drifts a little as you scroll, stars twinkle, and a
  constellation glows and shows its name when the cursor is near it.
*/

const SKY = [
  {
    name: "Ursa Major",
    stars: [
      [0.78, 0.3], [0.8, 0.58], [0.6, 0.66], [0.57, 0.42],
      [0.4, 0.38], [0.24, 0.32], [0.06, 0.44],
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]],
    bright: [0, 1, 5],
  },
  {
    name: "Cassiopeia",
    stars: [[0, 0.3], [0.25, 0.75], [0.5, 0.45], [0.75, 0.8], [1, 0.2]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4]],
    bright: [2],
  },
  {
    name: "Orion",
    stars: [
      [0.48, 0.02], [0.25, 0.16], [0.72, 0.2], [0.41, 0.52],
      [0.5, 0.49], [0.59, 0.46], [0.3, 0.88], [0.8, 0.82],
    ],
    lines: [[0, 1], [0, 2], [1, 3], [2, 5], [3, 4], [4, 5], [3, 6], [5, 7]],
    bright: [1, 7],
  },
  {
    name: "Cygnus",
    stars: [[0.5, 0.02], [0.5, 0.4], [0.5, 0.98], [0.12, 0.52], [0.88, 0.28]],
    lines: [[0, 1], [1, 2], [3, 1], [1, 4]],
    bright: [0],
  },
  {
    name: "Leo",
    stars: [
      [0.14, 0.78], [0.17, 0.52], [0.25, 0.3], [0.2, 0.12],
      [0.06, 0.05], [0.68, 0.38], [0.96, 0.6], [0.66, 0.7],
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6], [6, 7], [7, 0]],
    bright: [0, 6],
  },
  {
    name: "Lyra",
    stars: [[0.3, 0.05], [0.45, 0.35], [0.78, 0.42], [0.72, 0.95], [0.4, 0.88]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 1]],
    bright: [0],
  },
  {
    name: "Scorpius",
    stars: [
      [0.98, 0.06], [0.9, 0.2], [0.95, 0.36], [0.66, 0.34], [0.56, 0.46],
      [0.5, 0.62], [0.46, 0.8], [0.34, 0.94], [0.18, 0.96], [0.06, 0.84],
      [0.12, 0.7],
    ],
    lines: [
      [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
      [8, 9], [9, 10],
    ],
    bright: [3],
  },
];

// Where each constellation sits on screen: centre x, centre y (0..1 of the
// viewport) and size (fraction of the shorter screen side).
const LAYOUT_WIDE = [
  { i: 0, x: 0.8, y: 0.17, s: 0.3 }, // Ursa Major, top right
  { i: 1, x: 0.17, y: 0.13, s: 0.2 }, // Cassiopeia, top left
  { i: 2, x: 0.9, y: 0.62, s: 0.28 }, // Orion, right
  { i: 3, x: 0.06, y: 0.55, s: 0.22 }, // Cygnus, left edge
  { i: 4, x: 0.62, y: 0.88, s: 0.26 }, // Leo, bottom
  { i: 5, x: 0.45, y: 0.12, s: 0.13 }, // Lyra, top middle
  { i: 6, x: 0.22, y: 0.86, s: 0.24 }, // Scorpius, bottom left
];
const LAYOUT_NARROW = [
  { i: 0, x: 0.7, y: 0.1, s: 0.45 },
  { i: 2, x: 0.78, y: 0.55, s: 0.42 },
  { i: 1, x: 0.25, y: 0.82, s: 0.32 },
];

const VIOLET = "167, 139, 250"; // #a78bfa
const LINE = "139, 92, 246"; // #8b5cf6
const LABEL = "196, 181, 253"; // #c4b5fd

export default function Constellations() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;
    let placed = [];
    let frame;
    const start = performance.now();
    const mouse = { x: -9999, y: -9999 };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const unit = Math.min(width, height);
      const layout = width < 768 ? LAYOUT_NARROW : LAYOUT_WIDE;
      placed = layout.map(({ i, x, y, s }) => {
        const c = SKY[i];
        const size = s * unit;
        return {
          ...c,
          cx: x * width,
          cy: y * height,
          size,
          glow: 0,
          // each star gets its own twinkle speed and offset
          tw: c.stars.map(() => [1 + Math.random() * 2, Math.random() * 6]),
          // when each star last shattered, and its flying fragments
          broken: c.stars.map(() => ({ at: -10, shards: [] })),
        };
      });
    };

    // Vertical centre after scrolling; wraps so the sky never runs out
    const centreY = (c, drift) => {
      const span = height + c.size;
      const y = (c.cy - drift + c.size / 2) % span;
      return (y < 0 ? y + span : y) - c.size / 2;
    };

    const point = (c, [sx, sy], cy) => [
      c.cx + (sx - 0.5) * c.size,
      cy + (sy - 0.5) * c.size,
    ];

    const draw = (now) => {
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, width, height);
      // The sky moves a little slower than the page when scrolling
      const drift = window.scrollY * 0.03;

      for (const c of placed) {
        const cy = centreY(c, drift);
        const pts = c.stars.map((s) => point(c, s, cy));

        // Glow when the cursor is near the constellation
        const near =
          Math.hypot(mouse.x - c.cx, mouse.y - cy) < c.size * 0.7;
        c.glow += ((near ? 1 : 0) - c.glow) * 0.08;
        // Fully lit up for a moment after it is clicked
        const f = glowLevel(c.clickedAt, now);
        c.pts = pts;
        c.cyNow = cy;

        // Lines draw in over the first two seconds
        const reveal = reduceMotion ? 1 : Math.min(1, t / 2);
        ctx.lineWidth = 1 + 1.2 * f;
        ctx.strokeStyle = `rgba(${LINE}, ${Math.min(1, 0.22 + 0.4 * c.glow + 0.5 * f)})`;
        if (f > 0) {
          ctx.shadowColor = `rgba(${VIOLET}, ${0.9 * f})`;
          ctx.shadowBlur = 12 * f;
        }
        ctx.beginPath();
        for (const [a, b] of c.lines) {
          const [x1, y1] = pts[a];
          const [x2, y2] = pts[b];
          ctx.moveTo(x1, y1);
          ctx.lineTo(x1 + (x2 - x1) * reveal, y1 + (y2 - y1) * reveal);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Stars
        pts.forEach(([x, y], k) => {
          const [speed, offset] = c.tw[k];
          const twinkle = reduceMotion ? 1 : 0.65 + 0.35 * Math.sin(t * speed + offset);
          const big = c.bright.includes(k);
          let r = (big ? 2.2 : 1.5) + c.glow * 0.6 + f * 1.6;

          // Shatter: the cursor touching a star breaks it into fragments,
          // which fly out and fade; the star then grows back
          const b = c.broken[k];
          const since = t - b.at;
          if (!reduceMotion && since > 2.6 && Math.hypot(mouse.x - x, mouse.y - y) < 16) {
            b.at = t;
            b.shards = Array.from({ length: 7 }, (_, i) => {
              const a = (i / 7) * Math.PI * 2 + Math.random() * 0.6;
              return { a, dist: 18 + Math.random() * 22, rot: Math.random() * 3, len: 3 + Math.random() * 4 };
            });
          }
          if (since < 1.4) {
            const e = since / 1.4;
            const out = 1 - Math.pow(1 - e, 3); // fast out, then slow
            ctx.lineWidth = 1.2;
            for (const sh of b.shards) {
              const sx = x + Math.cos(sh.a) * sh.dist * out;
              const sy = y + Math.sin(sh.a) * sh.dist * out;
              const ang = sh.a + sh.rot * e;
              ctx.strokeStyle = `rgba(${VIOLET}, ${0.85 * (1 - e)})`;
              ctx.beginPath();
              ctx.moveTo(sx - Math.cos(ang) * sh.len / 2, sy - Math.sin(ang) * sh.len / 2);
              ctx.lineTo(sx + Math.cos(ang) * sh.len / 2, sy + Math.sin(ang) * sh.len / 2);
              ctx.stroke();
            }
            return; // the star itself is gone for now
          }
          if (since < 2.2) r *= (since - 1.4) / 0.8; // reforming
          // soft halo
          ctx.beginPath();
          ctx.arc(x, y, r * (3.2 + 2 * f), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${VIOLET}, ${(0.06 + 0.1 * c.glow + 0.3 * f) * twinkle})`;
          ctx.fill();
          // core
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fillStyle = f > 0.3
            ? `rgba(245, 243, 255, ${Math.min(1, 0.6 + 0.4 * f)})`
            : `rgba(${VIOLET}, ${(0.55 + 0.4 * c.glow) * twinkle})`;
          ctx.fill();
        });

        // Name, faint until the cursor comes close
        const lowest = Math.max(...pts.map((p) => p[1]));
        ctx.font = '500 10px "Space Grotesk", system-ui, sans-serif';
        ctx.textAlign = "center";
        ctx.fillStyle = `rgba(${LABEL}, ${Math.min(1, 0.18 + 0.6 * c.glow + 0.8 * f)})`;
        ctx.fillText(c.name.toUpperCase().split("").join(" "), c.cx, lowest + 18);
      }

      if (!reduceMotion) frame = requestAnimationFrame(draw);
    };

    const onMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    const redraw = () => draw(performance.now());

    // Click a constellation (on or near its stars) to light it up fully
    const removeTarget = addSkyTarget({
      priority: 3,
      hit: (x, y) => {
        let best = null;
        for (const c of placed) {
          if (!c.pts) continue;
          let d = Math.min(...c.pts.map(([px, py]) => Math.hypot(x - px, y - py)));
          const inside = Math.hypot(x - c.cx, y - c.cyNow) < c.size * 0.45;
          if (d > 28 && !inside) continue;
          if (inside) d = Math.min(d, 28);
          if (!best || d < best.d) best = { c, d };
        }
        if (!best) return null;
        lastHit = best.c;
        return best.d;
      },
      glow: (n) => {
        if (lastHit) lastHit.clickedAt = n;
        if (reduceMotion) redraw();
      },
    });
    let lastHit = null;

    resize();
    window.addEventListener("resize", resize);
    if (reduceMotion) {
      redraw();
      window.addEventListener("scroll", redraw, { passive: true });
      window.addEventListener("resize", redraw);
    } else {
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseleave", onLeave);
      frame = requestAnimationFrame(draw);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("scroll", redraw);
      window.removeEventListener("resize", redraw);
      removeTarget();
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />;
}
