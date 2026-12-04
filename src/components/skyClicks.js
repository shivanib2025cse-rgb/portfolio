/*
  Clicking a background object makes it glow.
  Background canvases sit behind the page and cannot receive clicks, so
  each one registers "targets" here: a hit test and a glow action. One
  click listener on the window finds the object under the click (the
  smallest, most precise target wins) and tells it to glow.
  Clicks on links, buttons, form fields and cards are left alone.
*/

const targets = new Set();
let listening = false;

function onClick(e) {
  if (e.target.closest("a, button, input, textarea, select, label, .glass-card")) return;
  let best = null;
  for (const t of targets) {
    const score = t.hit(e.clientX, e.clientY);
    if (score == null) continue;
    // lower priority number first, then the closest match
    if (!best || t.priority < best.t.priority || (t.priority === best.t.priority && score < best.score)) {
      best = { t, score };
    }
  }
  if (best) best.t.glow(performance.now(), e.clientX, e.clientY);
}

// target: { priority, hit(x, y) -> number | null, glow(now, x, y) }
export function addSkyTarget(target) {
  targets.add(target);
  if (!listening) {
    window.addEventListener("click", onClick);
    listening = true;
  }
  return () => targets.delete(target);
}

// How strongly something glows, given when it was clicked:
// a quick rise, about 1.4 s at full glow, then a gentle fade
export function glowLevel(clickedAt, now) {
  if (clickedAt == null) return 0;
  const e = (now - clickedAt) / 1000;
  if (e < 0) return 0;
  if (e < 0.25) return e / 0.25;
  if (e < 1.65) return 1;
  if (e < 3.2) return 1 - (e - 1.65) / 1.55;
  return 0;
}
