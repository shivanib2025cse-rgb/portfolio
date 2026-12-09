import { useEffect, useRef } from "react";
import { addSkyTarget, glowLevel } from "./skyClicks";

/*
  The deep-space backdrop, drawn behind everything else:
  - deep-space starfield with tiny distant galaxies (drifts slightly on scroll)
  - nebulae and cosmic dust clouds
  - a slowly turning spiral galaxy
  - a ringed planet with a moon that orbits in front of and behind it
  - a small distant planet
  - a comet with a glowing tail every so often
  Heavy parts are drawn once into off-screen canvases; each frame only
  places them, so the page stays smooth.
*/

const rand = (a, b) => a + Math.random() * (b - a);
const rgba = ([r, g, b], a) => `rgba(${r},${g},${b},${a})`;
const mix = (c1, c2, k) => c1.map((v, i) => Math.round(v + (c2[i] - v) * k));

const VIOLET = [139, 92, 246];
const LILAC = [196, 181, 253];
const MAGENTA = [192, 38, 211];
const INDIGO = [79, 70, 229];
const SKY = [96, 165, 250];
const WARM = [255, 236, 214];
const TEAL = [45, 212, 191];
const CYAN = [34, 211, 238];
const ROSE = [244, 114, 182];
const AMBER = [251, 191, 36];
const BLUE = [59, 130, 246];

const NEBULAE = [
  { x: 0.8, y: 0.3, r: 0.3, colors: [VIOLET, ROSE] },
  { x: 0.15, y: 0.72, r: 0.27, colors: [TEAL, BLUE] },
  { x: 0.5, y: 0.06, r: 0.2, colors: [MAGENTA, INDIGO] },
  { x: 0.62, y: 0.9, r: 0.2, colors: [CYAN, VIOLET] },
  { x: 0.06, y: 0.18, r: 0.15, colors: [AMBER, ROSE] },
];

function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
}

// Deep-space starfield with a few far-away galaxies
function paintStarfield(w, h, dpr) {
  const c = makeCanvas(w * dpr, h * dpr);
  const g = c.getContext("2d");
  g.scale(dpr, dpr);
  const count = Math.round((w * h) / 1700);
  for (let i = 0; i < count; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const r = Math.pow(Math.random(), 3) * 1.2 + 0.25;
    const tint = [WARM, LILAC, SKY, CYAN, ROSE, AMBER, [255, 255, 255], [255, 255, 255]][Math.floor(Math.random() * 8)];
    g.fillStyle = rgba(tint, rand(0.25, 0.8));
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  // A handful of bright stars with soft cross spikes
  for (let i = 0; i < Math.round(count / 90); i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const len = rand(4, 9);
    g.strokeStyle = rgba(LILAC, 0.35);
    g.lineWidth = 0.6;
    g.beginPath();
    g.moveTo(x - len, y);
    g.lineTo(x + len, y);
    g.moveTo(x, y - len);
    g.lineTo(x, y + len);
    g.stroke();
    g.fillStyle = rgba([255, 255, 255], 0.9);
    g.beginPath();
    g.arc(x, y, 1.1, 0, Math.PI * 2);
    g.fill();
  }
  // Tiny distant galaxies
  for (let i = 0; i < Math.round((w * h) / 90000); i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const rx = rand(3, 7);
    g.save();
    g.translate(x, y);
    g.rotate(Math.random() * Math.PI);
    g.scale(1, rand(0.3, 0.6));
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, rx);
    grad.addColorStop(0, rgba(WARM, 0.55));
    grad.addColorStop(0.4, rgba(LILAC, 0.25));
    grad.addColorStop(1, rgba(LILAC, 0));
    g.fillStyle = grad;
    g.beginPath();
    g.arc(0, 0, rx, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  return c;
}

// Nebulae (glowing gas) and cosmic clouds (dark dust lanes across them)
function paintNebulae(w, h) {
  const scale = 0.5; // drawn at half size, then stretched: it is all soft anyway
  const c = makeCanvas(w * scale, h * scale);
  const g = c.getContext("2d");
  g.scale(scale, scale);
  const clouds = NEBULAE;
  const unit = Math.max(w, h);
  g.globalCompositeOperation = "lighter";
  for (const cl of clouds) {
    const cx = cl.x * w;
    const cy = cl.y * h;
    const R = cl.r * unit;
    const tilt = rand(-0.6, 0.6);
    for (let i = 0; i < 46; i++) {
      // blobs scattered along a curved band
      const s = rand(-1, 1);
      const bx = cx + Math.cos(tilt) * s * R + rand(-0.25, 0.25) * R;
      const by = cy + Math.sin(tilt) * s * R * 0.6 + Math.sin(s * 3) * R * 0.15 + rand(-0.2, 0.2) * R;
      const br = rand(0.15, 0.42) * R;
      const col = mix(cl.colors[0], cl.colors[1], Math.random());
      const grad = g.createRadialGradient(bx, by, 0, bx, by, br);
      grad.addColorStop(0, rgba(col, 0.07));
      grad.addColorStop(1, rgba(col, 0));
      g.fillStyle = grad;
      g.beginPath();
      g.arc(bx, by, br, 0, Math.PI * 2);
      g.fill();
    }
    // a brighter, pinker heart
    const heart = g.createRadialGradient(cx, cy, 0, cx, cy, R * 0.35);
    heart.addColorStop(0, rgba(LILAC, 0.05));
    heart.addColorStop(1, rgba(LILAC, 0));
    g.fillStyle = heart;
    g.beginPath();
    g.arc(cx, cy, R * 0.35, 0, Math.PI * 2);
    g.fill();
  }
  // Dark dust lanes that give the clouds their shape
  g.globalCompositeOperation = "destination-out";
  for (const cl of clouds) {
    const cx = cl.x * w;
    const cy = cl.y * h;
    const R = cl.r * unit;
    for (let i = 0; i < 14; i++) {
      const bx = cx + rand(-0.8, 0.8) * R;
      const by = cy + rand(-0.4, 0.4) * R;
      const br = rand(0.05, 0.16) * R;
      const grad = g.createRadialGradient(bx, by, 0, bx, by, br);
      grad.addColorStop(0, "rgba(0,0,0,0.55)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = grad;
      g.save();
      g.translate(bx, by);
      g.scale(2.4, 0.6);
      g.translate(-bx, -by);
      g.beginPath();
      g.arc(bx, by, br, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  }
  return c;
}

// A face-on spiral galaxy; it is tilted and turned when drawn
function paintGalaxy(size) {
  const c = makeCanvas(size, size);
  const g = c.getContext("2d");
  const R = size / 2;
  g.translate(R, R);
  g.globalCompositeOperation = "lighter";
  const halo = g.createRadialGradient(0, 0, 0, 0, 0, R);
  halo.addColorStop(0, rgba(WARM, 0.5));
  halo.addColorStop(0.12, rgba(LILAC, 0.25));
  halo.addColorStop(0.5, rgba(VIOLET, 0.06));
  halo.addColorStop(1, rgba(VIOLET, 0));
  g.fillStyle = halo;
  g.beginPath();
  g.arc(0, 0, R, 0, Math.PI * 2);
  g.fill();
  const n = 2600;
  for (let i = 0; i < n; i++) {
    const arm = i % 2;
    const t = Math.pow(Math.random(), 0.8) * 3.4; // how far along the arm
    const rr = (Math.exp(0.42 * t) - 1) / (Math.exp(0.42 * 3.4) - 1); // 0..1
    const ang = t * 1.35 + arm * Math.PI + rand(-0.35, 0.35) * (1 - rr * 0.5);
    const spread = rand(-1, 1) * 0.07 * R;
    const x = Math.cos(ang) * rr * R * 0.92 + spread;
    const y = Math.sin(ang) * rr * R * 0.92 + spread;
    const col = rr < 0.3 ? mix(WARM, ROSE, rr / 0.3) : mix(LILAC, CYAN, (rr - 0.3) / 0.7);
    g.fillStyle = rgba(col, rand(0.25, 0.7));
    g.beginPath();
    g.arc(x, y, rand(0.4, 1.3), 0, Math.PI * 2);
    g.fill();
    if (Math.random() < 0.012) {
      // pink star-forming knots along the arms
      g.fillStyle = rgba([244, 114, 182], 0.5);
      g.beginPath();
      g.arc(x, y, rand(1, 2), 0, Math.PI * 2);
      g.fill();
    }
  }
  return c;
}

// A banded planet with rings; returns the image and where its centre is
function paintRingedPlanet(R) {
  const W = R * 4.6;
  const H = R * 2.6;
  const c = makeCanvas(W, H);
  const g = c.getContext("2d");
  const cx = W / 2;
  const cy = H / 2;
  // Saturn-style ring system: one smooth, concentric band from 1.25R to
  // 2.25R, made of many thin rings whose brightness follows a fixed
  // profile, with one clear gap (like the Cassini division) and a fine one
  // near the outer edge
  const TILT = 0.24; // how open the rings look (height / width)
  const INNER = 1.25;
  const OUTER = 2.25;
  const brightness = (r) => {
    if (r < 1.52) return 0.12 + 0.12 * ((r - INNER) / 0.27); // faint inner ring
    if (r < 1.95) return 0.5 + 0.12 * Math.sin(((r - 1.52) / 0.43) * Math.PI); // bright main ring
    if (r < 2.03) return 0.03; // the main gap
    if (r > 2.17 && r < 2.19) return 0.05; // fine outer gap
    return 0.34 - 0.12 * ((r - 2.03) / 0.22); // outer ring, fading out
  };
  const bands = 60;
  const ringColour = mix(LILAC, WARM, 0.25);
  const drawRings = (front) => {
    g.save();
    // keep only the near half (in front of the planet) or the far half
    g.beginPath();
    if (front) g.rect(0, cy, W, H - cy);
    else g.rect(0, 0, W, cy);
    g.clip();
    for (let k = 0; k < bands; k++) {
      const r0 = INNER + ((OUTER - INNER) * k) / bands;
      const r1 = INNER + ((OUTER - INNER) * (k + 1)) / bands;
      g.fillStyle = rgba(ringColour, brightness((r0 + r1) / 2) * (front ? 1 : 0.8));
      g.beginPath();
      g.ellipse(cx, cy, r1 * R, r1 * R * TILT, 0, 0, Math.PI * 2);
      g.ellipse(cx, cy, r0 * R, r0 * R * TILT, 0, 0, Math.PI * 2);
      g.fill("evenodd");
    }
    g.restore();
  };
  drawRings(false); // far side, behind the planet

  // Body
  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.clip();
  const base = g.createLinearGradient(cx, cy - R, cx, cy + R);
  base.addColorStop(0, "#5b3fa8");
  base.addColorStop(0.5, "#7c5cd6");
  base.addColorStop(1, "#4a2f8f");
  g.fillStyle = base;
  g.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  // cloud bands
  for (let i = 0; i < 9; i++) {
    const by = cy - R + (i + 0.5) * ((2 * R) / 9);
    g.fillStyle = rgba(i % 2 ? [167, 139, 250] : [76, 29, 149], 0.35);
    g.beginPath();
    g.moveTo(cx - R, by);
    for (let x = -R; x <= R; x += 6) {
      g.lineTo(cx + x, by + Math.sin(x / (R * 0.18) + i) * R * 0.025);
    }
    g.lineTo(cx + R, by + R * 0.12);
    g.lineTo(cx - R, by + R * 0.12);
    g.fill();
  }
  // a storm spot
  g.fillStyle = rgba([221, 214, 254], 0.4);
  g.beginPath();
  g.ellipse(cx + R * 0.3, cy + R * 0.25, R * 0.16, R * 0.08, 0, 0, Math.PI * 2);
  g.fill();
  // night side: light comes from the upper left
  const shade = g.createRadialGradient(cx - R * 0.45, cy - R * 0.45, R * 0.2, cx, cy, R * 1.1);
  shade.addColorStop(0, "rgba(0,0,0,0)");
  shade.addColorStop(0.5, "rgba(7,7,11,0.3)");
  shade.addColorStop(0.85, "rgba(7,7,11,0.75)");
  shade.addColorStop(1, "rgba(7,7,11,0.95)");
  g.fillStyle = shade;
  g.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  // ring shadow across the body
  g.fillStyle = "rgba(7,7,11,0.35)";
  g.beginPath();
  g.ellipse(cx, cy + R * 0.1, R * 1.7, R * 0.045, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();

  // thin atmosphere glow on the lit edge
  g.strokeStyle = rgba(LILAC, 0.35);
  g.lineWidth = R * 0.03;
  g.beginPath();
  g.arc(cx, cy, R * 0.99, Math.PI * 0.9, Math.PI * 1.75);
  g.stroke();

  drawRings(true); // near side, in front of the planet
  return { img: c, cx, cy };
}

// A small cratered moon (also used, tinted, for the distant planet)
function paintSphere(R, light, dark, craters) {
  const c = makeCanvas(R * 2 + 4, R * 2 + 4);
  const g = c.getContext("2d");
  const cx = R + 2;
  const cy = R + 2;
  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.clip();
  const body = g.createRadialGradient(cx - R * 0.4, cy - R * 0.4, R * 0.1, cx, cy, R);
  body.addColorStop(0, light);
  body.addColorStop(1, dark);
  g.fillStyle = body;
  g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < craters; i++) {
    const a = Math.random() * Math.PI * 2;
    const d = Math.random() * R * 0.75;
    g.fillStyle = "rgba(30,20,60,0.25)";
    g.beginPath();
    g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, rand(0.08, 0.2) * R, 0, Math.PI * 2);
    g.fill();
  }
  const shade = g.createRadialGradient(cx - R * 0.5, cy - R * 0.5, R * 0.3, cx, cy, R * 1.05);
  shade.addColorStop(0, "rgba(0,0,0,0)");
  shade.addColorStop(1, "rgba(7,7,11,0.85)");
  g.fillStyle = shade;
  g.fillRect(0, 0, c.width, c.height);
  g.restore();
  return c;
}

export default function CelestialSky({ children }) {
  const canvasRef = useRef(null);
  const frontRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Two canvases: the deep sky at the back, the planets and comet in
    // front. Anything passed as children (the hydrangeas) sits between them.
    const backCtx = canvas.getContext("2d");
    const front = frontRef.current;
    const frontCtx = front.getContext("2d");
    let ctx = backCtx;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame;
    let layers = null;
    let comet = null;
    let nextComet = performance.now() + 6000;
    const start = performance.now();

    // When each object was last clicked, for its glow
    const clicked = { galaxy: null, far: null, planet: null, moon: null, comet: null };
    const nebulaClicked = NEBULAE.map(() => null);
    // Where things are this frame, for the click tests
    const pos = {};

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      backCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      front.width = width * dpr;
      front.height = height * dpr;
      front.style.width = `${width}px`;
      front.style.height = `${height}px`;
      frontCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const unit = Math.min(width, height);
      const small = width < 768;
      const planetR = unit * (small ? 0.12 : 0.13);
      layers = {
        stars: paintStarfield(width, height, dpr),
        nebulae: paintNebulae(width, height),
        mask: null,
        galaxy: paintGalaxy(Math.round(unit * 0.5)),
        galaxySize: unit * (small ? 0.42 : 0.36),
        planet: paintRingedPlanet(planetR),
        planetR,
        moon: paintSphere(planetR * 0.17, "#e9e4ff", "#6b5fa0", 7),
        far: paintSphere(unit * 0.02, "#99f6e4", "#0f766e", 0),
        twinkles: Array.from({ length: small ? 30 : 60 }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          s: rand(1, 3),
          o: Math.random() * 6,
        })),
      };
      // scratch canvas for the soft nebula glow, same size as the nebula layer
      layers.mask = makeCanvas(layers.nebulae.width, layers.nebulae.height);
    };
    const launchComet = () => {
      const fromLeft = Math.random() < 0.5;
      const y0 = rand(0.08, 0.4) * height;
      comet = {
        x: fromLeft ? -60 : width + 60,
        y: y0,
        vx: (fromLeft ? 1 : -1) * rand(110, 160),
        vy: rand(15, 40),
        age: 0,
        dust: [],
      };
    };

    const halo = (x, y, r, color, g) => {
      if (g <= 0) return;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, rgba(color, 0.55 * g));
      grad.addColorStop(0.4, rgba(color, 0.22 * g));
      grad.addColorStop(1, rgba(color, 0));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const draw = (now) => {
      const t = (now - start) / 1000;
      const dt = 1 / 60;
      ctx = backCtx;
      backCtx.clearRect(0, 0, width, height);
      frontCtx.clearRect(0, 0, width, height);
      if (!layers) return;

      // Deep-space starfield, drifting a little slower than the page on scroll
      const off = (window.scrollY * 0.02) % height;
      ctx.globalAlpha = 1;
      ctx.drawImage(layers.stars, 0, -off, width, height);
      ctx.drawImage(layers.stars, 0, height - off, width, height);
      ctx.globalAlpha = 1;

      // Nebulae and dust clouds
      ctx.drawImage(layers.nebulae, 0, 0, width, height);
      // a clicked nebula lights up: its part of the layer is added again,
      // brighter, through a soft round mask so the glow has no hard edge
      NEBULAE.forEach((n, k) => {
        const g = glowLevel(nebulaClicked[k], now);
        if (g <= 0) return;
        const mw = layers.nebulae.width;
        const mh = layers.nebulae.height;
        const sx = mw / width;
        const R = n.r * Math.max(width, height);
        const ncx = n.x * width;
        const ncy = n.y * height;
        const m = layers.mask;
        const mctx = m.getContext("2d");
        mctx.globalCompositeOperation = "source-over";
        mctx.clearRect(0, 0, mw, mh);
        mctx.drawImage(layers.nebulae, 0, 0);
        mctx.globalCompositeOperation = "destination-in";
        const fade = mctx.createRadialGradient(ncx * sx, ncy * sx, 0, ncx * sx, ncy * sx, R * 1.05 * sx);
        fade.addColorStop(0, "rgba(0,0,0,1)");
        fade.addColorStop(0.6, "rgba(0,0,0,0.7)");
        fade.addColorStop(1, "rgba(0,0,0,0)");
        mctx.fillStyle = fade;
        mctx.fillRect(0, 0, mw, mh);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = g;
        ctx.drawImage(m, 0, 0, width, height);
        ctx.drawImage(m, 0, 0, width, height);
        ctx.drawImage(m, 0, 0, width, height);
        const glowFill = ctx.createRadialGradient(ncx, ncy, 0, ncx, ncy, R);
        glowFill.addColorStop(0, rgba(n.colors[0], 0.22));
        glowFill.addColorStop(1, rgba(n.colors[1], 0));
        ctx.fillStyle = glowFill;
        ctx.fillRect(ncx - R, ncy - R, 2 * R, 2 * R);
        ctx.restore();
      });

      // Twinkling stars
      for (const s of layers.twinkles) {
        const k = reduceMotion ? 0.6 : 0.5 + 0.5 * Math.sin(t * s.s + s.o);
        ctx.fillStyle = rgba([255, 255, 255], 0.15 + 0.6 * k);
        ctx.beginPath();
        ctx.arc(s.x, s.y, 0.6 + k * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Spiral galaxy: tilted, squashed and slowly turning
      const gs = layers.galaxySize;
      const gx = width * 0.62;
      const gy = height * 0.2;
      pos.galaxy = { x: gx, y: gy, r: gs / 2 };
      const gG = glowLevel(clicked.galaxy, now);
      halo(gx, gy, gs * 0.75, LILAC, gG);
      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.translate(gx, gy);
      ctx.rotate(-0.45);
      ctx.scale(1, 0.42);
      ctx.rotate(reduceMotion ? 0 : -t * 0.015);
      ctx.drawImage(layers.galaxy, -gs / 2, -gs / 2, gs, gs);
      if (gG > 0) {
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = gG;
        ctx.drawImage(layers.galaxy, -gs / 2, -gs / 2, gs, gs);
        ctx.drawImage(layers.galaxy, -gs / 2, -gs / 2, gs, gs);
      }
      ctx.restore();

      // Planets and the comet go on the front canvas, over the hydrangeas
      ctx = frontCtx;

      // Distant small planet
      const fr = layers.far.width / 2;
      const fx = width * 0.07;
      const fy = height * 0.3;
      pos.far = { x: fx, y: fy, r: fr };
      const gF = glowLevel(clicked.far, now);
      halo(fx, fy, fr * 6, TEAL, gF);
      ctx.drawImage(layers.far, fx - fr, fy - fr);
      if (gF > 0) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = gF * 0.8;
        ctx.drawImage(layers.far, fx - fr, fy - fr);
        ctx.restore();
      }

      // Ringed planet with its orbiting moon
      const P = layers.planet;
      const px = width * (width < 768 ? 0.8 : 0.83);
      const py = height * 0.86 + (reduceMotion ? 0 : Math.sin(t * 0.25) * 4);
      const orbitA = reduceMotion ? 0.6 : t * 0.12;
      const orbitR = layers.planetR * 2.45;
      const mx = px + Math.cos(orbitA) * orbitR;
      const my = py + Math.sin(orbitA) * orbitR * 0.32 - layers.planetR * 0.15;
      const moonR = layers.moon.width / 2;
      pos.planet = { x: px, y: py, r: layers.planetR };
      pos.moon = { x: mx, y: my, r: moonR };
      const gP = glowLevel(clicked.planet, now);
      const gM = glowLevel(clicked.moon, now);
      const drawMoon = () => {
        halo(mx, my, moonR * 5, LILAC, gM);
        ctx.drawImage(layers.moon, mx - moonR, my - moonR);
        if (gM > 0) {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = gM;
          ctx.drawImage(layers.moon, mx - moonR, my - moonR);
          ctx.restore();
        }
      };
      if (Math.sin(orbitA) < 0) drawMoon(); // behind the planet
      halo(px, py, layers.planetR * 2.6, VIOLET, gP);
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.translate(px, py);
      ctx.rotate(-0.28);
      ctx.drawImage(P.img, -P.cx, -P.cy);
      if (gP > 0) {
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = gP * 0.9;
        ctx.drawImage(P.img, -P.cx, -P.cy);
      }
      ctx.restore();
      if (Math.sin(orbitA) >= 0) drawMoon(); // in front of it

      // Comet: glowing head, a broad dust tail and a thin blue ion tail
      if (!reduceMotion) {
        if (!comet && now > nextComet) launchComet();
        if (comet) {
          comet.age += dt;
          comet.x += comet.vx * dt;
          comet.y += comet.vy * dt;
          const dir = Math.atan2(comet.vy, comet.vx);
          const back = dir + Math.PI;
          pos.comet = { x: comet.x, y: comet.y, r: 20 };
          const gC = glowLevel(clicked.comet, now);
          halo(comet.x, comet.y, 70, CYAN, gC);
          const tail = 240 * (1 + 0.5 * gC);
          const tx = comet.x + Math.cos(back + 0.06) * tail;
          const ty = comet.y + Math.sin(back + 0.06) * tail;
          const grad = ctx.createLinearGradient(comet.x, comet.y, tx, ty);
          grad.addColorStop(0, rgba(LILAC, Math.min(1, 0.55 + 0.45 * gC)));
          grad.addColorStop(1, rgba(VIOLET, 0));
          ctx.fillStyle = grad;
          const nx = Math.cos(dir + Math.PI / 2);
          const ny = Math.sin(dir + Math.PI / 2);
          ctx.beginPath();
          ctx.moveTo(comet.x + nx * 3, comet.y + ny * 3);
          ctx.quadraticCurveTo(
            (comet.x + tx) / 2 + nx * 18, (comet.y + ty) / 2 + ny * 18,
            tx + nx * 26, ty + ny * 26
          );
          ctx.lineTo(tx - nx * 10, ty - ny * 10);
          ctx.quadraticCurveTo(
            (comet.x + tx) / 2 - nx * 6, (comet.y + ty) / 2 - ny * 6,
            comet.x - nx * 3, comet.y - ny * 3
          );
          ctx.fill();
          const ion = ctx.createLinearGradient(comet.x, comet.y,
            comet.x + Math.cos(back) * tail * 1.3, comet.y + Math.sin(back) * tail * 1.3);
          ion.addColorStop(0, rgba(CYAN, 0.6));
          ion.addColorStop(1, rgba(CYAN, 0));
          ctx.strokeStyle = ion;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(comet.x, comet.y);
          ctx.lineTo(comet.x + Math.cos(back) * tail * 1.3, comet.y + Math.sin(back) * tail * 1.3);
          ctx.stroke();
          const head = ctx.createRadialGradient(comet.x, comet.y, 0, comet.x, comet.y, 14);
          head.addColorStop(0, "rgba(255,255,255,0.95)");
          head.addColorStop(0.3, rgba(LILAC, 0.6));
          head.addColorStop(1, rgba(LILAC, 0));
          ctx.fillStyle = head;
          ctx.beginPath();
          ctx.arc(comet.x, comet.y, 14, 0, Math.PI * 2);
          ctx.fill();
          if (comet.x < -400 || comet.x > width + 400) {
            comet = null;
            pos.comet = null;
            nextComet = now + rand(14000, 24000);
          }
        }
      }

      if (!reduceMotion) frame = requestAnimationFrame(draw);
    };

    const redraw = () => draw(performance.now());
    const onResize = () => {
      resize();
      if (reduceMotion) redraw();
    };

    // Click targets: small things first, so a click on the moon is the
    // moon and not the planet behind it
    const near = (key, slack) => (x, y) => {
      const p = pos[key];
      if (!p) return null;
      const d = Math.hypot(x - p.x, y - p.y);
      return d < p.r * slack + 10 ? d : null;
    };
    const glowNow = (key) => (n) => {
      clicked[key] = n;
      if (reduceMotion) redraw();
    };
    const removers = [
      addSkyTarget({ priority: 1, hit: near("moon", 1.6), glow: glowNow("moon") }),
      addSkyTarget({ priority: 1, hit: near("far", 2.2), glow: glowNow("far") }),
      addSkyTarget({ priority: 1, hit: near("comet", 2.5), glow: glowNow("comet") }),
      addSkyTarget({
        priority: 2,
        // the planet's body or anywhere on its rings
        hit: (x, y) => {
          const p = pos.planet;
          if (!p) return null;
          const dx = x - p.x;
          const dy = y - p.y;
          const c = Math.cos(0.28);
          const s2 = Math.sin(0.28);
          const rx = dx * c - dy * s2;
          const ry = dx * s2 + dy * c;
          const onBody = Math.hypot(dx, dy) < p.r;
          const onRings = (rx / (p.r * 2.3)) ** 2 + (ry / (p.r * 2.3 * 0.26)) ** 2 < 1;
          return onBody || onRings ? Math.hypot(dx, dy) : null;
        },
        glow: glowNow("planet"),
      }),
      addSkyTarget({ priority: 2, hit: near("galaxy", 0.9), glow: glowNow("galaxy") }),
      ...NEBULAE.map((n, k) =>
        addSkyTarget({
          priority: 5, // only when nothing else was clicked
          hit: (x, y) => {
            const R = n.r * Math.max(width, height);
            const d = Math.hypot(x - n.x * width, y - n.y * height);
            return d < R * 0.8 ? d / R : null;
          },
          glow: (t0) => {
            nebulaClicked[k] = t0;
            if (reduceMotion) redraw();
          },
        })
      ),
    ];

    resize();
    window.addEventListener("resize", onResize);
    if (reduceMotion) {
      redraw();
      window.addEventListener("scroll", redraw, { passive: true });
    } else {
      frame = requestAnimationFrame(draw);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", redraw);
      removers.forEach((remove) => remove());
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      {children}
      <canvas ref={frontRef} className="absolute inset-0 h-full w-full" />
    </>
  );
}
