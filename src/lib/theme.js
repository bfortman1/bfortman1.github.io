// Theme preference: 'system' (default), 'light', or 'dark'.
// The initial value is applied by an inline script in index.html before first paint.
import { useEffect, useSyncExternalStore } from 'react';

const KEY = 'ai-theme';
const listeners = new Set();
const media = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null;

function read() {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : 'system';
  } catch {
    return 'system';
  }
}

let preference = typeof window !== 'undefined' ? read() : 'system';

export function resolvedTheme(pref = preference) {
  if (pref === 'system') return media && media.matches ? 'dark' : 'light';
  return pref;
}

function apply() {
  const root = document.documentElement;
  if (preference === 'system') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', preference);
  root.style.colorScheme = resolvedTheme();
  const meta = document.querySelector('meta[name="theme-color"]:not([media])');
  if (meta) meta.setAttribute('content', resolvedTheme() === 'dark' ? '#0b0b0d' : '#f6f5f1');
  window.dispatchEvent(new CustomEvent('themechange', { detail: resolvedTheme() }));
  listeners.forEach((l) => l());
}

export function setThemePreference(next) {
  preference = next;
  try {
    if (next === 'system') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, next);
  } catch {
    /* storage unavailable: preference lasts for this visit only */
  }
  apply();
}

if (media) {
  media.addEventListener('change', () => {
    if (preference === 'system') apply();
  });
}

function subscribe(l) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useThemePreference() {
  const pref = useSyncExternalStore(subscribe, () => preference, () => 'system');
  useEffect(() => {
    apply();
  }, []);
  return [pref, setThemePreference];
}

/** Calls `fn(resolved)` whenever the effective light/dark theme changes. */
export function onThemeChange(fn) {
  const handler = (e) => fn(e.detail);
  window.addEventListener('themechange', handler);
  return () => window.removeEventListener('themechange', handler);
}
