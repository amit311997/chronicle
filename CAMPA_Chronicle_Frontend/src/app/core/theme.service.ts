import { Injectable, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark';

const KEY = 'ui.theme';

/** Bright / dark mode. Without a saved choice the device setting (prefers-color-scheme) is followed. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private media = window.matchMedia?.('(prefers-color-scheme: dark)');
  readonly mode = signal<ThemeMode>(this.initial());

  constructor() {
    this.apply(this.mode());
    this.media?.addEventListener?.('change', (e) => {
      if (!localStorage.getItem(KEY)) this.apply(e.matches ? 'dark' : 'light');
    });
  }

  private initial(): ThemeMode {
    const saved = localStorage.getItem(KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    return this.media?.matches ? 'dark' : 'light';
  }

  toggle() {
    const next: ThemeMode = this.mode() === 'dark' ? 'light' : 'dark';
    localStorage.setItem(KEY, next);
    this.apply(next);
  }

  private apply(m: ThemeMode) {
    this.mode.set(m);
    document.documentElement.dataset['theme'] = m;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', m === 'dark' ? '#0f1510' : '#2e7d32');
  }
}
