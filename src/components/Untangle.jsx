import React, { useMemo, useRef } from 'react';
import { ampersandPoints, smoothPath } from '../art/ampersand';
import { useScrollProgress } from '../lib/hooks';
import { clamp, ease, lerp, seeded } from '../lib/motion';

const COUNT = 220;

/** A tangled thread that resolves into the ampersand as it scrolls through view. */
export default function Untangle({ className = '' }) {
  const ref = useRef(null);
  const progress = useScrollProgress(ref, { start: 0.95, end: 0.55 });

  const { tangle, mark } = useMemo(() => {
    const rand = seeded(42);
    const mark = ampersandPoints(COUNT);
    const a = 2 + rand();
    const tangle = mark.map((_, i) => {
      const t = i / (COUNT - 1);
      const w = t * Math.PI * 2;
      return [
        50 + 36 * Math.sin(w * 7.3 + 0.4) * Math.cos(w * 1.7) + 6 * Math.sin(w * 23 * a),
        50 + 36 * Math.sin(w * 5.1 + 1.2) * Math.cos(w * 2.3 + 0.5) + 6 * Math.cos(w * 19),
      ];
    });
    return { tangle, mark };
  }, []);

  const d = useMemo(() => {
    const pts = tangle.map((p, i) => {
      // the thread is pulled straight from its tail first
      const local = ease.inOutCubic(clamp(progress * 1.6 - (i / COUNT) * 0.6));
      return [lerp(p[0], mark[i][0], local), lerp(p[1], mark[i][1], local)];
    });
    return smoothPath(pts);
  }, [progress, tangle, mark]);

  const width = lerp(1.4, 9, ease.inOutCubic(clamp((progress - 0.55) / 0.45)));
  const done = progress > 0.98;

  return (
    <div ref={ref} className={`untangle ${className}`}>
      <svg viewBox="-4 -4 108 108" role="img" aria-label="A tangled line straightening into an ampersand">
        <path d={d} fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="82" cy="88" r="4.5" className={`untangle__dot ${done ? 'is-on' : ''}`} />
      </svg>
    </div>
  );
}
