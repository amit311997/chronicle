import { Injectable, inject, signal } from '@angular/core';
import { SwPush, SwUpdate } from '@angular/service-worker';
import { Router } from '@angular/router';
import { ApiService } from './api.service';

export type PushState = 'unsupported' | 'needs-install' | 'default' | 'denied' | 'subscribed';

/**
 * Web Push for Android, desktop and iOS/iPadOS 16.4+.
 * On iOS, push only works when the PWA is opened from the Home Screen (standalone display mode).
 */
@Injectable({ providedIn: 'root' })
export class PushService {
  private swPush = inject(SwPush);
  private swUpdate = inject(SwUpdate);
  private api = inject(ApiService);
  private router = inject(Router);

  readonly state = signal<PushState>('default');
  readonly installPrompt = signal<any>(null);
  readonly updateReady = signal(false);
  readonly isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  readonly isStandalone = window.matchMedia?.('(display-mode: standalone)').matches || (navigator as any).standalone === true;

  init() {
    window.addEventListener('beforeinstallprompt', (e: any) => {
      e.preventDefault();
      this.installPrompt.set(e);
    });
    if (this.swUpdate.isEnabled) {
      this.swUpdate.versionUpdates.subscribe((v) => {
        if (v.type === 'VERSION_READY') this.updateReady.set(true);
      });
    }
    this.swPush.notificationClicks.subscribe(({ notification }) => {
      const url = (notification?.data as any)?.url;
      if (url) this.router.navigateByUrl(url);
    });
    this.refreshState();
  }

  refreshState() {
    const supported = 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window;
    if (this.isIos && !this.isStandalone) return this.state.set('needs-install');
    if (!supported || !this.swPush.isEnabled) return this.state.set('unsupported');
    if (Notification.permission === 'denied') return this.state.set('denied');
    this.swPush.subscription.subscribe((s) => this.state.set(s ? 'subscribed' : Notification.permission === 'denied' ? 'denied' : 'default'));
  }

  /** Must be called from a user gesture (button click) - required by iOS Safari. */
  async enable(): Promise<boolean> {
    const { publicKey } = await this.api.get<{ publicKey: string }>('/api/push/public-key');
    const sub = await this.swPush.requestSubscription({ serverPublicKey: publicKey });
    const json: any = sub.toJSON();
    await this.api.post('/api/push/subscribe', { endpoint: json.endpoint, keys: json.keys });
    this.state.set('subscribed');
    return true;
  }

  /** Re-associate an existing subscription with the logged-in user. */
  async resync() {
    if (!this.swPush.isEnabled) return;
    this.swPush.subscription.subscribe(async (s) => {
      if (!s) return;
      const json: any = s.toJSON();
      try {
        await this.api.post('/api/push/subscribe', { endpoint: json.endpoint, keys: json.keys });
      } catch {
        /* ignore */
      }
    });
  }

  async disable() {
    if (!this.swPush.isEnabled) return;
    this.swPush.subscription.subscribe(async (s) => {
      if (!s) return;
      await this.api.post('/api/push/unsubscribe', { endpoint: s.endpoint });
      await this.swPush.unsubscribe();
      this.state.set('default');
    });
  }

  async install() {
    const p = this.installPrompt();
    if (!p) return;
    p.prompt();
    await p.userChoice;
    this.installPrompt.set(null);
  }

  reload() {
    document.location.reload();
  }
}
