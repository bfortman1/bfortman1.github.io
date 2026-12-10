import React from 'react';
import { Link } from 'react-router-dom';
import { useMagnetic } from '../lib/hooks';

/** Pill button. Internal routes use <Link>; `href` renders an external link. */
export default function Button({ to, href, variant = 'primary', children, external = false, ...rest }) {
  const ref = useMagnetic(0.18);
  const className = `pill pill--${variant}`;
  const inner = (
    <>
      <span>{children}</span>
      {external && (
        <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true">
          <path d="M3 9L9 3M4 3h5v5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )}
    </>
  );
  if (to) {
    return (
      <Link ref={ref} to={to} className={className} {...rest}>
        {inner}
      </Link>
    );
  }
  return (
    <a ref={ref} href={href} className={className} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>
      {inner}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}
