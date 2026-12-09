import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { ToastService } from '../core/toast.service';
import { errorMessage } from '../core/auth.interceptor';
import { DataTableComponent, Col } from '../shared/data-table.component';
import { IconComponent } from '../shared/icon.component';
import { ACTION_LABELS, AuditEntry, actionLabel, roleLabel } from '../shared/audit-trail.component';

const TYPE_LABELS: Record<string, string> = {
  CONTENT: 'Harit GyaanKosh item', NEWSLETTER: 'Newsletter', USER: 'User', AGENCY: 'Implementing agency',
  NODAL_OFFICER: 'Nodal officer', SCHEME: 'Scheme / project', LOGIN: 'Sign-in', BULLETIN: 'Newsletter Manual page',
};

@Component({
  selector: 'app-audit',
  imports: [IconComponent, FormsModule, DataTableComponent],
  template: `
    <div class="page-head">
      <div><h2><app-icon name="history" /> Audit Trail</h2>
        <p class="muted">Every action on the portal — who created, submitted, approved, returned, rejected, published or deleted a record, and when.</p></div>
    </div>

    <div class="kpis">
      @for (k of kpis(); track k.action) {
        <button class="kpi" [class]="k.tone" [class.on]="f.action === k.action" (click)="toggleAction(k.action)">
          <small>{{ k.label }}</small><b>{{ k.n }}</b>
        </button>
      }
    </div>

    <div class="card filters">
      <label>Record type<select [(ngModel)]="f.type" (ngModelChange)="load()">
        <option value="">All</option>
        @for (t of types(); track t) { <option [value]="t">{{ typeLabel(t) }}</option> }
      </select></label>
      <label>Action<select [(ngModel)]="f.action" (ngModelChange)="load()">
        <option value="">All</option>
        @for (a of actionList; track a) { <option [value]="a">{{ label(a) }}</option> }
      </select></label>
      <label>From<input type="date" [(ngModel)]="f.from" (change)="load()" /></label>
      <label>To<input type="date" [(ngModel)]="f.to" (change)="load()" /></label>
      <label class="grow">Search (title, person, remark)<input [(ngModel)]="f.q" (keyup.enter)="load()" placeholder="Type and press Enter" /></label>
      <div class="btns">
        <button class="btn primary" (click)="load()"><app-icon name="search" /> Apply</button>
        <button class="btn" (click)="clear()"><app-icon name="x" /> Clear</button>
      </div>
    </div>

    <div class="card">
      <app-data-table title="Audit Trail" [columns]="cols" [rows]="rows()"
        [pivot]="{ rows: ['actionLabel'], cols: ['typeLabel'], values: [{ key: 'id', fn: 'count' }] }">
        <ng-template #actions let-r>
          @if (linkOf(r); as l) { <button class="btn sm" (click)="open(l)" title="Open record"><app-icon name="external" /></button> }
        </ng-template>
      </app-data-table>
      @if (rows().length >= 3000) { <p class="muted">Showing the latest 3,000 entries — narrow the filters to see older ones.</p> }
    </div>
  `,
  styles: [`
    .kpis { display:grid; grid-template-columns:repeat(auto-fill, minmax(130px, 1fr)); gap:.6rem; margin-bottom:1rem }
    .kpi { display:flex; flex-direction:column; align-items:flex-start; gap:.15rem; padding:.6rem .8rem; border-radius:12px;
      border:1px solid var(--line, #e1e7e3); background:var(--card, #fff); cursor:pointer; text-align:left; color:inherit }
    .kpi b { font-size:1.4rem } .kpi small { color:var(--muted); font-weight:600 }
    .kpi.ok b { color:#2e7d32 } .kpi.bad b { color:#c62828 } .kpi.warn b { color:#ef8f00 } .kpi.info b { color:#1565c0 }
    .kpi.on { outline:2px solid var(--brand); }
    .filters { display:flex; flex-wrap:wrap; gap:.7rem; align-items:flex-end }
    .filters label { display:flex; flex-direction:column; gap:.25rem; font-size:.82rem; font-weight:600; min-width:150px }
    .filters .grow { flex:1; min-width:220px }
    .btns { display:flex; gap:.4rem }
    h2 app-icon { vertical-align:-3px }
  `],
})
export class AuditComponent implements OnInit {
  auth = inject(AuthService);
  private api = inject(ApiService);
  private toast = inject(ToastService);
  private router = inject(Router);

  rows = signal<(AuditEntry & { actionLabel: string; typeLabel: string; roleLabel: string })[]>([]);
  f = { type: '', action: '', q: '', from: '', to: '' };
  actionList = Object.keys(ACTION_LABELS);
  label = actionLabel;
  typeLabel = (t: string) => TYPE_LABELS[t] || t;
  types = computed(() => (this.auth.isNational() ? Object.keys(TYPE_LABELS) : ['CONTENT', 'NEWSLETTER']));

  kpis = computed(() => {
    const count = (a: string) => this.rows().filter((r) => r.action === a).length;
    return [
      { action: 'SUBMITTED', label: 'Submitted', tone: 'info' },
      { action: 'APPROVED', label: 'Approved', tone: 'ok' },
      { action: 'PUBLISHED', label: 'Published', tone: 'ok' },
      { action: 'RETURNED', label: 'Returned', tone: 'warn' },
      { action: 'REJECTED', label: 'Rejected', tone: 'bad' },
      { action: 'DELETED', label: 'Deleted', tone: 'bad' },
    ].map((k) => ({ ...k, n: this.f.action && this.f.action !== k.action ? '—' : count(k.action) }));
  });

  cols: Col[] = [
    { key: 'at', label: 'Date & time', value: (r) => new Date(r.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) },
    { key: 'actorName', label: 'By', value: (r) => r.actorName || 'System' },
    { key: 'roleLabel', label: 'Role', hideMobile: true },
    { key: 'actionLabel', label: 'Action', type: 'badge', value: (r) => r.action },
    { key: 'typeLabel', label: 'Record type', hideMobile: true },
    { key: 'entityTitle', label: 'Record' },
    { key: 'status', label: 'Status', hideMobile: true },
    { key: 'comment', label: 'Remarks', hideMobile: true },
    { key: 'stateName', label: 'State', hideMobile: true },
  ];

  ngOnInit() {
    this.load();
  }

  async load() {
    try {
      const params: Record<string, any> = {};
      for (const [k, v] of Object.entries(this.f)) if (v) params[k] = v;
      const data = await this.api.get<AuditEntry[]>('/api/audit', params);
      this.rows.set(data.map((r) => ({ ...r, actionLabel: actionLabel(r.action), typeLabel: this.typeLabel(r.entityType), roleLabel: roleLabel(r.actorRole) })));
    } catch (e) {
      this.toast.err(errorMessage(e));
    }
  }

  toggleAction(a: string) {
    this.f.action = this.f.action === a ? '' : a;
    this.load();
  }

  clear() {
    this.f = { type: '', action: '', q: '', from: '', to: '' };
    this.load();
  }

  linkOf(r: AuditEntry): string | null {
    if (!r.entityId || r.action === 'DELETED') return null;
    if (r.entityType === 'CONTENT') return `/repository/${r.entityId}`;
    if (r.entityType === 'NEWSLETTER' && this.auth.has('EDITORIAL', 'CEO', 'NATIONAL_ADMIN')) return `/newsletters/${r.entityId}`;
    if (['AGENCY', 'NODAL_OFFICER', 'SCHEME'].includes(r.entityType) && this.auth.isNational())
      return `/agencies?tab=${r.entityType === 'AGENCY' ? 'agency' : r.entityType === 'SCHEME' ? 'scheme' : 'officer'}`;
    if (r.entityType === 'BULLETIN') return this.auth.has('NATIONAL_ADMIN', 'IT_MEDIA_CELL', 'CEO', 'EDITORIAL') ? '/portal-content?tab=BULLETIN' : '/manual';
    return null;
  }

  open(l: string) {
    this.router.navigateByUrl(l);
  }
}
