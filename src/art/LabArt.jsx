import React from 'react';
import { seeded } from '../lib/motion';

// Original illustrations for the Lab. Pure SVG, animated with CSS (see .art-* in styles.css).

function Stars({ count = 40, seed = 3, maxY = 120 }) {
  const r = seeded(seed);
  return (
    <g className="art-stars">
      {Array.from({ length: count }, (_, i) => (
        <circle key={i} cx={r() * 400} cy={r() * maxY} r={r() * 1.1 + 0.3} style={{ animationDelay: `${(r() * 4).toFixed(2)}s` }} />
      ))}
    </g>
  );
}

function Snow({ count = 36, seed = 9 }) {
  const r = seeded(seed);
  return (
    <g className="art-snow">
      {Array.from({ length: count }, (_, i) => (
        <circle
          key={i}
          cx={r() * 400}
          cy={r() * 250}
          r={r() * 1.4 + 0.6}
          style={{ animationDelay: `${(-r() * 8).toFixed(2)}s`, animationDuration: `${(6 + r() * 6).toFixed(2)}s` }}
        />
      ))}
    </g>
  );
}

export function FogIslesArt() {
  return (
    <svg viewBox="0 0 400 250" className="art art-fog" role="img" aria-label="Islands and a lighthouse in drifting fog, with a seaplane overhead">
      <defs>
        <linearGradient id="fog-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2b3a4a" />
          <stop offset="0.6" stopColor="#7d8e98" />
          <stop offset="1" stopColor="#c9cfc8" />
        </linearGradient>
        <linearGradient id="fog-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4e6170" />
          <stop offset="1" stopColor="#1d2a35" />
        </linearGradient>
        <linearGradient id="fog-beam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffe9b0" stopOpacity="0.85" />
          <stop offset="1" stopColor="#ffe9b0" stopOpacity="0" />
        </linearGradient>
        <filter id="fog-blur" x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      <rect width="400" height="250" fill="url(#fog-sky)" />
      <circle cx="300" cy="92" r="26" fill="#f2e6cc" opacity="0.55" />
      {/* far isles */}
      <path d="M0 160 C30 140 50 128 78 134 C100 138 112 150 140 158 L140 170 L0 170Z" fill="#5d6f7b" />
      <path d="M190 164 C215 146 236 142 260 150 C280 156 300 162 320 164 L320 172 L190 172Z" fill="#62747f" />
      <path d="M330 162 C350 152 372 150 400 156 L400 172 L330 172Z" fill="#6a7b85" />
      <rect y="166" width="400" height="84" fill="url(#fog-sea)" />
      <g className="art-waves" stroke="#9fb1ba" strokeOpacity="0.35" strokeWidth="1.2" strokeLinecap="round">
        <path d="M20 190 h40 M110 204 h56 M210 186 h32 M260 214 h60 M340 196 h36 M60 226 h48 M170 232 h40" />
      </g>
      {/* near isle and lighthouse */}
      <path d="M40 186 C70 162 110 156 150 162 C176 166 190 176 206 188 L40 188Z" fill="#26323c" />
      <g className="art-beam">
        <path d="M128 112 L400 82 L400 146 Z" fill="url(#fog-beam)" />
      </g>
      <rect x="120" y="112" width="16" height="52" rx="2" fill="#e8e4da" />
      <rect x="120" y="126" width="16" height="7" fill="#c4553a" />
      <rect x="120" y="144" width="16" height="7" fill="#c4553a" />
      <rect x="118" y="104" width="20" height="10" rx="2" fill="#26323c" />
      <circle className="art-lamp" cx="128" cy="109" r="4" fill="#ffe9b0" />
      {/* seaplane */}
      <g className="art-plane" fill="#1d2a35">
        <path d="M0 0 L26 0 C30 0 32 2 32 4 L4 6 Z" />
        <rect x="8" y="-6" width="5" height="18" rx="2" />
        <path d="M-4 -6 L2 0 L-2 2Z" />
        <rect x="6" y="11" width="14" height="2.4" rx="1.2" />
      </g>
      {/* fog banks */}
      <g filter="url(#fog-blur)" fill="#e9ece6">
        <ellipse className="art-fogband art-fogband--1" cx="120" cy="176" rx="150" ry="14" opacity="0.7" />
        <ellipse className="art-fogband art-fogband--2" cx="300" cy="150" rx="140" ry="12" opacity="0.55" />
        <ellipse className="art-fogband art-fogband--3" cx="200" cy="206" rx="190" ry="12" opacity="0.45" />
      </g>
    </svg>
  );
}

function Bear({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill="#f4f1ea">
      <ellipse cx="0" cy="0" rx="30" ry="17" />
      <circle cx="25" cy="-12" r="11" />
      <ellipse cx="35" cy="-9" rx="7" ry="5" />
      <circle cx="20" cy="-22" r="3.6" />
      <rect x="-24" y="8" width="9" height="16" rx="4" />
      <rect x="-6" y="9" width="9" height="15" rx="4" />
      <rect x="12" y="8" width="9" height="16" rx="4" />
      <circle cx="41" cy="-10" r="1.9" fill="#1b2330" />
      <circle cx="28" cy="-15" r="1.4" fill="#1b2330" />
    </g>
  );
}

function Fish({ x, y, fill = '#7fc8d8' }) {
  return (
    <g transform={`translate(${x} ${y})`} fill={fill}>
      <ellipse cx="0" cy="0" rx="10" ry="5" />
      <path d="M8 0 L16 -5 L16 5Z" />
      <circle cx="-5" cy="-1" r="1" fill="#0d1b2a" />
    </g>
  );
}

function Seal({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="#8b97a6">
      <ellipse cx="0" cy="0" rx="13" ry="6" />
      <circle cx="-11" cy="-3" r="5" />
      <path d="M11 0 L18 -4 L17 4Z" />
      <circle cx="-13" cy="-4" r="0.9" fill="#0d1b2a" />
    </g>
  );
}

export function PolarHuntArt() {
  const rows = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 7; c++) {
      const x = 92 + c * 36;
      const y = 44 + r * 26;
      rows.push(r % 2 ? <Seal key={`${r}-${c}`} x={x} y={y} /> : <Fish key={`${r}-${c}`} x={x} y={y} />);
    }
  }
  return (
    <svg viewBox="0 0 400 250" className="art art-polar" role="img" aria-label="A polar bear on an ice floe facing rows of fish and seals under a starry sky">
      <defs>
        <linearGradient id="polar-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#06121f" />
          <stop offset="1" stopColor="#0f3150" />
        </linearGradient>
      </defs>
      <rect width="400" height="250" fill="url(#polar-sky)" />
      <Stars count={50} seed={5} maxY={250} />
      <g className="art-formation">{rows}</g>
      <g className="art-shards" fill="#bfe8f5">
        <path d="M150 128 l4 9 l-4 -2 l-4 2Z" />
        <path d="M262 150 l4 9 l-4 -2 l-4 2Z" />
      </g>
      <rect className="art-spear" x="207" y="150" width="3" height="20" rx="1.5" fill="#ffd08a" />
      <path d="M90 214 C120 204 290 202 320 214 L330 232 L80 232Z" fill="#dff3fa" />
      <path d="M80 232 L330 232 L318 240 L92 240Z" fill="#9fd3e6" />
      <Bear x={200} y={196} scale={0.9} />
    </svg>
  );
}

function Penguin({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="8" ry="13" fill="#111a24" />
      <ellipse cx="1.5" cy="2" rx="5" ry="10" fill="#f4f1ea" />
      <circle cx="0" cy="-12" r="6" fill="#111a24" />
      <path d="M4 -12 L10 -10 L4 -9Z" fill="#f2a33a" />
      <circle cx="2" cy="-13" r="1" fill="#f4f1ea" />
    </g>
  );
}

export function ArcticHuntArt() {
  return (
    <svg viewBox="0 0 400 250" className="art art-arctic" role="img" aria-label="Aurora ribbons over an ice floe with penguins, a seal, and a leaping fish">
      <defs>
        <linearGradient id="arc-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a1026" />
          <stop offset="1" stopColor="#1b2b4d" />
        </linearGradient>
        <linearGradient id="arc-aur1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5ef2b4" stopOpacity="0" />
          <stop offset="0.5" stopColor="#5ef2b4" stopOpacity="0.6" />
          <stop offset="1" stopColor="#5ef2b4" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="arc-aur2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a78bfa" stopOpacity="0" />
          <stop offset="0.5" stopColor="#a78bfa" stopOpacity="0.5" />
          <stop offset="1" stopColor="#a78bfa" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="arc-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#123a5c" />
          <stop offset="1" stopColor="#071a2c" />
        </linearGradient>
      </defs>
      <rect width="400" height="250" fill="url(#arc-sky)" />
      <Stars count={36} seed={11} />
      <g className="art-aurora art-aurora--1">
        <path d="M-40 40 C40 10 100 90 180 50 C260 10 320 80 440 40 L440 110 C320 150 260 80 180 120 C100 160 40 80 -40 110Z" fill="url(#arc-aur1)" />
      </g>
      <g className="art-aurora art-aurora--2">
        <path d="M-40 70 C60 40 120 110 200 80 C280 50 340 110 440 70 L440 120 C340 160 280 100 200 130 C120 160 60 100 -40 120Z" fill="url(#arc-aur2)" />
      </g>
      <rect y="168" width="400" height="82" fill="url(#arc-water)" />
      <path d="M150 176 C190 164 330 162 380 176 L372 190 L160 190Z" fill="#e8f6fb" />
      <path d="M160 190 L372 190 L362 197 L170 197Z" fill="#a9d8ea" />
      <Penguin x={300} y={158} />
      <Penguin x={322} y={160} s={0.85} />
      <Penguin x={342} y={159} s={0.92} />
      <g transform="translate(230 170)" fill="#8b97a6">
        <ellipse cx="0" cy="0" rx="17" ry="7" />
        <circle cx="-14" cy="-4" r="6" />
        <circle cx="-17" cy="-5" r="1" fill="#0d1b2a" />
      </g>
      <g className="art-leap">
        <Fish x={90} y={190} fill="#f2a33a" />
      </g>
      <g stroke="#7fb7d1" strokeOpacity="0.3" strokeWidth="1.2" strokeLinecap="round">
        <path d="M20 214 h50 M90 230 h40 M200 216 h60 M300 232 h50" />
      </g>
      <Snow />
    </svg>
  );
}
