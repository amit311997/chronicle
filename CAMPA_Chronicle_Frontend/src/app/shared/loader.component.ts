import { Component, OnDestroy, effect, inject, signal } from '@angular/core';
import { LoaderService } from '../core/loader.service';

const TIPS = [
  'Growing green knowledge… 🌱',
  'हरित भारत, समृद्ध भारत',
  'Every sapling tells a story',
  'Compensatory afforestation in progress… 🌳',
  'Gathering stories from the forests',
  'प्रकृति रक्षति रक्षिता',
  'Restoring landscapes, one record at a time',
];

/** Full-screen animated loader (route changes + API calls) and the top progress bar. */
@Component({
  selector: 'app-loader',
  template: `
    <div class="cl-bar" [class.on]="loader.bar()" aria-hidden="true"><i></i></div>
    @if (loader.overlay()) {
      <div class="cl-loader" animate.enter="cl-in" animate.leave="cl-out" role="status" aria-live="polite" aria-label="Loading">
        <div class="cl-stage">
          <div class="cl-orb">
            <span class="cl-ring r1"></span><span class="cl-ring r2"></span><span class="cl-ring r3"></span>
            <span class="cl-orbit o1"><i class="cl-leaf"></i></span>
            <span class="cl-orbit o2"><i class="cl-leaf"></i></span>
            <span class="cl-orbit o3"><i class="cl-leaf"></i></span>
            <span class="cl-core"><img src="assets/logos/campa-logo.png" alt="" /></span>
          </div>
          <div class="cl-grove" aria-hidden="true"><i class="cl-tree"></i><i class="cl-tree"></i><i class="cl-tree"></i><i class="cl-tree"></i><i class="cl-tree"></i></div>
          <div class="cl-title">Harit GyaanKosh</div>
          <div class="cl-sub">National CAMPA · CAMPA Chronicle</div>
          <div class="cl-dots" aria-hidden="true"><i></i><i></i><i></i></div>
          <div class="cl-tip">{{ tip() }}</div>
        </div>
      </div>
    }
  `,
})
export class LoaderComponent implements OnDestroy {
  loader = inject(LoaderService);
  tip = signal(TIPS[0]);
  private timer: any = null;

  constructor() {
    effect(() => {
      clearInterval(this.timer);
      if (!this.loader.overlay()) return;
      let i = Math.floor(Math.random() * TIPS.length);
      this.tip.set(TIPS[i]);
      this.timer = setInterval(() => this.tip.set(TIPS[(i = (i + 1) % TIPS.length)]), 2600);
    });
  }

  ngOnDestroy() {
    clearInterval(this.timer);
  }
}
