import { useEffect, useRef } from "react";
import Constellations from "./Constellations";
import StarEffects from "./StarEffects";
import CelestialSky from "./CelestialSky";
import AuroraBorealis from "./AuroraBorealis";
import Butterflies from "./Butterflies";
import Hydrangeas from "./Hydrangeas";

export default function AnimatedBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const ctx = canvas.getContext("2d");
    let animationId;
    let width = 0;
    let height = 0;
    let particles = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(48, Math.max(20, Math.floor(width / 32)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        radius: Math.random() * 1.5 + 0.8,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > width) p.vx *= -1;
          if (p.y < 0 || p.y > height) p.vy *= -1;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(167, 139, 250, 0.38)";
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 135) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(139, 92, 246, ${(1 - dist / 135) * 0.14})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      if (!prefersReducedMotion) {
        animationId = requestAnimationFrame(draw);
      }
    };

    resize();
    draw();
    window.addEventListener("resize", resize);

    return () => {
      window.removeEventListener("resize", resize);
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#07070b]"
    >
      {/* Deep space: starfield, nebulae, galaxy, planets, moon and comets.
          The hydrangeas sit inside it: over the stars, behind the planets. */}
      <CelestialSky>
        <Hydrangeas />
      </CelestialSky>

      {/* Subtle coordinate grid */}
      <div
        className="absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage:
            "radial-gradient(ellipse 80% 70% at 50% 25%, #000 40%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 70% at 50% 25%, #000 40%, transparent 100%)",
        }}
      />

      {/* Ambient violet glow orbs */}
      <div className="absolute -top-40 left-1/2 h-[520px] w-[760px] -translate-x-1/2 rounded-full bg-violet-600/15 blur-[140px]" />
      <div className="absolute bottom-0 right-0 h-[380px] w-[420px] rounded-full bg-violet-700/10 blur-[130px]" />

      {/* Subtle constellation canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Named constellations: Orion, Ursa Major, Cassiopeia and more */}
      <Constellations />

      {/* Shooting stars (the cursor trail and click burst sit on top of the page, in App) */}
      <StarEffects pointerOn={false} />

      {/* Purple point-cloud butterflies, behind the aurora so it stays unbroken */}
      <Butterflies />

      {/* Aurora borealis, in front of the stars, comets, shooting stars and
          click glows, so those flashes pass behind it instead of cutting through */}
      <AuroraBorealis />

      {/* Readability: darken the sky behind the content column so text stands out,
          while the sides stay bright and colourful */}
      <div className="content-scrim absolute inset-0" />
    </div>
  );
}
