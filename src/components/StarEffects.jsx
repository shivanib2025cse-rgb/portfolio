import { useEffect, useRef } from "react";

/*
  Two star effects on one canvas:
  1. Star burst: a click anywhere breaks a star into sparks that fly
     out, fall a little and fade.
  2. Shooting stars: every few seconds a star streaks across the sky
     and breaks into a trail of sparks.
  Both are turned off for visitors who ask for reduced motion.
*/

const GLYPHS = ["✦", "✧", "*", "+", "·"];
const SPARK_COLORS = [
  [221, 214, 254], // violet-200
  [196, 181, 253], // violet-300
  [167, 139, 250], // violet-400
  [139, 92, 246], // violet-500
];
const rgba = ([r, g, b], a) => `rgba(${r},${g},${b},${a})`;
const pick = (list) => list[Math.floor(Math.random() * list.length)];

export default function StarEffects() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");

    let width = 0;
    let height = 0;
    let frame;
    let last = performance.now();
    let nextShooting = last + 2500;
    const sparks = [];
    const flashes = [];
    const meteors = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spark = (x, y, vx, vy, life, size) => {
      sparks.push({
        x, y, vx, vy, age: 0, life, size,
        ch: pick(GLYPHS),
        color: pick(SPARK_COLORS),
        spin: (Math.random() - 0.5) * 6,
        rot: Math.random() * Math.PI,
      });
    };

    // 1. Star burst on click
    const onClick = (e) => {
      flashes.push({ x: e.clientX, y: e.clientY, age: 0 });
      const count = 22;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
        const speed = 120 + Math.random() * 220;
        spark(
          e.clientX, e.clientY,
          Math.cos(a) * speed, Math.sin(a) * speed,
          0.8 + Math.random() * 0.7,
          9 + Math.random() * 9
        );
      }
    };

    // 2. Shooting star
    const launchMeteor = () => {
      const fromLeft = Math.random() < 0.5;
      const angle = (fromLeft ? 1 : -1) * (0.3 + Math.random() * 0.3);
      const speed = 750 + Math.random() * 350;
      meteors.push({
        x: fromLeft ? Math.random() * width * 0.5 : width * 0.5 + Math.random() * width * 0.5,
        y: Math.random() * height * 0.35,
        vx: Math.sin(angle) * speed,
        vy: Math.cos(angle) * speed * 0.55,
        age: 0,
        life: 0.9 + Math.random() * 0.4,
        trail: [],
      });
    };

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, width, height);

      if (now > nextShooting) {
        launchMeteor();
        nextShooting = now + 4000 + Math.random() * 6000;
      }

      // Shooting stars: a bright head, a fading tail, and sparks breaking off
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.age += dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        m.trail.push([m.x, m.y]);
        if (m.trail.length > 28) m.trail.shift();
        if (Math.random() < 0.55) {
          spark(m.x, m.y, m.vx * 0.05 + (Math.random() - 0.5) * 40,
            m.vy * 0.05 + (Math.random() - 0.5) * 40, 0.5 + Math.random() * 0.5,
            7 + Math.random() * 5);
        }
        const fade = Math.max(0, 1 - m.age / m.life);
        for (let k = 1; k < m.trail.length; k++) {
          const [x1, y1] = m.trail[k - 1];
          const [x2, y2] = m.trail[k];
          ctx.strokeStyle = rgba(SPARK_COLORS[1], (k / m.trail.length) * 0.7 * fade);
          ctx.lineWidth = (k / m.trail.length) * 2.6;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(m.x, m.y, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = rgba(SPARK_COLORS[0], 0.95 * fade);
        ctx.fill();
        if (m.age > m.life) {
          // the star breaks apart at the end of its run
          for (let s = 0; s < 8; s++) {
            const a = Math.random() * Math.PI * 2;
            const sp = 40 + Math.random() * 90;
            spark(m.x, m.y, Math.cos(a) * sp, Math.sin(a) * sp, 0.6 + Math.random() * 0.4, 8 + Math.random() * 5);
          }
          meteors.splice(i, 1);
        }
      }

      // Flash at the centre of a click burst
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        f.age += dt;
        const k = f.age / 0.35;
        if (k >= 1) { flashes.splice(i, 1); continue; }
        ctx.font = `${Math.round(18 + 22 * k)}px system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = rgba(SPARK_COLORS[0], 1 - k);
        ctx.fillText("✦", f.x, f.y);
      }

      // Sparks: drift, fall slowly, spin and fade
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.age += dt;
        if (s.age >= s.life) { sparks.splice(i, 1); continue; }
        s.vx *= 1 - 1.8 * dt;
        s.vy = s.vy * (1 - 1.8 * dt) + 90 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.rot += s.spin * dt;
        const alpha = 1 - s.age / s.life;
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);
        ctx.font = `${Math.round(s.size)}px system-ui, sans-serif`;
        ctx.fillStyle = rgba(s.color, alpha);
        ctx.fillText(s.ch, 0, 0);
        ctx.restore();
      }

      frame = requestAnimationFrame(tick);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("click", onClick);
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("click", onClick);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />;
}
