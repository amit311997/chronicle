import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { ToastService } from '../core/toast.service';
import { DialogService } from '../core/dialog.service';
import { errorMessage } from '../core/auth.interceptor';
import { INDIAN_STATES } from '../core/models';
import { DataTableComponent, Col } from '../shared/data-table.component';
import { IconComponent } from '../shared/icon.component';

type Tab = 'agency' | 'officer' | 'scheme';

interface Options { agencies: string[]; institutes: string[]; programmeDivisions: string[]; years: string[]; periods: number[] }
interface Agency { id: number; name: string; institute?: string; programmeDivision: string; address: string; stateName: string; active: boolean; label: string; officers: number; schemes: number; createdAt: string }
interface Officer { id: number; agencyId: number; agencyLabel: string; agencyName: string; name: string; designation: string; division?: string; email: string; mobile: string; active: boolean; userId?: number; username?: string; lastLoginAt?: string; createdAt: string; tempPassword?: string }
interface Scheme { id: number; name: string; startYear: string; periodYears: number; endYear: string; agencyId: number; agencyLabel: string; programmeDivision: string; officerId?: number; officerName?: string; officerEmail?: string; active: boolean; createdAt: string }

import { WORD_LIMITS, WordCountComponent, MaxWordsDirective } from '../shared/word-limit';

@Component({
  selector: 'app-agencies',
  imports: [IconComponent, FormsModule, DataTableComponent, WordCountComponent, MaxWordsDirective],
  template: `
    <div class="page-head">
      <div><h2><app-icon name="landmark" /> Implementing Agencies &amp; Schemes</h2>
        <p class="muted">Register implementing agencies, their authorised / nodal officers and the schemes / projects they implement.
          The nodal officer's official e-mail becomes the Institution login.</p></div>
    </div>

    <div class="tabs" role="tablist">
      <button role="tab" [class.on]="tab() === 'agency'" (click)="go('agency')"><app-icon name="building" /> Implementing Agency <span class="cnt">{{ agencies().length }}</span></button>
      <button role="tab" [class.on]="tab() === 'officer'" (click)="go('officer')"><app-icon name="user-check" /> Authorised / Nodal Officer <span class="cnt">{{ officers().length }}</span></button>
      <button role="tab" [class.on]="tab() === 'scheme'" (click)="go('scheme')"><app-icon name="clipboard" /> Scheme Creation <span class="cnt">{{ schemes().length }}</span></button>
    </div>

    @if (tempPw(); as t) {
      <div class="alert ok pw">
        <div><b>Institution login ready for {{ t.name }}</b><br />
          Username: <code>{{ t.email }}</code> &nbsp; Password: <code>{{ t.password }}</code><br />
          <small>Shown only once — share it securely. The officer can also sign in with PARIVESH using the same e-mail.</small></div>
        <div class="pw-act">
          <button class="btn sm" (click)="copy(t)"><app-icon name="copy" /> Copy</button>
          <button class="btn sm" (click)="tempPw.set(null)"><app-icon name="x" /></button>
        </div>
      </div>
    }

    @switch (tab()) {
      @case ('agency') {
        @if (canManage()) {
          <div class="card">
            <h3>{{ a.id ? 'Edit implementing agency' : 'Add implementing agency' }}</h3>
            <div class="grid-form">
              <label>Name of Implementing Agency *
                <select [(ngModel)]="a.name" (ngModelChange)="agencyNameChanged()">
                  <option [ngValue]="null">— Select —</option>
                  @for (x of opt().agencies; track x) { <option [ngValue]="x">{{ x }}</option> }
                </select></label>
              <label>Institute / Centre / Unit {{ a.name === 'ICFRE' ? '*' : '' }}
                <select [(ngModel)]="a.institute">
                  <option [ngValue]="null">{{ a.name === 'ICFRE' ? '— Select —' : '— Not applicable —' }}</option>
                  @for (x of opt().institutes; track x; let i = $index) { <option [ngValue]="x">{{ i + 1 }}. {{ x }}</option> }
                </select></label>
              <label>Programme Division *
                <select [(ngModel)]="a.programmeDivision">
                  <option [ngValue]="null">— Select —</option>
                  @for (x of opt().programmeDivisions; track x) { <option [ngValue]="x">{{ x }}</option> }
                </select></label>
              <label>State / UT *
                <select [(ngModel)]="a.stateName">
                  <option [ngValue]="null">— Select —</option>
                  @for (s of states; track s) { <option [ngValue]="s">{{ s }}</option> }
                </select></label>
              <label class="wide">Official Address *<textarea rows="3" [(ngModel)]="a.address" [maxWords]="L.ADDRESS" maxlength="1000"></textarea><app-wc [text]="a.address" [max]="L.ADDRESS" /></label>
              @if (a.id) { <label class="chk"><input type="checkbox" [(ngModel)]="a.active" /> Active</label> }
            </div>
            <div class="row-actions">
              <button class="btn primary" (click)="saveAgency()" [disabled]="busy()"><app-icon name="save" /> {{ a.id ? 'Update' : 'Save agency' }}</button>
              @if (a.id) { <button class="btn" (click)="resetAgency()">Cancel</button> }
            </div>
          </div>
        }
        <div class="card">
          <app-data-table title="Implementing Agencies" [columns]="agencyCols" [rows]="agencies()"
            [pivot]="{ rows: ['name'], cols: ['programmeDivision'], values: [{ key: 'id', fn: 'count' }] }">
            <ng-template #actions let-r>
              @if (canManage()) {
                <button class="btn sm" (click)="editAgency(r)" title="Edit"><app-icon name="edit" /></button>
                <button class="btn sm" (click)="addOfficerFor(r)" title="Add nodal officer"><app-icon name="user-check" /></button>
                <button class="btn sm danger" (click)="delAgency(r)" title="Delete"><app-icon name="trash" /></button>
              }
            </ng-template>
          </app-data-table>
        </div>
      }

      @case ('officer') {
        @if (canManage()) {
          <div class="card">
            <h3>{{ o.id ? 'Edit authorised / nodal officer' : 'Register authorised / nodal officer' }}</h3>
            @if (!agencies().length) { <div class="alert warn">Add an implementing agency first.</div> }
            <div class="grid-form">
              <label>Implementing Agency *
                <select [(ngModel)]="o.agencyId">
                  <option [ngValue]="null">— Select —</option>
                  @for (x of activeAgencies(); track x.id) { <option [ngValue]="x.id">{{ x.label }}</option> }
                </select></label>
              <label>Name of Authorised / Nodal Officer *<input [(ngModel)]="o.name" [maxWords]="L.SHORT_TEXT" maxlength="200" /><app-wc [text]="o.name" [max]="L.SHORT_TEXT" /></label>
              <label>Designation *<input [(ngModel)]="o.designation" [maxWords]="L.SHORT_TEXT" maxlength="200" /><app-wc [text]="o.designation" [max]="L.SHORT_TEXT" /></label>
              <label>Division / Department<input [(ngModel)]="o.division" maxlength="200" /></label>
              <label>Official E-mail ID * <small>(Institution login)</small><input [(ngModel)]="o.email" type="email" autocapitalize="none" /></label>
              <label>Official Mobile Number *<input [(ngModel)]="o.mobile" type="tel" inputmode="numeric" maxlength="13" placeholder="10-digit" /></label>
              <label>{{ o.id ? 'Reset password' : 'Password' }} <small>(optional — blank = auto-generate{{ o.id ? ' / keep' : '' }})</small>
                <input [(ngModel)]="o.password" type="text" autocomplete="new-password" /></label>
              @if (o.id) { <label class="chk"><input type="checkbox" [(ngModel)]="o.active" /> Active (login enabled)</label> }
            </div>
            <div class="row-actions">
              <button class="btn primary" (click)="saveOfficer()" [disabled]="busy()"><app-icon name="save" /> {{ o.id ? 'Update' : 'Register officer' }}</button>
              @if (o.id) { <button class="btn" (click)="resetOfficer()">Cancel</button> }
            </div>
          </div>
        }
        <div class="card">
          <app-data-table title="Authorised / Nodal Officers" [columns]="officerCols" [rows]="officers()"
            [pivot]="{ rows: ['agencyName'], values: [{ key: 'id', fn: 'count' }] }">
            <ng-template #actions let-r>
              @if (canManage()) {
                <button class="btn sm" (click)="editOfficer(r)" title="Edit"><app-icon name="edit" /></button>
                <button class="btn sm danger" (click)="delOfficer(r)" title="Delete"><app-icon name="trash" /></button>
              }
            </ng-template>
          </app-data-table>
        </div>
      }

      @case ('scheme') {
        @if (canManage()) {
          <div class="card">
            <h3>{{ s.id ? 'Edit scheme / project' : 'Create scheme / project' }}</h3>
            <div class="grid-form">
              <label class="wide">Scheme / Project Name *<input [(ngModel)]="s.name" [maxWords]="L.TITLE" maxlength="300" /><app-wc [text]="s.name" [max]="L.TITLE" /></label>
              <label>Starting Year / Extension Year *
                <select [(ngModel)]="s.startYear">
                  <option [ngValue]="null">— Select —</option>
                  @for (y of opt().years; track y) { <option [ngValue]="y">{{ y }}</option> }
                </select></label>
              <label>Project Period (years) *
                <select [(ngModel)]="s.periodYears">
                  <option [ngValue]="null">— Select —</option>
                  @for (p of opt().periods; track p) { <option [ngValue]="p">{{ p }} {{ p === 1 ? 'year' : 'years' }}</option> }
                </select></label>
              <label>Ends <input [value]="endYear() || '—'" readonly /></label>
              <label>Implementing Agency *
                <select [ngModel]="s.agencyId" (ngModelChange)="schemeAgencyChanged($event)">
                  <option [ngValue]="null">— Select —</option>
                  @for (x of activeAgencies(); track x.id) { <option [ngValue]="x.id">{{ x.label }}</option> }
                </select></label>
              <label>Programme Division
                <select [(ngModel)]="s.programmeDivision" [disabled]="!s.agencyId">
                  @for (x of opt().programmeDivisions; track x) { <option [ngValue]="x">{{ x }}</option> }
                </select></label>
              <label>Authorised / Nodal Officer
                <select [ngModel]="s.officerId" (ngModelChange)="s.officerId = $event; schemeOfficerSet($event)" [disabled]="!s.agencyId">
                  <option [ngValue]="null">{{ schemeOfficers().length ? '— Select —' : '— No officer registered —' }}</option>
                  @for (x of schemeOfficers(); track x.id) { <option [ngValue]="x.id">{{ x.name }} · {{ x.designation }} ({{ x.email }})</option> }
                </select></label>
              @if (s.id) { <label class="chk"><input type="checkbox" [(ngModel)]="s.active" /> Active</label> }
            </div>
            @if (selectedOfficer(); as so) {
              <p class="muted login-hint"><app-icon name="key" /> Institution login for this scheme: <b>{{ so.email }}</b></p>
            }
            <div class="row-actions">
              <button class="btn primary" (click)="saveScheme()" [disabled]="busy()"><app-icon name="save" /> {{ s.id ? 'Update' : 'Create scheme' }}</button>
              @if (s.id) { <button class="btn" (click)="resetScheme()">Cancel</button> }
            </div>
          </div>
        }
        <div class="card">
          <app-data-table title="Schemes / Projects" [columns]="schemeCols" [rows]="schemes()"
            [pivot]="{ rows: ['agencyLabel'], cols: ['startYear'], values: [{ key: 'id', fn: 'count' }] }">
            <ng-template #actions let-r>
              @if (canManage()) {
                <button class="btn sm" (click)="editScheme(r)" title="Edit"><app-icon name="edit" /></button>
                <button class="btn sm danger" (click)="delScheme(r)" title="Delete"><app-icon name="trash" /></button>
              }
            </ng-template>
          </app-data-table>
        </div>
      }
    }
  `,
  styles: [`
    .tabs { display:flex; gap:.4rem; flex-wrap:wrap; margin-bottom:1rem; border-bottom:2px solid var(--line, #e3e8e4) }
    .tabs button { display:flex; align-items:center; gap:.4rem; border:0; background:none; padding:.65rem 1rem; font-weight:600;
      color:var(--muted); cursor:pointer; border-bottom:3px solid transparent; margin-bottom:-2px; font-size:.92rem }
    .tabs button.on { color:var(--brand-d); border-bottom-color:var(--brand) }
    .tabs .cnt { background:var(--brand-l); color:var(--brand-d); border-radius:999px; padding:0 .45rem; font-size:.75rem }
    .grid-form { display:grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap:.7rem }
    .grid-form label { display:flex; flex-direction:column; gap:.25rem; font-size:.85rem; font-weight:600 }
    .grid-form label small { font-weight:400; color:var(--muted) }
    .grid-form .wide { grid-column: 1 / -1 }
    .grid-form .chk { flex-direction:row; align-items:center; gap:.4rem; align-self:end }
    .grid-form .chk input { width:auto }
    .row-actions { display:flex; gap:.5rem; margin-top:1rem }
    .pw { display:flex; justify-content:space-between; gap:1rem; align-items:flex-start }
    .pw code { background:rgba(0,0,0,.06); padding:.05rem .35rem; border-radius:4px; user-select:all }
    .pw-act { display:flex; gap:.4rem }
    .login-hint { margin:.6rem 0 0; display:flex; align-items:center; gap:.35rem }
    h2 app-icon { vertical-align:-3px }
  `],
})
export class AgenciesComponent implements OnInit {
  L = WORD_LIMITS;
  auth = inject(AuthService);
  private api = inject(ApiService);
  private toast = inject(ToastService);
  private dialog = inject(DialogService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  states = INDIAN_STATES;
  tab = signal<Tab>('agency');
  busy = signal(false);
  opt = signal<Options>({ agencies: [], institutes: [], programmeDivisions: [], years: [], periods: [] });
  agencies = signal<Agency[]>([]);
  officers = signal<Officer[]>([]);
  schemes = signal<Scheme[]>([]);
  tempPw = signal<{ name: string; email: string; password: string } | null>(null);
  activeAgencies = computed(() => this.agencies().filter((a) => a.active));
  canManage = computed(() => this.auth.has('NATIONAL_ADMIN', 'CEO'));

  a: any = {};
  o: any = {};
  s: any = {};
  private schemeAgency = signal<number | null>(null);
  private schemeOfficer = signal<number | null>(null);
  schemeOfficers = computed(() => this.officers().filter((x) => x.agencyId === this.schemeAgency() && x.active));
  selectedOfficer = computed(() => this.officers().find((x) => x.id === this.schemeOfficer()) || null);

  agencyCols: Col[] = [
    { key: 'name', label: 'Agency' },
    { key: 'institute', label: 'Institute / Centre / Unit' },
    { key: 'programmeDivision', label: 'Programme Division' },
    { key: 'stateName', label: 'State / UT', hideMobile: true },
    { key: 'address', label: 'Official Address', hideMobile: true },
    { key: 'officers', label: 'Officers', type: 'number' },
    { key: 'schemes', label: 'Schemes', type: 'number' },
    { key: 'active', label: 'Status', type: 'badge', value: (r) => (r.active ? 'ACTIVE' : 'INACTIVE') },
  ];
  officerCols: Col[] = [
    { key: 'name', label: 'Authorised / Nodal Officer' },
    { key: 'designation', label: 'Designation' },
    { key: 'division', label: 'Division / Department', hideMobile: true },
    { key: 'agencyLabel', label: 'Implementing Agency' },
    { key: 'email', label: 'Official E-mail (login)' },
    { key: 'mobile', label: 'Mobile', hideMobile: true },
    { key: 'lastLoginAt', label: 'Last login', type: 'date', hideMobile: true },
    { key: 'active', label: 'Status', type: 'badge', value: (r) => (r.active ? 'ACTIVE' : 'INACTIVE') },
  ];
  schemeCols: Col[] = [
    { key: 'name', label: 'Scheme / Project' },
    { key: 'startYear', label: 'Start / Extension' },
    { key: 'periodYears', label: 'Period (Years)', type: 'number' },
    { key: 'endYear', label: 'Ends' },
    { key: 'agencyLabel', label: 'Implementing Agency' },
    { key: 'programmeDivision', label: 'Programme Division', hideMobile: true },
    { key: 'officerName', label: 'Nodal Officer', hideMobile: true },
    { key: 'officerEmail', label: 'Institution Login', hideMobile: true },
    { key: 'active', label: 'Status', type: 'badge', value: (r) => (r.active ? 'ACTIVE' : 'INACTIVE') },
  ];

  async ngOnInit() {
    const t = this.route.snapshot.queryParamMap.get('tab') as Tab | null;
    if (t === 'agency' || t === 'officer' || t === 'scheme') this.tab.set(t);
    this.resetAgency();
    this.resetOfficer();
    this.resetScheme();
    try {
      this.opt.set(await this.api.get<Options>('/api/agencies/options'));
      await this.load();
    } catch (e) {
      this.toast.err(errorMessage(e));
    }
  }

  async load() {
    const [a, o, s] = await Promise.all([
      this.api.get<Agency[]>('/api/agencies'),
      this.api.get<Officer[]>('/api/agencies/officers'),
      this.api.get<Scheme[]>('/api/agencies/schemes'),
    ]);
    this.agencies.set(a);
    this.officers.set(o);
    this.schemes.set(s);
  }

  go(t: Tab) {
    this.tab.set(t);
    this.router.navigate([], { queryParams: { tab: t }, replaceUrl: true });
  }

  private async run(fn: () => Promise<void>) {
    this.busy.set(true);
    try {
      await fn();
    } catch (e) {
      this.toast.err(errorMessage(e));
    } finally {
      this.busy.set(false);
    }
  }

  // ----- agency -----
  resetAgency() {
    this.a = { name: null, institute: null, programmeDivision: null, stateName: null, address: '', active: true };
  }
  agencyNameChanged() {
    if (this.a.name !== 'ICFRE' && !this.a.id) this.a.institute = null;
    if (!this.a.programmeDivision && this.opt().programmeDivisions.includes(this.a.name)) this.a.programmeDivision = this.a.name;
  }
  editAgency(r: Agency) {
    this.a = { ...r, institute: r.institute ?? null };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  saveAgency() {
    return this.run(async () => {
      const body = { name: this.a.name, institute: this.a.institute, programmeDivision: this.a.programmeDivision, address: this.a.address, stateName: this.a.stateName, active: this.a.active };
      if (this.a.id) await this.api.put(`/api/agencies/${this.a.id}`, body);
      else await this.api.post('/api/agencies', body);
      this.toast.ok(this.a.id ? 'Agency updated' : 'Implementing agency added');
      this.resetAgency();
      await this.load();
    });
  }
  async delAgency(r: Agency) {
    if (!(await this.dialog.confirm({ title: 'Delete agency?', message: `${r.label} will be removed permanently.`, kind: 'danger', okText: 'Delete' }))) return;
    return this.run(async () => {
      await this.api.delete(`/api/agencies/${r.id}`);
      this.toast.ok('Agency deleted');
      await this.load();
    });
  }
  addOfficerFor(r: Agency) {
    this.resetOfficer();
    this.o.agencyId = r.id;
    this.go('officer');
  }

  // ----- officer -----
  resetOfficer() {
    this.o = { agencyId: null, name: '', designation: '', division: '', email: '', mobile: '', password: '', active: true };
  }
  editOfficer(r: Officer) {
    this.o = { ...r, password: '' };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  saveOfficer() {
    return this.run(async () => {
      const body = { agencyId: this.o.agencyId, name: this.o.name, designation: this.o.designation, division: this.o.division, email: this.o.email, mobile: this.o.mobile, password: this.o.password || null, active: this.o.active };
      const res = this.o.id ? await this.api.put<Officer>(`/api/agencies/officers/${this.o.id}`, body) : await this.api.post<Officer>('/api/agencies/officers', body);
      if (res.tempPassword) this.tempPw.set({ name: res.name, email: res.email, password: res.tempPassword });
      this.toast.ok(this.o.id ? 'Officer updated' : 'Nodal officer registered — Institution login created');
      this.resetOfficer();
      await this.load();
    });
  }
  async delOfficer(r: Officer) {
    if (!(await this.dialog.confirm({ title: 'Delete nodal officer?', message: `${r.name} will be removed and their Institution login will be deactivated.`, kind: 'danger', okText: 'Delete' }))) return;
    return this.run(async () => {
      await this.api.delete(`/api/agencies/officers/${r.id}`);
      this.toast.ok('Officer deleted');
      await this.load();
    });
  }
  async copy(t: { email: string; password: string }) {
    try {
      await navigator.clipboard.writeText(`CAMPA Chronicle login\nUsername: ${t.email}\nPassword: ${t.password}\n${location.origin}/login`);
      this.toast.ok('Copied');
    } catch {
      this.toast.err('Copy failed — select the text manually');
    }
  }

  // ----- scheme -----
  resetScheme() {
    this.s = { name: '', startYear: null, periodYears: null, agencyId: null, programmeDivision: null, officerId: null, active: true };
    this.schemeAgency.set(null);
    this.schemeOfficer.set(null);
  }
  schemeAgencyChanged(id: number | null) {
    this.s.agencyId = id;
    this.schemeAgency.set(id);
    const ag = this.agencies().find((x) => x.id === id);
    this.s.programmeDivision = ag?.programmeDivision ?? null;
    const offs = this.schemeOfficers();
    this.s.officerId = offs.length === 1 ? offs[0].id : null;
    this.schemeOfficer.set(this.s.officerId);
  }
  schemeOfficerSet(id: number | null) {
    this.schemeOfficer.set(id);
  }
  endYear() {
    const y = this.s.startYear as string | null;
    const p = Number(this.s.periodYears);
    if (!y || !p) return '';
    const start = Number(y.slice(0, 4));
    return `${start + p - 1}-${start + p}`;
  }
  editScheme(r: Scheme) {
    this.s = { ...r, officerId: r.officerId ?? null };
    this.schemeAgency.set(r.agencyId);
    this.schemeOfficer.set(r.officerId ?? null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  saveScheme() {
    this.schemeOfficer.set(this.s.officerId);
    return this.run(async () => {
      const body = { name: this.s.name, startYear: this.s.startYear, periodYears: this.s.periodYears, agencyId: this.s.agencyId, programmeDivision: this.s.programmeDivision, officerId: this.s.officerId, active: this.s.active };
      if (this.s.id) await this.api.put(`/api/agencies/schemes/${this.s.id}`, body);
      else await this.api.post('/api/agencies/schemes', body);
      this.toast.ok(this.s.id ? 'Scheme updated' : 'Scheme created');
      this.resetScheme();
      await this.load();
    });
  }
  async delScheme(r: Scheme) {
    if (!(await this.dialog.confirm({ title: 'Delete scheme?', message: `"${r.name}" will be removed and will no longer appear in the National Scheme list.`, kind: 'danger', okText: 'Delete' }))) return;
    return this.run(async () => {
      await this.api.delete(`/api/agencies/schemes/${r.id}`);
      this.toast.ok('Scheme deleted');
      await this.load();
    });
  }
}
