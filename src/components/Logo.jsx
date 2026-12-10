import React from 'react';
import { AMPERSAND_PATH, AMPERSAND_STROKE } from '../art/ampersand';

export function LogoMark({ size = 28, className = '', draw = false }) {
  return (
    <svg
      className={`logo-mark ${draw ? 'logo-mark--draw' : ''} ${className}`}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d={AMPERSAND_PATH}
        pathLength="1"
        fill="none"
        stroke="currentColor"
        strokeWidth={AMPERSAND_STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle className="logo-mark__dot" cx="82" cy="88" r="4.5" />
    </svg>
  );
}

export default function Logo() {
  return (
    <span className="logo">
      <LogoMark />
      <span className="logo__word">
        Ampersand<span className="logo__hyphen">-</span>Interactive
      </span>
    </span>
  );
}
