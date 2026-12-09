import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { ApiService } from '../core/api.service';
import { PushService } from '../core/push.service';
import { AppNotification, NATIONAL, Role } from '../core/models';
import { TPME_URL } from '../core/app-links';
import { DatePipe } from '@angular/common';
import { IconComponent } from '../shared/icon.component';
import { UiPrefsComponent } from '../shared/ui-prefs.component';
import { TPipe } from '../shared/t.pipe';

interface NavItem {
  path: string;
  label: string;
  key: string;
  icon: string;
  roles?: Role[];
  group?: string;
}

const NAV: NavItem[] = [
  { path: '/dashboard', label: 'Dashboard', key: 'nav.dashboard', icon: 'dashboard', group: 'Overview' },
  { path: '/repository', label: 'Harit GyaanKosh', key: 'nav.repository', icon: 'book', group: 'Chronicle' },
  { path: '/newsletters', label: 'Newsletter Studio', key: 'nav.studio', icon: 'template', roles: ['EDITORIAL', 'CEO', 'NATIONAL_ADMIN'], group: 'Chronicle' },
  { path: '/newsletters/compose', label: 'Compose (multi-division)', key: 'nav.compose', icon: 'sparkles', roles: ['EDITORIAL', 'CEO', 'NATIONAL_ADMIN'], group: 'Chronicle' },
  { path: '/news', label: 'CAMPA Chronicle', key: 'nav.chronicle', icon: 'newspaper', group: 'Chronicle' },
  { path: '/manual', label: 'Newsletter Manual', key: 'nav.manual', icon: 'file-text', group: 'Chronicle' },
  { path: '/users', label: 'Users', key: 'nav.users', icon: 'users', roles: ['NATIONAL_ADMIN', 'STATE_REVIEWER'], group: 'Portal' },
  { path: '/agencies', label: 'Agencies & Schemes', key: 'nav.agencies', icon: 'landmark', roles: ['NATIONAL_ADMIN', 'CEO', 'EDITORIAL', 'IT_MEDIA_CELL'], group: 'Portal' },
  { path: '/audit', label: 'Audit Trail', key: 'nav.audit', icon: 'history', group: 'Portal' },
  { path: '/portal-content', label: 'Homepage Content', key: 'nav.portal', icon: 'layout', roles: ['NATIONAL_ADMIN', 'IT_MEDIA_CELL', 'CEO', 'EDITORIAL'], group: 'Portal' },
  { path: '/', label: 'Public Homepage', key: 'nav.home', icon: 'home', group: 'Portal' },
  { path: '/notifications', label: 'Notifications', key: 'nav.notifications', icon: 'bell', group: 'Account' },
  { path: '/profile', label: 'Profile', key: 'nav.profile', icon: 'settings', group: 'Account' },
];

@Component({
  selector: 'app-shell',
  imports: [IconComponent, RouterOutlet, RouterLink, RouterLinkActive, DatePipe, UiPrefsComponent, TPipe],
  template: `
    <div class="shell" [class.open]="menu()">
      <aside class="side no-print">
        <a class="brand" routerLink="/dashboard" (click)="menu.set(false)">
          <img src="assets/logos/campa-logo.png" alt="" />
        @if (auth.user(); as u) {
  <div>
    <b>{{ u.fullName }}</b>
    <small>{{u.role}} · {{u.divisionName}}</small>
  </div>
}
         
        </a>
        <nav>
          @for (n of nav(); track n.path; let i = $index) {
            @if (i === 0 || nav()[i - 1].group !== n.group) { <span class="grp">{{ 'grp.' + n.group!.toLowerCase() | t: n.group! }}</span> }
            <a [routerLink]="n.path" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: n.path === '/' || n.path === '/newsletters' }" (click)="menu.set(false)"><span class="ic"><app-icon [name]="n.icon" [size]="18" /></span><span class="lb">{{ n.key | t: n.label }}</span>
              @if (n.path === '/notifications' && unread()) { <span class="dot">{{ unread() }}</span> }
            </a>
          }
        </nav>
        <div class="me">
          <div class="avatar">{{ initials() }}</div>
          <div class="who"><b>{{ auth.user()?.fullName }}</b><small>{{ auth.user()?.roleLabel }}</small></div>
          <button class="btn sm" (click)="auth.logout()" title="Logout"><app-icon name="logout" /></button>
        </div>
      </aside>
      <div class="scrim" (click)="menu.set(false)"></div>
      <div class="main">
        <header class="top no-print">
          <button class="icon-btn burger" (click)="menu.set(!menu())" aria-label="Menu"><app-icon name="menu" /></button>
          <a class="gov" routerLink="/" title="National CAMPA - Government of India">
            <img class="em" src="assets/logos/emblem-gold.png" alt="National Emblem" />
            <span class="gt"><b>National CAMPA</b><small>MoEF&amp;CC · Government of India</small></span>
          </a>
          <span class="sep hide-m"></span>
          <b class="ttl">{{ titleKey() | t: title() }}</b>
          <span class="spacer"></span>
          <app-ui-prefs />
          @if (!online()) { <span class="offline">{{ 'top.offline' | t }}</span> }
          @if (push.updateReady()) { <button class="btn sm primary" (click)="push.reload()">{{ 'top.update' | t }}</button> }
          <div class="bell-wrap">
            <button class="icon-btn" (click)="toggleBell()" aria-label="Notifications"><app-icon name="bell" /> @if (unread()) {<span class="dot">{{ unread() }}</span>}</button>
            @if (bell()) {
              <div class="bell-pop card">
                <div class="bp-h"><b>{{ 'nav.notifications' | t }}</b><button class="link" (click)="readAll()">{{ 'top.markAll' | t }}</button></div>
                @for (n of items().slice(0, 8); track n.id) {
                  <a class="bp-i" [class.unread]="!n.read" (click)="openN(n)"><b>{{ n.title }}</b><span>{{ n.body }}</span><small>{{ n.createdAt | date: 'dd MMM, HH:mm' }}</small></a>
                } @empty { <p class="muted small" style="padding:.6rem">{{ 'top.allCaught' | t }}</p> }
                <a class="bp-all" routerLink="/notifications" (click)="bell.set(false)">{{ 'top.viewAll' | t }}</a>
              </div>
            }
          </div>
          @if (auth.user(); as u) {
            <a class="user-chip hide-m" routerLink="/" [title]="u.username + (u.email && u.email !== u.username ? ' · ' + u.email : '')">
              <span class="uc-av" aria-hidden="true">{{ initials() }}</span>
              <span class="uc-t"><b>{{ u.fullName }}</b><small>{{ u.roleLabel }}@if (u.stateName && !isNational()) { · {{ u.stateName }} }@if (u.divisionName && !isNational()) { · {{ u.divisionName }} }</small></span>
            </a>
          }
        </header>
        @if (showIosHint()) {
          <div class="ios-hint no-print">
            <app-icon name="phone2" /> Install this app: tap <b>Share</b> <span class="share-ic"><app-icon name="share" [size]="14" /></span> then <b>Add to Home Screen</b> to get push notifications on iPhone.
            <button class="link" (click)="dismissHint()">Got It</button>
          </div>
        } @else if (push.installPrompt()) {
          <div class="ios-hint no-print"><app-icon name="phone2" /> Install CAMPA Chronicle for offline reading & notifications. <button class="btn sm primary" (click)="push.install()">Install</button></div>
        }
        <main class="content"><router-outlet /></main>
      </div>
    </div>
  `,
  styleUrl: './shell.component.scss',
})
export class ShellComponent implements OnInit, OnDestroy {
  auth = inject(AuthService);
  push = inject(PushService);
  readonly tpmeUrl = TPME_URL;
  private api = inject(ApiService);
  private router = inject(Router);

  menu = signal(false);
  bell = signal(false);
  items = signal<AppNotification[]>([]);
  unread = signal(0);
  online = signal(navigator.onLine);
  title = signal('Dashboard');
  titleKey = signal('nav.dashboard');
  hintDismissed = signal(localStorage.getItem('ios.hint') === '1');
  private timer: any;
  private onOnline = () => this.online.set(navigator.onLine);

  nav = computed(() => NAV.filter((n) => !n.roles || this.auth.has(...n.roles)));
  isNational = computed(() => NATIONAL.includes(this.auth.role()!));
  initials = computed(() => (this.auth.user()?.fullName || '?').split(/\s+/).map((x) => x[0]).slice(0, 2).join('').toUpperCase());
  showIosHint = computed(() => this.push.isIos && !this.push.isStandalone && !this.hintDismissed());

  ngOnInit() {
    this.auth.refreshMe();
    this.push.resync();
    this.loadN();
    this.timer = setInterval(() => this.loadN(), 60000);
    window.addEventListener('online', this.onOnline);
    window.addEventListener('offline', this.onOnline);
    this.setTitle(this.router.url);
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe((e: any) => {
      this.setTitle(e.urlAfterRedirects);
      this.loadN();
    });
  }

  ngOnDestroy() {
    clearInterval(this.timer);
    window.removeEventListener('online', this.onOnline);
    window.removeEventListener('offline', this.onOnline);
  }

  private setTitle(url: string) {
    const n = [...NAV].filter((x) => x.path !== '/').sort((a, b) => b.path.length - a.path.length).find((x) => url.startsWith(x.path));
    this.title.set(n?.label || 'CAMPA Chronicle');
    this.titleKey.set(n?.key || 'nav.chronicle');
  }

  async loadN() {
    if (!this.auth.loggedIn()) return;
    try {
      const r = await this.api.get<{ items: AppNotification[]; unread: number }>('/api/notifications');
      this.items.set(r.items);
      this.unread.set(r.unread);
    } catch {
      /* offline */
    }
  }

  toggleBell() {
    this.bell.set(!this.bell());
    if (this.bell()) this.loadN();
  }

  async openN(n: AppNotification) {
    this.bell.set(false);
    if (!n.read) await this.api.post(`/api/notifications/${n.id}/read`).catch(() => {});
    this.loadN();
    if (n.url) this.router.navigateByUrl(n.url);
  }

  async readAll() {
    await this.api.post('/api/notifications/read-all').catch(() => {});
    this.loadN();
  }

  dismissHint() {
    localStorage.setItem('ios.hint', '1');
    this.hintDismissed.set(true);
  }
}
