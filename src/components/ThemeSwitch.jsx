import React from 'react';
import { useThemePreference } from '../lib/theme';

const OPTIONS = [
  { value: 'system', label: 'System', icon: <path d="M3 5h18v11H3zM8 20h8M12 16v4" /> },
  { value: 'light', label: 'Light', icon: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></> },
  { value: 'dark', label: 'Dark', icon: <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" /> },
];

function Icon({ children }) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

/** Segmented control: System / Light / Dark (toggle buttons). */
export default function ThemeSwitch({ compact = false }) {
  const [pref, setPref] = useThemePreference();
  return (
    <div className={`theme-switch ${compact ? 'theme-switch--compact' : ''}`} role="group" aria-label="Color theme">
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={pref === o.value}
          className="theme-switch__opt"
          onClick={() => setPref(o.value)}
          title={`${o.label} theme`}
        >
          <Icon>{o.icon}</Icon>
          <span className={compact ? 'sr-only' : 'theme-switch__label'}>{o.label}</span>
        </button>
      ))}
    </div>
  );
}
