import React from 'react';
import { useReveal } from '../lib/hooks';

/** Fades and lifts its children into place when they scroll into view. */
export default function Reveal({ as = 'div', delay = 0, className = '', style, children, ...rest }) {
  const ref = useReveal();
  const Tag = as;
  return (
    <Tag ref={ref} className={`reveal ${className}`} style={{ ...style, '--reveal-delay': `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  );
}
