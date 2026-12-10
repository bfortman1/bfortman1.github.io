// A tiny, dependency-free motion toolkit for Ampersand-Interactive.
// One shared requestAnimationFrame loop, springs, tweens, and easing.

const subscribers = new Set();
let rafId = 0;
let lastTime = 0;

function frame(now) {
  const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 1 / 60;
  lastTime = now;
  subscribers.forEach((fn) => fn(dt, now));
  if (subscribers.size) {
    rafId = requestAnimationFrame(frame);
  } else {
    rafId = 0;
    lastTime = 0;
  }
}

/** Run `fn(dt, now)` every frame until the returned stop function is called. */
export function ticker(fn) {
  subscribers.add(fn);
  if (!rafId) rafId = requestAnimationFrame(frame);
  return () => subscribers.delete(fn);
}

export const ease = {
  linear: (t) => t,
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  outExpo: (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
};

/** Tween a number from `from` to `to`. Returns a cancel function. */
export function tween({ from = 0, to = 1, duration = 600, easing = ease.outExpo, onUpdate, onDone }) {
  let elapsed = 0;
  const stop = ticker((dt) => {
    elapsed += dt * 1000;
    const p = Math.min(1, elapsed / duration);
    onUpdate(from + (to - from) * easing(p));
    if (p >= 1) {
      stop();
      if (onDone) onDone();
    }
  });
  return stop;
}

/** Advance a 1-D spring `{ x, v }` toward `target` by `dt` seconds. */
export function springStep(state, target, dt, stiffness = 170, damping = 22) {
  const force = -stiffness * (state.x - target) - damping * state.v;
  state.v += force * dt;
  state.x += state.v * dt;
  return state;
}

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a, b, t) => a + (b - a) * t;

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Deterministic pseudo-random generator so artwork is identical on every visit. */
export function seeded(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
