import { HttpContextToken, HttpInterceptorFn } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';

export type LoaderMode = 'overlay' | 'bar' | 'none';

/** Per-request override: `this.http.get(url, { context: new HttpContext().set(LOADER_MODE, 'none') })`. */
export const LOADER_MODE = new HttpContextToken<LoaderMode | null>(() => null);

/** Background / as-you-type calls that must never show the loader. */
const SILENT = [
  '/api/notifications', '/api/chat', '/api/public/chat', '/api/lang/transliterate', '/api/lang/status',
  '/api/auth/captcha', '/api/auth/me', '/api/push', '/api/public/headline',
];
/** Calls that have their own progress UI - only the slim top bar. */
const BAR_ONLY = ['/api/files'];

const SHOW_DELAY = 160;
const MIN_VISIBLE = 650;
const HIDE_GRACE = 140;
const WATCHDOG = 20000;

/** Global page loader: route changes + API calls -> full-screen animated loader and a top progress bar. */
@Injectable({ providedIn: 'root' })
export class LoaderService {
  private overlayCount = signal(0);
  private barCount = signal(0);
  private navigating = signal(true);
  private firstLoad = true;
  private shownAt = 0;
  private showTimer: any = null;
  private hideTimer: any = null;
  private watchdog: any = null;
  private stuck = false;
  readonly enabled = typeof location === 'undefined' || !location.pathname.startsWith('/print/');

  /** Full-screen loader visible (debounced so quick calls don't flash). */
  readonly overlay = signal(false);
  /** Slim top progress bar. */
  readonly bar = computed(() => this.enabled && (this.navigating() || this.overlayCount() > 0 || this.barCount() > 0));

  setNavigating(v: boolean) {
    this.navigating.set(v);
    this.sync();
  }

  begin(mode: LoaderMode) {
    if (mode === 'overlay') this.overlayCount.update((n) => n + 1);
    else if (mode === 'bar') this.barCount.update((n) => n + 1);
    this.sync();
  }

  end(mode: LoaderMode) {
    if (mode === 'overlay') this.overlayCount.update((n) => Math.max(0, n - 1));
    else if (mode === 'bar') this.barCount.update((n) => Math.max(0, n - 1));
    this.sync();
  }

  /** Wrap any long-running promise (non-HTTP work) with the loader. */
  async track<T>(p: Promise<T>): Promise<T> {
    this.begin('overlay');
    try {
      return await p;
    } finally {
      this.end('overlay');
    }
  }

  private sync() {
    if (!this.enabled) {
      this.removeBoot();
      return;
    }
    const busy = this.navigating() || this.overlayCount() > 0;
    if (busy) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
      if (!this.firstLoad && !this.overlay() && !this.showTimer) {
        this.showTimer = setTimeout(() => {
          this.showTimer = null;
          if ((this.navigating() || this.overlayCount() > 0) && !this.stuck) {
            this.shownAt = Date.now();
            this.overlay.set(true);
            clearTimeout(this.watchdog);
            // A hung request must never lock the screen: drop the overlay (top bar keeps running).
            this.watchdog = setTimeout(() => {
              if (this.overlay()) {
                this.stuck = true;
                this.overlay.set(false);
              }
            }, WATCHDOG);
          }
        }, SHOW_DELAY);
      }
      return;
    }
    clearTimeout(this.showTimer);
    this.showTimer = null;
    this.stuck = false;
    if (this.hideTimer) return;
    if (this.firstLoad) {
      // Boot loader (index.html) stays until the first page and its data are ready.
      const wait = Math.max(HIDE_GRACE, MIN_VISIBLE - performance.now());
      this.hideTimer = setTimeout(() => {
        this.hideTimer = null;
        if (this.navigating() || this.overlayCount() > 0) return;
        this.firstLoad = false;
        this.removeBoot();
      }, wait);
    } else if (this.overlay()) {
      const wait = Math.max(HIDE_GRACE, MIN_VISIBLE - (Date.now() - this.shownAt));
      this.hideTimer = setTimeout(() => {
        this.hideTimer = null;
        if (!this.navigating() && this.overlayCount() === 0) this.overlay.set(false);
      }, wait);
    }
  }

  private removeBoot() {
    const el = typeof document !== 'undefined' ? document.getElementById('boot-loader') : null;
    if (!el) return;
    el.classList.add('bl-out');
    setTimeout(() => el.remove(), 450);
  }
}

function modeFor(url: string, method: string): LoaderMode {
  const path = url.replace(/^https?:\/\/[^/]+/, '');
  if (!path.startsWith('/api/')) return 'none';
  if (SILENT.some((p) => path.startsWith(p))) return 'none';
  if (BAR_ONLY.some((p) => path.startsWith(p)) && method !== 'GET') return 'bar';
  return 'overlay';
}

export const loaderInterceptor: HttpInterceptorFn = (req, next) => {
  const loader = inject(LoaderService);
  const mode = req.context.get(LOADER_MODE) ?? modeFor(req.url, req.method);
  if (mode === 'none' || !loader.enabled) return next(req);
  loader.begin(mode);
  return next(req).pipe(finalize(() => loader.end(mode)));
};
