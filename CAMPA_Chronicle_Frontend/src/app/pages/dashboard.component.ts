import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { BarChartComponent, BarDatum, DonutComponent } from '../shared/charts.component';
import { DataTableComponent, Col } from '../shared/data-table.component';
import { ContentItem, FIN_YEARS, NATIONAL, NEWS_COMPONENTS, QUARTERS, ROLE_LABELS, Role, User } from '../core/models';
import { IconComponent } from '../shared/icon.component';
import { LocationPickerComponent } from '../shared/location-picker.component';
import { AuditEntry, actionLabel, actionTone } from '../shared/audit-trail.component';

const STATUS_COLORS: Record<string, string> = {
  DRAFT: '#f9a825', SUBMITTED: '#0277bd', APPROVED: '#2e7d32', RETURNED: '#c62828', REJECTED: '#4e342e',
  PENDING_APPROVAL: '#0277bd', PUBLISHED: '#2e7d32', ARCHIVED: '#78909c',
};

@Component({
  selector: 'app-dashboard',
  imports: [IconComponent, RouterLink, FormsModule, BarChartComponent, DonutComponent, DataTableComponent, LocationPickerComponent],
  template: `
    <div class="page-head">
      <div><h2>Dashboard</h2><p class="muted">Harit GyaanKosh and CAMPA Chronicle at a glance</p></div>
      <div class="actions">
        <a class="btn primary" routerLink="/repository/new"><app-icon name="plus" /> Submit to Harit GyaanKosh</a>
        @if (auth.has('EDITORIAL', 'CEO', 'NATIONAL_ADMIN')) {
          <a class="btn" routerLink="/newsletters/compose"><app-icon name="sparkles" /> Compose (Multi-Division)</a>
          <a class="btn" routerLink="/newsletters"><app-icon name="newspaper" /> Newsletter Studio</a>
        }
      </div>
    </div>

    @if (auth.user(); as u) {
      <section class="card me" aria-label="Logged-in user details">
        <div class="me-id">
          <span class="avatar" aria-hidden="true">{{ initials(u.fullName) }}</span>
          <div><small>Logged in as</small><b>{{ u.fullName }}</b><span class="role">{{ roleLabel(u) }}</span></div>
        </div>
        <dl class="me-grid">
          <div><dt>Username</dt><dd>{{ u.username }}</dd></div>
          @if (u.designation) { <div><dt>Designation</dt><dd>{{ u.designation }}</dd></div> }
          @if (u.organisation) { <div><dt>Organisation</dt><dd>{{ u.organisation }}</dd></div> }
          @if (u.email) { <div><dt>E-mail</dt><dd>{{ u.email }}</dd></div> }
          @if (u.mobile) { <div><dt>Mobile</dt><dd>{{ u.mobile }}</dd></div> }
          <div><dt>Jurisdiction</dt><dd>{{ jurisdiction(u) }}</dd></div>
          <div><dt>Login Type</dt><dd>{{ u.source === 'PARIVESH' ? 'PARIVESH Single Sign-On' : 'Chronicle Account' }}</dd></div>
          @if (u.lastLoginAt) { <div><dt>Last Login</dt><dd>{{ when(u.lastLoginAt) }}</dd></div> }
        </dl>
      </section>
    }

    <section class="card filters" aria-label="Dashboard filters">
      <span class="f-title"><app-icon name="filter" [size]="16" /> Filters</span>
      <select [(ngModel)]="finYear" (ngModelChange)="reload()" aria-label="Financial Year"><option value="">All Financial Years</option>@for (y of years; track y) { <option [value]="y">{{ y }}</option> }</select>
      <select [(ngModel)]="quarter" (ngModelChange)="reload()" aria-label="Quarter"><option value="">All Quarters</option>@for (q of quarters; track q.value) { <option [value]="q.value">{{ q.label }}</option> }</select>
      @if (isEditor()) {
        <select [(ngModel)]="component" (ngModelChange)="reload()" aria-label="Component"><option value="">All Components</option>@for (c of comps; track c.value) { <option [value]="c.value">{{ c.label }}</option> }</select>
      }
      @if (auth.role() !== 'DFO') {
        <app-location-picker [filter]="true" [(stateName)]="fState" [(circleName)]="fCircle" [(divisionName)]="fDivision" [lockState]="auth.role() === 'STATE_REVIEWER'" (stateNameChange)="reload()" (circleNameChange)="reload()" (divisionNameChange)="reload()" />
      }
      @if (active()) { <button class="btn sm" type="button" (click)="reset()"><app-icon name="x" [size]="14" /> Reset</button> }
    </section>

    @if (s(); as s) {
      <div class="kpis">
        <a class="kpi" routerLink="/repository"><small>Repository Items</small><b>{{ s.repositoryTotal || 0 }}</b><span>{{ s.repository?.APPROVED || 0 }} approved</span></a>
        <a class="kpi" routerLink="/repository" [queryParams]="{ status: 'SUBMITTED' }"><small>Awaiting Review</small><b>{{ s.repository?.SUBMITTED || 0 }}</b><span>with State/UT CAMPA, IT Cell or Editorial</span></a>
        <a class="kpi" routerLink="/repository" [queryParams]="{ status: 'RETURNED' }"><small>Drafts / Returned</small><b>{{ (s.repository?.DRAFT || 0) + (s.repository?.RETURNED || 0) }}</b><span>need action</span></a>
        <div class="kpi"><small>Newsletters</small><b>{{ s.newsletters?.PUBLISHED || 0 }}</b><span>published · {{ s.newsletters?.PENDING_APPROVAL || 0 }} pending</span></div>
        <a class="kpi rej" routerLink="/repository" [queryParams]="{ status: 'REJECTED' }" title="View rejected items">
          <small><app-icon name="x-circle" [size]="13" /> Rejected</small><b>{{ s.repository?.REJECTED || 0 }}</b>
          <span>repository items@if (s.newsletters?.REJECTED || s.newsletters?.RETURNED) { · {{ (s.newsletters?.REJECTED || 0) + (s.newsletters?.RETURNED || 0) }} newsletter(s) returned }</span></a>
      </div>

      <div class="grid2">
        <div class="card"><h3>Repository Status</h3><app-donut [data]="statusData()" caption="items" /></div>
        <div class="card"><h3>Harit GyaanKosh by Component</h3><app-bar-chart [data]="componentData()" color="#6a1b9a" /></div>
        <div class="card"><h3>By State/UT</h3><app-bar-chart [data]="stateData()" color="#f9a825" /></div>
        <div class="card"><h3>By Circle</h3><app-bar-chart [data]="circleData()" color="#2e7d32" /></div>
        <div class="card"><h3>By Quarter</h3><app-bar-chart [data]="quarterData()" color="#0277bd" /></div>
        <div class="card"><h3>Newsletters</h3><app-donut [data]="nlData()" caption="items" /></div>
        @if (s.users) { <div class="card"><h3>Users by Role</h3><app-bar-chart [data]="userData()" color="#00838f" /></div> }
      </div>

      <div class="card">
        <h3>Division-wise Contributions</h3>
        <app-data-table title="Division-wise Contributions" [columns]="divCols" [rows]="s.byDivision || []" [pivot]="{ rows: ['name'], values: [{ key: 'count', fn: 'sum' }, { key: 'approved', fn: 'sum' }] }" />
      </div>
    }

    <div class="card">
      <h3>Recent Repository Items</h3>
      <app-data-table title="Recent Repository Items" [columns]="itemCols" [rows]="recent()" [clickable]="true" (rowClick)="open($event)" />
    </div>

    @if (activity().length) {
      <div class="card">
        <div class="act-head"><h3><app-icon name="history" /> Recent Activity</h3><a routerLink="/audit">Full Audit Trail <app-icon name="arrow-right" [size]="14" /></a></div>
        <ul class="act">
          @for (a of activity(); track a.id) {
            <li [class]="tone(a.action)"><b>{{ actLabel(a.action) }}</b> · {{ a.entityTitle || '#' + a.entityId }}
              <small>{{ a.actorName || 'System' }} · {{ when(a.at) }}</small></li>
          }
        </ul>
      </div>
    }
  `,
  styles: [`
    .me { display:flex; flex-wrap:wrap; gap:1rem 2rem; align-items:center; border-top:4px solid var(--brand); margin-bottom:1rem }
    .me-id { display:flex; gap:.8rem; align-items:center; min-width:240px }
    .me-id small { display:block; font-size:.7rem; text-transform:uppercase; letter-spacing:.05em; color:var(--muted) }
    .me-id b { display:block; font-size:1.15rem }
    .me-id .role { display:inline-block; margin-top:.2rem; font-size:.75rem; font-weight:700; color:var(--brand); background:color-mix(in srgb, var(--brand) 12%, var(--card)); padding:.1rem .55rem; border-radius:10px }
    .avatar { width:3rem; height:3rem; border-radius:50%; display:grid; place-items:center; background:var(--brand); color:#fff; font-weight:700; font-size:1.05rem; flex:none }
    .me-grid { flex:1; display:grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap:.5rem 1rem; margin:0 }
    .me-grid dt { font-size:.7rem; text-transform:uppercase; letter-spacing:.04em; color:var(--muted) }
    .me-grid dd { margin:0; font-weight:600; font-size:.88rem; overflow-wrap:anywhere }
    .kpis { display:grid; grid-template-columns: repeat(auto-fill, minmax(165px, 1fr)); gap:.7rem; margin-bottom:1rem }
    .kpi { background:var(--card); border-radius:14px; padding:.9rem; border-left:5px solid var(--brand); box-shadow: var(--shadow); color:inherit; text-decoration:none; transition: transform .15s }
    a.kpi:hover { transform: translateY(-2px) }
    .kpi small { color:var(--muted); display:block; font-size:.75rem } .kpi b { font-size:1.7rem; color:var(--brand) }
    .kpi span { display:block; font-size:.72rem; color:var(--muted) }
    .kpi:nth-child(2) { border-color:#0277bd } .kpi:nth-child(3) { border-color:#f9a825 } .kpi:nth-child(4) { border-color:#6a1b9a }
    .kpi.rej { border-color:#c62828; background: linear-gradient(135deg, rgba(198,40,40,.08), transparent 70%), var(--card) }
    .kpi.rej b, .kpi.rej small { color:#c62828 } .kpi.rej small app-icon { vertical-align:-2px }
    .act-head { display:flex; justify-content:space-between; align-items:center } .act-head a { font-size:.85rem; font-weight:600; display:inline-flex; gap:.25rem; align-items:center }
    .act { list-style:none; margin:0; padding:0 } .act li { padding:.45rem 0 .45rem .7rem; border-left:3px solid var(--line, #dde5df); margin-bottom:.3rem; font-size:.88rem }
    .act li small { display:block; color:var(--muted) } .act li.ok { border-color:#2e7d32 } .act li.bad { border-color:#c62828 } .act li.warn { border-color:#ef8f00 } .act li.info { border-color:#1565c0 }
    .act li.bad b { color:#c62828 } .act li.ok b { color:#2e7d32 }
    .grid2 { display:grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap:1rem; margin-bottom:1rem }
    .grid2 .card { margin:0 } h3 { margin-top:0; font-size:1rem; color:var(--brand) }
    .filters { display:flex; flex-wrap:wrap; gap:.5rem; align-items:flex-end; margin-bottom:1rem }
    .filters .f-title { display:inline-flex; gap:.3rem; align-items:center; font-weight:700; color:var(--brand); align-self:center; margin-right:.3rem }
    .filters select { flex:1 1 160px; max-width:240px }
  `],
})
export class DashboardComponent implements OnInit {
  auth = inject(AuthService);
  private api = inject(ApiService);
  private router = inject(Router);
  s = signal<any>(null);
  recent = signal<ContentItem[]>([]);
  activity = signal<AuditEntry[]>([]);
  actLabel = actionLabel;
  tone = actionTone;
  divCols: Col[] = [
    { key: 'name', label: 'Division' },
    { key: 'count', label: 'Items', type: 'number' },
    { key: 'approved', label: 'Approved', type: 'number' },
  ];

  itemCols: Col[] = [
    { key: 'title', label: 'Title' },
    { key: 'componentLabel', label: 'Component', hideMobile: true },
    { key: 'stateName', label: 'State / UT', hideMobile: true },
    { key: 'divisionName', label: 'Division', hideMobile: true },
    { key: 'submittedByName', label: 'By', hideMobile: true },
    { key: 'status', label: 'Status', type: 'badge' },
    { key: 'updatedAt', label: 'Updated', type: 'date', hideMobile: true },
  ];

  divisionCount = computed(() => (this.s()?.byDivision || []).filter((d: any) => d.name !== 'Unspecified').length);
  stateCount = computed(() => (this.s()?.byState || []).filter((d: any) => d.name !== 'Unspecified').length);
  statusData = computed<BarDatum[]>(() => Object.entries<number>(this.s()?.repository || {}).filter(([, v]) => v > 0).map(([k, v]) => ({ label: k, value: v, color: STATUS_COLORS[k] })));
  nlData = computed<BarDatum[]>(() => Object.entries<number>(this.s()?.newsletters || {}).filter(([, v]) => v > 0).map(([k, v]) => ({ label: k.replace('_', ' '), value: v, color: STATUS_COLORS[k] })));
  componentData = computed<BarDatum[]>(() => Object.entries<number>(this.s()?.repositoryByComponent || {}).map(([k, v]) => ({ label: k, value: v })));
  stateData = computed<BarDatum[]>(() => (this.s()?.byState || []).slice(0, 8).map((a: any) => ({ label: a.name, value: a.count })));
  circleData = computed<BarDatum[]>(() => (this.s()?.byCircle || []).slice(0, 8).map((a: any) => ({ label: a.name, value: a.count })));
  quarterData = computed<BarDatum[]>(() => Object.entries<number>(this.s()?.byQuarter || {}).map(([k, v]) => ({ label: QUARTERS.find((q) => q.value === k)?.label || k, value: v })));
  userData = computed<BarDatum[]>(() => Object.entries<number>(this.s()?.users || {}).filter(([, v]) => v > 0).map(([k, v]) => ({ label: ROLE_LABELS[k as Role] || k, value: v })));

  years = FIN_YEARS;
  quarters = QUARTERS;
  comps = NEWS_COMPONENTS;
  finYear = '';
  quarter = '';
  component = '';
  fState: string | null = null;
  fCircle: string | null = null;
  fDivision: string | null = null;
  private filterRev = signal(0);
  private reloadTimer: any;
  isEditor = computed(() => this.auth.has('EDITORIAL', 'CEO', 'NATIONAL_ADMIN'));
  active = computed(() => {
    this.filterRev();
    const lockedState = this.auth.role() === 'STATE_REVIEWER';
    return !!(this.finYear || this.quarter || this.component || (this.fState && !lockedState) || this.fCircle || this.fDivision);
  });

  async ngOnInit() {
    this.auth.refreshMe();
    if (this.auth.role() === 'STATE_REVIEWER') this.fState = this.auth.user()?.stateName ?? null;
    await this.load();
    try {
      this.activity.set((await this.api.get<AuditEntry[]>('/api/audit')).filter((a) => a.action !== 'LOGIN').slice(0, 8));
    } catch {
      this.activity.set([]);
    }
  }

  private params() {
    return { finYear: this.finYear, quarter: this.quarter, component: this.component, state: this.fState || '', circle: this.fCircle || '', division: this.fDivision || '' };
  }

  async load() {
    this.filterRev.update((v) => v + 1);
    const p = this.params();
    const [stats, items] = await Promise.all([
      this.api.get('/api/dashboard', p).catch(() => null),
      this.api.get<ContentItem[]>('/api/content', p).catch(() => [] as ContentItem[]),
    ]);
    this.s.set(stats);
    this.recent.set(items.slice(0, 20));
  }

  /** Debounced so one cascade change (state clears circle and division) fires a single request. */
  reload() {
    clearTimeout(this.reloadTimer);
    this.reloadTimer = setTimeout(() => this.load(), 50);
  }

  reset() {
    this.finYear = this.quarter = this.component = '';
    if (this.auth.role() !== 'STATE_REVIEWER') this.fState = null;
    this.fCircle = this.fDivision = null;
    this.reload();
  }

  initials(name?: string) {
    return (name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  }

  roleLabel(u: User) {
    return ROLE_LABELS[u.role] || u.roleLabel || u.role;
  }

  jurisdiction(u: User) {
    if (NATIONAL.includes(u.role)) return 'National CAMPA (All States/UTs)';
    const parts = [u.stateName, u.circleName, u.divisionName].filter(Boolean);
    return parts.length ? parts.join(' › ') : '—';
  }

  when(at: string) {
    return new Date(at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  }

  open(c: ContentItem) {
    this.router.navigate(['/repository', c.id]);
  }
}