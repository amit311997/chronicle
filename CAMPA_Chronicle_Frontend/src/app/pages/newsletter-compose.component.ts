import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { ToastService } from '../core/toast.service';
import { errorMessage } from '../core/auth.interceptor';
import { ContentItem, FIN_YEARS, NEWS_COMPONENTS, Newsletter, QUARTERS } from '../core/models';
import { NEWSLETTER_TEMPLATES } from '../shared/newsletter-view.component';
import { IconComponent } from '../shared/icon.component';

interface DivisionGroup {
  key: string;
  division: string;
  state: string;
  items: ContentItem[];
  contributors: string[];
}

/** Multi-division composer: pick Harit GyaanKosh items (or whole divisions) and let AI compile one CAMPA Chronicle issue. */
@Component({
  selector: 'app-newsletter-compose',
  imports: [IconComponent, FormsModule, RouterLink],
  template: `
    <div class="page-head">
      <div><h2><app-icon name="sparkles" /> Compose Newsletter from Harit GyaanKosh</h2>
        <p class="muted">Select divisions or individual approved stories. AI edits each one into a newsletter story, credits every contributor and compiles one issue with a snapshot and a contributors roll.</p></div>
      <div class="actions"><a class="btn" routerLink="/newsletters"><app-icon name="chevron-left" /> Studio</a></div>
    </div>

    <div class="card filters">
      <select [(ngModel)]="quarter" (ngModelChange)="load()"><option value="">All Quarters</option>@for (q of quarters; track q.value) { <option [value]="q.value">{{ q.label }}</option> }</select>
      <select [(ngModel)]="finYear" (ngModelChange)="load()"><option value="">All FY</option>@for (y of years; track y) { <option [value]="y">{{ y }}</option> }</select>
      <select [(ngModel)]="component" (ngModelChange)="load()"><option value="">All Components</option>@for (c of comps; track c.value) { <option [value]="c.value">{{ c.label }}</option> }</select>
      <select [(ngModel)]="state"><option value="">All States</option>@for (s of states(); track s) { <option [value]="s">{{ s }}</option> }</select>
      <input [(ngModel)]="q" placeholder="Search title / division / contributor" />
    </div>

    <div class="grid">
      <div>
        <div class="card">
          <div class="row-head">
            <h3><app-icon name="layers" /> Divisions <small class="muted">({{ groups().length }} with Approved Stories)</small></h3>
            <div class="btns">
              <button class="btn sm" (click)="selectAll(true)"><app-icon name="check" /> Select All</button>
              <button class="btn sm" (click)="selectAll(false)"><app-icon name="x" /> Clear</button>
            </div>
          </div>
          <div class="chips">
            @for (g of groups(); track g.key) {
              <button class="chip" [class.on]="divState(g) === 'all'" [class.part]="divState(g) === 'some'" (click)="toggleDivision(g)">
                <app-icon [name]="divState(g) === 'all' ? 'check' : 'pin'" /> {{ g.division }} <small>{{ g.state }}</small> <span class="n">{{ g.items.length }}</span>
              </button>
            } @empty { <p class="muted">No approved Harit GyaanKosh items match these filters.</p> }
          </div>
        </div>

        @for (g of groups(); track g.key) {
          <div class="card div">
            <label class="dh"><input type="checkbox" [checked]="divState(g) === 'all'" [indeterminate]="divState(g) === 'some'" (change)="toggleDivision(g)" />
              <b>{{ g.division }}</b> <span class="muted">· {{ g.state }} · {{ g.items.length }} stor{{ g.items.length === 1 ? 'y' : 'ies' }}</span></label>
            @if (g.contributors.length) { <p class="contrib"><app-icon name="users" /> {{ g.contributors.join(', ') }}</p> }
            @for (c of g.items; track c.id) {
              <label class="item" [class.sel]="sel().has(c.id)">
                <input type="checkbox" [checked]="sel().has(c.id)" (change)="toggle(c.id)" />
                <div>
                  <b>{{ c.title }}</b>
                  <small class="muted">{{ c.componentLabel || c.component }} · {{ c.quarter }} {{ c.finYear }} @if (c.usedInNewsletters) { · used {{ c.usedInNewsletters }}× }</small>
                  @if (c.summary) { <p>{{ c.summary.length > 160 ? c.summary.slice(0, 157) + '…' : c.summary }}</p> }
                  <small><app-icon name="users" /> {{ names(c) }}</small>
                </div>
                @if (c.media.length) { <span class="badge">{{ c.media.length }} media</span> }
              </label>
            }
          </div>
        }
      </div>

      <div class="side">
        <div class="card sticky">
          <h3><app-icon name="newspaper" /> Issue Settings</h3>
          <div class="sum">
            <div><b>{{ selected().length }}</b><small>stories</small></div>
            <div><b>{{ selDivisions() }}</b><small>divisions</small></div>
            <div><b>{{ selStates() }}</b><small>States</small></div>
            <div><b>{{ selContributors() }}</b><small>contributors</small></div>
          </div>
          <label>Mode
            <select [(ngModel)]="mode"><option value="new">Create a New Issue</option>@if (drafts().length) { <option value="append">Add to an Existing Draft</option> }</select>
          </label>
          @if (mode === 'append') {
            <label>Draft issue
              <select [(ngModel)]="appendTo"><option [ngValue]="null">Choose…</option>@for (n of drafts(); track n.id) { <option [ngValue]="n.id">{{ n.title }}</option> }</select>
            </label>
          } @else {
            <label>Title <input [(ngModel)]="title" placeholder="Auto: CAMPA Chronicle – Q1 2025-2026 · N Divisions Edition" /></label>
            <label>Template
              <select [(ngModel)]="templateId">@for (t of templates; track t.id) { <option [ngValue]="t.id">{{ t.id }}. {{ t.name }}</option> }</select>
            </label>
            <label class="ck"><input type="checkbox" [(ngModel)]="snapshot" /> "This issue at a glance" snapshot</label>
            <label class="ck"><input type="checkbox" [(ngModel)]="roll" /> "Our contributors" roll (division-wise)</label>
          }
          <label>Arrange stories by
            <select [(ngModel)]="groupBy">
              <option value="DIVISION">Division (with Division Headings)</option>
              <option value="STATE">State</option>
              <option value="COMPONENT">Newsletter Component</option>
              <option value="NONE">Selection Order</option>
            </select>
          </label>
          <label class="ck"><input type="checkbox" [(ngModel)]="ai" /> AI rewrite each story (headline, lead, highlights)</label>
          <button class="btn primary block" (click)="compose()" [disabled]="busy() || !selected().length || (mode === 'append' && !appendTo)">
            <app-icon name="sparkles" /> {{ busy() ? 'Compiling with AI…' : (mode === 'append' ? 'Add ' + selected().length + ' stories to draft' : 'Generate newsletter') }}
          </button>
          <p class="muted tiny">Facts, figures, photos and data tables are kept from each submission. Each story is credited to its submitter and listed contributors. You can edit everything in the builder before sending it for CEO approval.</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .filters { display:flex; flex-wrap:wrap; gap:.5rem } .filters select, .filters input { flex:1 1 160px; max-width:260px }
    .grid { display:grid; grid-template-columns: 1fr 340px; gap:1rem; align-items:start }
    @media (max-width: 900px) { .grid { grid-template-columns: 1fr } .side { order:-1 } }
    .row-head { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:.5rem } .row-head h3 { margin:0 } .btns { display:flex; gap:.4rem }
    .chips { display:flex; flex-wrap:wrap; gap:.45rem; margin-top:.75rem }
    .chip { display:inline-flex; align-items:center; gap:.35rem; border:1px solid var(--border, #d6dde3); background:#fff; border-radius:999px; padding:.35rem .75rem; cursor:pointer; font-size:.85rem }
    .chip small { color:#6b7a86 } .chip .n { background:#eef3ef; border-radius:999px; padding:0 .45rem; font-weight:600 }
    .chip.on { background:#1b5e20; color:#fff; border-color:#1b5e20 } .chip.on small { color:#d7f0da } .chip.on .n { background:rgba(255,255,255,.2) }
    .chip.part { border-color:#1b5e20; background:#eef7ef }
    .div .dh { display:flex; gap:.5rem; align-items:center; font-size:1rem; cursor:pointer } .dh input, .item input { width:auto; margin-top:.2rem }
    .contrib { font-size:.8rem; color:#5d6b75; margin:.3rem 0 .5rem }
    .item { display:flex; gap:.6rem; align-items:flex-start; padding:.6rem; border:1px solid #edf1f4; border-radius:10px; margin-top:.5rem; cursor:pointer }
    .item.sel { border-color:#2e7d32; background:#f4faf4 } .item > div { flex:1; display:flex; flex-direction:column; gap:.15rem } .item p { margin:.2rem 0; font-size:.85rem }
    .sticky { position:sticky; top:1rem; display:flex; flex-direction:column; gap:.6rem } .sticky h3 { margin:0 }
    .sum { display:grid; grid-template-columns:repeat(4,1fr); gap:.4rem; text-align:center }
    .sum div { background:#f1f6f2; border-radius:10px; padding:.5rem .2rem } .sum b { display:block; font-size:1.3rem; color:#1b5e20 } .sum small { font-size:.7rem; color:#5d6b75 }
    .ck { display:flex; gap:.4rem; align-items:center; font-size:.85rem } .ck input { width:auto }
    .block { width:100%; justify-content:center } .tiny { font-size:.75rem; margin:0 }
  `],
})
export class NewsletterComposeComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  items = signal<ContentItem[]>([]);
  drafts = signal<Newsletter[]>([]);
  sel = signal<Set<number>>(new Set());
  busy = signal(false);
  quarters = QUARTERS;
  years = FIN_YEARS;
  comps = NEWS_COMPONENTS;
  templates = NEWSLETTER_TEMPLATES;
  quarter = '';
  finYear = '';
  component = '';
  private stateSig = signal('');
  private qSig = signal('');
  get state() { return this.stateSig(); }
  set state(v: string) { this.stateSig.set(v); }
  get q() { return this.qSig(); }
  set q(v: string) { this.qSig.set(v); }

  mode: 'new' | 'append' = 'new';
  appendTo: number | null = null;
  title = '';
  templateId = 6;
  groupBy = 'DIVISION';
  ai = true;
  snapshot = true;
  roll = true;

  states = computed(() => [...new Set(this.items().map((c) => c.stateName || '').filter(Boolean))].sort());

  groups = computed<DivisionGroup[]>(() => {
    const st = this.stateSig();
    const q = this.qSig().trim().toLowerCase();
    const map = new Map<string, DivisionGroup>();
    for (const c of this.items()) {
      if (st && c.stateName !== st) continue;
      if (q && ![c.title, c.divisionName, c.stateName, this.names(c)].join(' ').toLowerCase().includes(q)) continue;
      const division = c.divisionName?.trim() || 'State / national level';
      const state = c.stateName?.trim() || '';
      const key = division + '|' + state;
      const g = map.get(key) || { key, division, state, items: [], contributors: [] };
      g.items.push(c);
      for (const n of this.people(c)) if (!g.contributors.includes(n)) g.contributors.push(n);
      map.set(key, g);
    }
    return [...map.values()].sort((a, b) => a.state.localeCompare(b.state) || a.division.localeCompare(b.division));
  });

  selected = computed(() => this.items().filter((c) => this.sel().has(c.id)));
  selDivisions = computed(() => new Set(this.selected().map((c) => (c.divisionName || '') + '|' + (c.stateName || ''))).size);
  selStates = computed(() => new Set(this.selected().map((c) => c.stateName).filter(Boolean)).size);
  selContributors = computed(() => new Set(this.selected().flatMap((c) => this.people(c).map((n) => n.toLowerCase()))).size);

  async ngOnInit() {
    const qp = this.route.snapshot.queryParamMap;
    this.quarter = qp.get('quarter') || '';
    this.finYear = qp.get('finYear') || '';
    await this.load();
    const n = await this.api.get<Newsletter[]>('/api/newsletters').catch(() => [] as Newsletter[]);
    this.drafts.set(n.filter((x) => x.status === 'DRAFT' || x.status === 'RETURNED'));
    const ids = (qp.get('ids') || '').split(',').map(Number).filter(Boolean);
    if (ids.length) this.sel.set(new Set(ids.filter((id) => this.items().some((c) => c.id === id))));
  }

  async load() {
    const list = await this.api.get<ContentItem[]>('/api/content', { status: 'APPROVED', quarter: this.quarter, finYear: this.finYear, component: this.component });
    this.items.set(list);
    const ids = new Set(list.map((c) => c.id));
    this.sel.set(new Set([...this.sel()].filter((id) => ids.has(id))));
  }

  people(c: ContentItem): string[] {
    const out: string[] = [];
    if (c.submittedByName) out.push(c.submittedByName);
    for (const p of c.contributors || []) if (p.name && !out.some((x) => x.toLowerCase() === p.name.toLowerCase())) out.push(p.name);
    return out;
  }

  names(c: ContentItem) {
    return this.people(c).join(', ') || '—';
  }

  divState(g: DivisionGroup): 'all' | 'some' | 'none' {
    const n = g.items.filter((c) => this.sel().has(c.id)).length;
    return n === 0 ? 'none' : n === g.items.length ? 'all' : 'some';
  }

  toggle(id: number) {
    const s = new Set(this.sel());
    s.has(id) ? s.delete(id) : s.add(id);
    this.sel.set(s);
  }

  toggleDivision(g: DivisionGroup) {
    const s = new Set(this.sel());
    const on = this.divState(g) !== 'all';
    for (const c of g.items) on ? s.add(c.id) : s.delete(c.id);
    this.sel.set(s);
  }

  selectAll(on: boolean) {
    const s = new Set(this.sel());
    for (const g of this.groups()) for (const c of g.items) on ? s.add(c.id) : s.delete(c.id);
    this.sel.set(s);
  }

  async compose() {
    const ids = this.selected().map((c) => c.id);
    if (!ids.length) return;
    this.busy.set(true);
    try {
      const n = await this.api.post<Newsletter>('/api/newsletters/compose', {
        contentIds: ids,
        title: this.title || null,
        quarter: this.quarter || null,
        finYear: this.finYear || null,
        templateId: this.templateId,
        groupBy: this.groupBy,
        aiRewrite: this.ai,
        snapshot: this.snapshot,
        contributorsRoll: this.roll,
        appendTo: this.mode === 'append' ? this.appendTo : null,
      });
      this.toast.ok(this.mode === 'append' ? `${ids.length} stories added to "${n.title}"` : `"${n.title}" compiled from ${ids.length} stories`);
      this.router.navigate(['/newsletters', n.id]);
    } catch (e) {
      this.toast.err(errorMessage(e));
    } finally {
      this.busy.set(false);
    }
  }
}
