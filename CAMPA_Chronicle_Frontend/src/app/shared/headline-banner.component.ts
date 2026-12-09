import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { IconComponent } from './icon.component';

interface Headline {
  id: number;
  slug: string;
  title: string;
  text: string;
}

/** Site-wide "breaking" headline - set by National when publishing a newsletter with the headline option. */
@Component({
  selector: 'app-headline-banner',
  imports: [IconComponent, RouterLink],
  template: `
    @if (h(); as h) {
      @if (!closed()) {
        <div class="headline no-print" role="status">
          <span class="tag">NEW</span>
          <div class="marquee"><a [routerLink]="['/news', h.slug]">{{ h.text }} — Read CAMPA Chronicle »</a></div>
          <button class="x" (click)="close(h.id)" aria-label="Dismiss"><app-icon name="x" /></button>
        </div>
      }
    }
  `,
  styles: [`
    .headline { display:flex; align-items:center; gap:.6rem; background: linear-gradient(90deg,#1b5e20,#2e7d32 60%,#f9a825);
      color:#fff; padding: .45rem .75rem; padding-top: calc(.45rem + env(safe-area-inset-top, 0px)); font-size:.92rem; }
    .tag { background:#ffeb3b; color:#1b5e20; font-weight:700; border-radius:4px; padding:0 .4rem; font-size:.75rem; animation: pulse 1.6s infinite }
    .marquee { flex:1; overflow:hidden; white-space:nowrap }
    .marquee a { color:#fff; text-decoration:none; display:inline-block; padding-left:100%; animation: scroll 22s linear infinite; font-weight:600 }
    .marquee:hover a { animation-play-state: paused }
    .x { background:transparent; border:0; color:#fff; font-size:1rem; cursor:pointer }
    @keyframes scroll { from { transform: translateX(0) } to { transform: translateX(-100%) } }
    @keyframes pulse { 50% { opacity:.55 } }
    @media (prefers-reduced-motion: reduce) { .marquee a { animation:none; padding-left:0 } }
  `],
})
export class HeadlineBannerComponent implements OnInit {
  private http = inject(HttpClient);
  h = signal<Headline | null>(null);
  closed = signal(false);

  ngOnInit() {
    this.http.get<Headline | null>('/api/public/headline').subscribe({
      next: (h) => {
        if (!h) return;
        this.closed.set(sessionStorage.getItem('headline.closed') === String(h.id));
        this.h.set(h);
      },
      error: () => {},
    });
  }

  close(id: number) {
    sessionStorage.setItem('headline.closed', String(id));
    this.closed.set(true);
  }
}
