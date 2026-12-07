import { useEffect, useRef } from "react";
import { addSkyTarget, glowLevel } from "./skyClicks";

/*
  Aurora borealis: three curtains of light along the top of the sky.
  Each curtain is made of thin vertical rays whose bottom edge follows a
  slowly waving line; their height, brightness and colour drift over time.
  It is drawn on a small off-screen canvas and stretched to full size,
  which softens it into a glow and keeps it fast.
*/

const SCALE = 4; // draw at a quarter size, then stretch

const COLORS = {
  green: [52, 211, 153],
  teal: [45, 212, 191],
  violet: [167, 139, 250],
  pink: [244, 114, 182],
};

// Each curtain: where it sits (fraction of the screen height), how tall it
// is, how strongly it waves, its two colours and its overall strength
const CURTAINS = [
  { y: 0.3, h: 0.24, wave: 0.05, speed: 0.12, colors: ["green", "teal"], alpha: 0.7, seed: 1 },
  { y: 0.22, h: 0.2, wave: 0.04, speed: 0.09, colors: ["teal", "violet"], alpha: 0.58, seed: 2.7 },
  { y: 0.38, h: 0.16, wave: 0.035, speed: 0.15, colors: ["violet", "pink"], alpha: 0.46, seed: 4.3 },
];

// A vertical strip of light: bright at the bottom edge, fading upwards,
// with a little glow just below the edge
function makeRay([r, g, b]) {
  const c = document.createElement("canvas");
  c.width = 1;
  c.height = 128;
  const g2 = c.getContext("2d");
  const grad = g2.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, `rgba(${r},${g},${b},0)`);
  grad.addColorStop(0.55, `rgba(${r},${g},${b},0.25)`);
  grad.addColorStop(0.85, `rgba(${r},${g},${b},0.85)`);
  grad.addColorStop(0.92, `rgba(${r},${g},${b},1)`);
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
  g2.fillStyle = grad;
  g2.fillRect(0, 0, 1, 128);
  return c;
}

export default function AuroraBorealis() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const rays = Object.fromEntries(
      Object.entries(COLORS).map(([name, rgb]) => [name, makeRay(rgb)])
    );
    const off = document.createElement("canvas");
    const octx = off.getContext("2d");

    let width = 0;
    let height = 0;
    let frame;
    let lastDraw = 0;
    let clickedAt = null; // when the aurora was last clicked
    const start = performance.now();

    // The visible canvas is only a quarter of the screen size; the browser
    // stretches it to full size, which is both soft and cheap
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      off.width = Math.ceil(width / SCALE);
      off.height = Math.ceil(height / SCALE);
      canvas.width = off.width;
      canvas.height = off.height;
    };

    const draw = (now) => {
      // the aurora moves slowly, so 30 updates a second are plenty
      if (!reduceMotion && now - lastDraw < 32) {
        frame = requestAnimationFrame(draw);
        return;
      }
      lastDraw = now;
      const t = reduceMotion ? 20 : (now - start) / 1000;
      // brightens gently when clicked: an eased swell, no sudden flash
      const g = glowLevel(clickedAt, now);
      const boost = 1 + 0.8 * g * g * (3 - 2 * g);
      const ow = off.width;
      const oh = off.height;
      octx.clearRect(0, 0, ow, oh);
      octx.globalCompositeOperation = "lighter";

      for (const c of CURTAINS) {
        const s = c.seed;
        for (let x = 0; x < ow; x += 2) {
          const X = x / ow;
          // the waving bottom edge of the curtain
          const base =
            oh *
            (c.y +
              c.wave * Math.sin(X * 5.2 + t * c.speed * 3 + s) +
              c.wave * 0.6 * Math.sin(X * 11.7 - t * c.speed * 5 + s * 2) +
              c.wave * 0.25 * Math.sin(X * 23 + t * c.speed * 9));
          // ray height and brightness ripple along the curtain
          const h =
            oh * c.h * (0.55 + 0.45 * Math.sin(X * 7.3 + t * c.speed * 4 + s * 3));
          let glow =
            0.5 +
            0.35 * Math.sin(X * 9.1 - t * c.speed * 6 + s) +
            0.15 * Math.sin(X * 31 + t * 1.3 + s * 5);
          // fade the curtain out towards its ends
          const ends = Math.min(1, X / 0.12, (1 - X) / 0.12);
          glow *= Math.max(0, ends) * c.alpha * boost;
          if (glow > 0.8) glow = 0.8 + 0.2 * (1 - Math.exp((0.8 - glow) / 0.2));
          if (glow <= 0.01) continue;
          // colour drifts between the curtain's two colours
          const m = 0.5 + 0.5 * Math.sin(X * 2.4 + t * 0.07 + s);
          octx.globalAlpha = glow * (1 - m);
          octx.drawImage(rays[c.colors[0]], x, base - h, 2, h * 1.1);
          octx.globalAlpha = glow * m;
          octx.drawImage(rays[c.colors[1]], x, base - h, 2, h * 1.1);
        }
      }
      octx.globalAlpha = 1;
      octx.globalCompositeOperation = "source-over";

      // a light blur at small size turns the rays into a soft glow
      ctx.clearRect(0, 0, ow, oh);
      ctx.filter = "blur(1.5px)";
      ctx.drawImage(off, 0, 0);
      ctx.filter = "none";

      if (!reduceMotion) frame = requestAnimationFrame(draw);
    };

    const onResize = () => {
      resize();
      if (reduceMotion) draw(performance.now());
    };

    // Clicking the band of sky where the aurora hangs makes it blaze
    const removeTarget = addSkyTarget({
      priority: 4,
      hit: (x, y) => (y > height * 0.06 && y < height * 0.45 ? 1 : null),
      glow: (n) => {
        clickedAt = n;
        if (reduceMotion) draw(n);
      },
    });

    resize();
    window.addEventListener("resize", onResize);
    if (reduceMotion) draw(performance.now());
    else frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      removeTarget();
    };
  }, []);

  return (
    <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
  );
}
