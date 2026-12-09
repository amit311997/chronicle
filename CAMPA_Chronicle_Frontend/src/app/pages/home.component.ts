import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { PushService } from '../core/push.service';
import { PortalItem } from '../core/models';
import { TPME_URL } from '../core/app-links';
import { IconComponent } from '../shared/icon.component';
import { GovHeaderComponent } from '../shared/gov-header.component';
import { GovFooterComponent } from '../shared/gov-footer.component';
import { environment } from '../../environments/environment';

interface HomeData {
  items: Record<PortalItem['type'], PortalItem[]>;
  stats: {
    stories: number; storiesByStatus: Record<string, number>; states: number; divisions: number;
    activities: number; repositoryApproved: number; newslettersPublished: number;
    byComponent: { name: string; count: number }[];
    byState: { name: string; count: number }[];
  };
  latestIssues: { title: string; slug: string; subtitle?: string; issueLabel?: string; theme?: string; coverAttachmentId?: number; publishedAt?: string }[];
}

const STATUS_COLORS: Record<string, string> = {
  DRAFT: '#b0bec5', SUBMITTED: '#ffb74d', APPROVED: '#43a047', RETURNED: '#e57373', REJECTED: '#8d6e63',
};
const COMPONENT_COLORS = ['#2e7d32', '#7cb342', '#fbc02d', '#fb8c00', '#1565c0', '#8e24aa', '#00897b', '#6d4c41', '#e53935'];

@Component({
  selector: 'app-home',
  imports: [RouterLink, DatePipe, IconComponent, GovHeaderComponent, GovFooterComponent],
  template: `
    <app-gov-header />
    <main id="main">
      <!-- hero slider -->
      <section class="hero" (mouseenter)="pause = true" (mouseleave)="pause = false" aria-roledescription="carousel">
        @for (s of slides(); track $index; let i = $index) {
          <div class="slide" [class.on]="i === idx()" [attr.aria-hidden]="i !== idx()">
            <img [src]="slideImg(s)" alt="" [attr.loading]="i === 0 ? 'eager' : 'lazy'" />
            <div class="shade"></div>
            <div class="cap wrap">
              <span class="kicker"><app-icon name="leaf" [size]="14" /> National CAMPA</span>
              <h1>{{ s.title }}</h1>
              @if (s.subtitle) { <p>{{ s.subtitle }}</p> }
              <div class="cta">
                @if (s.url) { <a class="btn primary lg" [href]="s.url"><app-icon name="arrow-right" /> Explore</a> }
              </div>
            </div>
          </div>
        }
        @if (slides().length > 1) {
          <button class="nav prev" (click)="go(-1)" aria-label="Previous slide"><app-icon name="chevron-left" [size]="26" /></button>
          <button class="nav next" (click)="go(1)" aria-label="Next slide"><app-icon name="chevron-right" [size]="26" /></button>
          <div class="dots">@for (s of slides(); track $index; let i = $index) { <button [class.on]="i === idx()" (click)="idx.set(i)" [attr.aria-label]="'Slide ' + (i + 1)"></button> }</div>
        }
      </section>

      <!-- ministers strip -->
      @if (ministers().length) {
        <section class="ministers">
          <div class="wrap mrow">
            <h2><app-icon name="landmark" /> Hon'ble Ministers</h2>
            <div class="mlist">
              @for (m of ministers(); track m.id) {
                <div class="person">
                  @if (m.imageId) { <img [src]="file(m.imageId)" [alt]="m.title" /> } @else { <span class="avatar">{{ initials(m.title) }}</span> }
                  <div><b>{{ m.title }}</b><small>{{ m.subtitle }}</small></div>
                </div>
              }
            </div>
          </div>
        </section>
      }

      <!-- notice board / events / officials -->
      <section class="wrap three">
        <div class="panel" id="notices">
          <div class="ph"><h3><app-icon name="megaphone" /> Notice Board</h3><span class="live"><i></i> Latest</span></div>
          <div class="ticker" [class.paused]="tickPause()" (mouseenter)="tickPause.set(true)" (mouseleave)="tickPause.set(false)" (focusin)="tickPause.set(true)" (focusout)="tickPause.set(false)">
            <ul [class.scroll]="notices().length > 4" [style.animation-duration.s]="notices().length * 4">
              @for (n of tickerNotices(); track $index) {
                <li>
                  <a [href]="link(n)" [attr.target]="link(n) === '#' ? null : '_blank'" rel="noopener">
                    <app-icon [name]="n.attachmentId ? 'pdf' : 'chevron-right'" [size]="16" />
                    <span>{{ n.title }} @if (n.highlight) { <em class="new">NEW</em> }</span>
                  </a>
                  @if (n.itemDate) { <small><app-icon name="calendar" [size]="12" /> {{ n.itemDate | date: 'dd MMM yyyy' }}</small> }
                </li>
              } @empty { <li class="muted">No notices.</li> }
            </ul>
          </div>
        </div>

        <div class="panel" id="events">
          <div class="ph"><h3><app-icon name="calendar-days" /> Conferences &amp; Workshops</h3></div>
          <ul class="events">
            @for (e of events(); track e.id) {
              <li>
                <div class="date"><b>{{ e.itemDate | date: 'dd' }}</b><span>{{ e.itemDate | date: 'MMM yy' }}</span></div>
                <div class="ev">
                  <a [href]="link(e)" [attr.target]="link(e) === '#' ? null : '_blank'" rel="noopener">{{ e.title }}</a>
                  <small>@if (e.subtitle) { <app-icon name="pin" [size]="12" /> {{ e.subtitle }} }
                    @if (e.attachmentId) { <span class="fileinfo"><app-icon name="pdf" [size]="12" /> {{ ext(e.attachmentName) }}, {{ size(e.attachmentSize) }}</span> }</small>
                </div>
              </li>
            } @empty { <li class="muted">No events listed.</li> }
          </ul>
        </div>

        <div class="panel">
          <div class="ph"><h3><app-icon name="users" /> Leadership</h3></div>
          <div class="officials">
            @for (d of dignitaries(); track d.id) {
              <div class="official">
                @if (d.imageId) { <img [src]="file(d.imageId)" [alt]="d.title" /> } @else { <span class="avatar lg">{{ initials(d.title) }}</span> }
                <div><b>{{ d.title }}</b><small>{{ d.subtitle }}</small></div>
              </div>
            }
          </div>
        </div>
        <!-- RESOURCES PANEL -->
<div class="panel" id="resources">

  <div class="ph">
    <h3>
      <app-icon name="book" />
      Resources
    </h3>
  </div>

  <div class="officials">

    @for (r of resources(); track r.id) {

      <div class="official">

        <span class="avatar lg">
          <app-icon name="pdf" [size]="28" />
        </span>

        <div>
          <b>{{ r.title }}</b>

          <small>{{ r.subtitle }}</small>

          <a
            [href]="r.url"
            [attr.download]="r.title + '.pdf'"
            class="resource-download"
          >
            <app-icon name="download" [size]="14" />
            Download PDF
          </a>
        </div>

      </div>

    } @empty {

      <p class="muted">
        No resources available.
      </p>

    }

  </div>

</div>
      </section>

      <!-- live dashboard -->
    

      <!-- quick access -->
     
    </main>
    <app-gov-footer />
  `,
  styleUrl: './home.component.scss',
})
export class HomeComponent implements OnInit, OnDestroy {
  private api = inject(ApiService);
  push = inject(PushService);
  readonly tpmeUrl = TPME_URL;
  data = signal<HomeData | null>(null);
  idx = signal(0);
  tickPause = signal(false);
  pause = false;
  private timer: any;

  slides = computed(() => {
    const s = this.data()?.items.SLIDE || [];
    return s.length ? s : [{ type: 'SLIDE', title: 'National CAMPA - CAMPA Chronicle', subtitle: 'Stories of compensatory afforestation across India', description: 'assets/home/slide-forest.svg' } as PortalItem];
  });
  ministers = computed(() => this.data()?.items.MINISTER || []);
  dignitaries = computed(() => this.data()?.items.DIGNITARY || []);
  notices = computed(() => this.data()?.items.NOTICE || []);
  tickerNotices = computed(() => (this.notices().length > 4 ? [...this.notices(), ...this.notices()] : this.notices()));
  events = computed(() => this.data()?.items.EVENT || []);
  links = computed(() => this.data()?.items.LINK || []);

  kpis = computed(() => {
    const s = this.data()?.stats;
    if (!s) return [];
    return [
      { label: 'Stories submitted', value: String(s.stories), icon: 'book', color: '#2e7d32' },
      { label: 'Divisions contributing', value: String(s.divisions), icon: 'trees', color: '#f9a825' },
      { label: 'States / UTs covered', value: String(s.states), icon: 'map', color: '#1565c0' },
      { label: 'CAMPA activities', value: String(s.activities), icon: 'sprout', color: '#00897b' },
      { label: 'Knowledge items approved', value: String(s.repositoryApproved), icon: 'book', color: '#6d4c41' },
      { label: 'Chronicle issues published', value: String(s.newslettersPublished), icon: 'newspaper', color: '#8e24aa' },
    ];
  });

  statusList = computed(() => {
    const m = this.data()?.stats.storiesByStatus || {};
    return Object.entries(m).filter(([, c]) => c > 0).map(([name, count]) => ({
      name, count, color: STATUS_COLORS[name] || '#9e9e9e', label: name.charAt(0) + name.slice(1).toLowerCase(),
    }));
  });
  // Resources data - Frontend only
resourceData = [
  {
    id: 1,
    title: 'CAMPA Guidelines',
    subtitle: 'National CAMPA Guidelines',
    url: '/assets/resources/campa-guidelines.pdf'
  },
  {
    id: 2,
    title: 'CAMPA Annual Report',
    subtitle: 'Annual Report PDF',
    url: '/assets/resources/campa-annual-report.pdf'
  },
  {
    id: 3,
    title: 'CAMPA Rules',
    subtitle: 'Rules and Regulations',
    url: '/assets/resources/campa-rules.pdf'
  }
];

resources = computed(() => this.resourceData);
  donut = computed(() => {
    const l = this.statusList();
    const total = l.reduce((a, b) => a + b.count, 0);
    if (!total) return 'conic-gradient(#e0e0e0 0 100%)';
    let acc = 0;
    return 'conic-gradient(' + l.map((s) => { const from = acc; acc += (s.count / total) * 100; return `${s.color} ${from}% ${acc}%`; }).join(',') + ')';
  });

  componentList = computed(() => {
    const g = this.data()?.stats.byComponent || [];
    const max = Math.max(1, ...g.map((x) => x.count));
    return g.map((x, i) => ({ name: x.name, count: x.count, pct: (x.count / max) * 100, color: COMPONENT_COLORS[i % COMPONENT_COLORS.length] }));
  });

  maxState = computed(() => Math.max(1, ...(this.data()?.stats.byState || []).map((s) => s.count)));

  async ngOnInit() {
    try {
      this.data.set(await this.api.get<HomeData>('/api/public/home'));
    } catch {
      /* offline: fallback slide only */
    }
    this.timer = setInterval(() => { if (!this.pause && !document.hidden) this.go(1); }, 6000);
  }

  ngOnDestroy() {
    clearInterval(this.timer);
  }

  go(d: number) {
    const n = this.slides().length;
    this.idx.set((this.idx() + d + n) % n);
  }

  slideImg(s: PortalItem) {
    return s.imageId ? this.file(s.imageId) : s.description || 'assets/home/slide-forest.svg';
  }

  file(id: number) {
    return `${environment.apiUrl}/public/files/${id}`;
  }

  link(i: PortalItem) {
    return i.attachmentId ? this.file(i.attachmentId) : i.url || '#';
  }

  initials(n: string) {
    return n.replace(/^(Shri|Smt\.?|Dr\.?|Ms\.?|Mr\.?)\s+/i, '').split(/\s+/).map((x) => x[0]).slice(0, 2).join('').toUpperCase();
  }

  ext(n?: string | null) {
    return (n?.split('.').pop() || 'file').toUpperCase();
  }

  size(b?: number | null) {
    if (!b) return '';
    return b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
  }
}
