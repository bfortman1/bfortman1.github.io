import React, { useEffect, useRef } from 'react';
import { AMPERSAND_PATH, AMPERSAND_STROKE } from '../art/ampersand';
import { prefersReducedMotion, seeded, ticker } from '../lib/motion';
import { onThemeChange } from '../lib/theme';

/**
 * An ampersand made of particles. Move the pointer through it to push the
 * particles aside; press and hold to scatter them; let go and they regroup.
 */
export default function AmpersandField({ className = '' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const reduced = prefersReducedMotion();
    const rand = seeded(7);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles = [];
    let colors = { ink: '#111', accent: '#ff5b2e' };
    const pointer = { x: -1e4, y: -1e4, down: false, active: false };
    let visible = true;
    let stop = null;
    let time = 0;

    function readColors() {
      const cs = getComputedStyle(canvas);
      colors = {
        ink: cs.getPropertyValue('--field-ink').trim() || '#111',
        accent: cs.getPropertyValue('--accent').trim() || '#ff5b2e',
      };
    }

    // Sample points from the stroked mark on an offscreen canvas.
    function samplePoints(size) {
      const off = document.createElement('canvas');
      const res = 260;
      off.width = res;
      off.height = res;
      const o = off.getContext('2d');
      o.scale(res / 100, res / 100);
      o.lineWidth = AMPERSAND_STROKE * 1.15;
      o.lineCap = 'round';
      o.lineJoin = 'round';
      o.stroke(new Path2D(AMPERSAND_PATH));
      const data = o.getImageData(0, 0, res, res).data;
      const step = size < 380 ? 4.2 : 3.4;
      const pts = [];
      for (let y = 0; y < res; y += step) {
        for (let x = 0; x < res; x += step) {
          const jx = x + (rand() - 0.5) * step * 0.8;
          const jy = y + (rand() - 0.5) * step * 0.8;
          const i = (Math.floor(jy) * res + Math.floor(jx)) * 4 + 3;
          if (data[i] > 140) pts.push([jx / res, jy / res]);
        }
      }
      return pts;
    }

    function build() {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const size = Math.min(width, height) * 0.92;
      const ox = (width - size) / 2;
      const oy = (height - size) / 2;
      const pts = samplePoints(size);
      const old = particles;
      particles = pts.map(([u, v], i) => {
        const hx = ox + u * size;
        const hy = oy + v * size;
        const prev = old[i];
        const angle = rand() * Math.PI * 2;
        const dist = Math.max(width, height) * (0.4 + rand() * 0.5);
        return {
          hx,
          hy,
          x: prev ? prev.x : reduced ? hx : width / 2 + Math.cos(angle) * dist,
          y: prev ? prev.y : reduced ? hy : height / 2 + Math.sin(angle) * dist,
          vx: 0,
          vy: 0,
          r: 0.9 + rand() * 1.5,
          phase: rand() * Math.PI * 2,
          accent: rand() < 0.08,
        };
      });
    }

    function step(dt) {
      time += dt;
      const radius = pointer.down ? Math.max(width, height) * 0.55 : Math.min(width, height) * 0.16;
      const push = pointer.down ? 2600 : 1500;
      for (const p of particles) {
        // drift around home so the mark breathes
        const tx = p.hx + Math.sin(time * 0.9 + p.phase) * 1.4;
        const ty = p.hy + Math.cos(time * 0.7 + p.phase) * 1.4;
        let ax = (tx - p.x) * 38;
        let ay = (ty - p.y) * 38;
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < radius * radius) {
            const d = Math.sqrt(d2) || 1;
            const f = Math.pow(1 - d / radius, 2) * push;
            ax += (dx / d) * f * 6;
            ay += (dy / d) * f * 6;
          }
        }
        p.vx = (p.vx + ax * dt) * Math.pow(0.0022, dt);
        p.vy = (p.vy + ay * dt) * Math.pow(0.0022, dt);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = colors.ink;
      ctx.beginPath();
      for (const p of particles) {
        if (p.accent) continue;
        ctx.moveTo(p.x + p.r, p.y);
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.fillStyle = colors.accent;
      ctx.beginPath();
      for (const p of particles) {
        if (!p.accent) continue;
        ctx.moveTo(p.x + p.r + 0.6, p.y);
        ctx.arc(p.x, p.y, p.r + 0.6, 0, Math.PI * 2);
      }
      ctx.fill();
    }

    function start() {
      if (stop || reduced || !visible) return;
      stop = ticker((dt) => {
        step(dt);
        draw();
      });
    }
    function halt() {
      if (stop) stop();
      stop = null;
    }

    readColors();
    build();
    draw();
    start();

    const ro = new ResizeObserver(() => {
      build();
      if (reduced) {
        particles.forEach((p) => {
          p.x = p.hx;
          p.y = p.hy;
        });
      }
      draw();
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else halt();
    });
    io.observe(canvas);

    const onVisibility = () => (document.hidden ? halt() : start());
    document.addEventListener('visibilitychange', onVisibility);

    const offTheme = onThemeChange(() => {
      readColors();
      draw();
    });

    const local = (e) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    };
    const onMove = (e) => {
      local(e);
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
      pointer.down = false;
    };
    const onDown = (e) => {
      local(e);
      pointer.active = true;
      pointer.down = true;
    };
    const onUp = (e) => {
      pointer.down = false;
      if (e.pointerType !== 'mouse') pointer.active = false;
    };
    if (!reduced) {
      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerleave', onLeave);
      canvas.addEventListener('pointerdown', onDown);
      window.addEventListener('pointerup', onUp);
    }
    return () => {
      halt();
      ro.disconnect();
      io.disconnect();
      offTheme();
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  return <canvas ref={canvasRef} className={`field ${className}`} aria-hidden="true" />;
}
