import { useEffect, useRef, useState } from 'react';
import { clamp, prefersReducedMotion, springStep, ticker } from './motion';

/* ---------- Scroll reveal: one shared IntersectionObserver ---------- */
let revealObserver = null;
function getRevealObserver() {
  if (!revealObserver) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
    );
  }
  return revealObserver;
}

/** Adds the `is-in` class to the element once it scrolls into view. */
export function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      el.classList.add('is-in');
      return undefined;
    }
    const io = getRevealObserver();
    io.observe(el);
    return () => io.unobserve(el);
  }, []);
  return ref;
}

/** Progress (0 → 1) of an element travelling through the viewport. */
export function useScrollProgress(ref, { start = 1, end = 0 } = {}) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let queued = false;
    const measure = () => {
      queued = false;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // start: element top at `start` * vh, end: element bottom at `end` * vh
      const from = vh * start;
      const to = vh * end - r.height;
      setProgress(clamp((from - r.top) / (from - to)));
    };
    const onScroll = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(measure);
      }
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [ref, start, end]);
  return progress;
}

/** Element gently follows the pointer while hovered, then springs home. */
export function useMagnetic(strength = 0.25) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return undefined;
    const sx = { x: 0, v: 0 };
    const sy = { x: 0, v: 0 };
    let tx = 0;
    let ty = 0;
    let stop = null;
    const run = () => {
      if (stop) return;
      stop = ticker((dt) => {
        springStep(sx, tx, dt, 260, 20);
        springStep(sy, ty, dt, 260, 20);
        el.style.transform = `translate3d(${sx.x.toFixed(2)}px, ${sy.x.toFixed(2)}px, 0)`;
        if (Math.abs(sx.x - tx) < 0.05 && Math.abs(sy.x - ty) < 0.05 && Math.abs(sx.v) + Math.abs(sy.v) < 0.05) {
          stop();
          stop = null;
        }
      });
    };
    const move = (e) => {
      const r = el.getBoundingClientRect();
      tx = (e.clientX - (r.left + r.width / 2)) * strength;
      ty = (e.clientY - (r.top + r.height / 2)) * strength;
      run();
    };
    const leave = () => {
      tx = 0;
      ty = 0;
      run();
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      if (stop) stop();
    };
  }, [strength]);
  return ref;
}
