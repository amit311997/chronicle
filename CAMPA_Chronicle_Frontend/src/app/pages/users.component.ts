import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { ToastService } from '../core/toast.service';
import { DialogService } from '../core/dialog.service';
import { errorMessage } from '../core/auth.interceptor';
import { Role, User } from '../core/models';
import { DataTableComponent, Col } from '../shared/data-table.component';
import { IconComponent } from '../shared/icon.component';

@Component({
  selector: 'app-users',
  imports: [IconComponent, FormsModule, DataTableComponent],
  template: `
    <div class="page-head">
      <div><h2>Users</h2>
        <p class="muted">@switch (auth.role()) {
          @case ('STATE_REVIEWER') { Create DFO / Implementing Agency accounts for your State/UT. }
          @default { Create Chronicle users: National Editorial Team, NCAMPA IT &amp; Social Media Cell, State/UT CAMPA reviewers, DFOs and institutions. }
        }</p></div>
      @if (creatable().length) { <button class="btn primary" (click)="startCreate()"><app-icon name="plus" /> Create User</button> }
    </div>

    @if (form()) {
      <div class="card">
        <h3>Create User</h3>
        <div class="grid-form">
          <label>Role *<select [(ngModel)]="f.role">
            @for (r of creatable(); track r.value) { <option [ngValue]="r.value">{{ r.label }}</option> }</select></label>
          <label>Full Name *<input [(ngModel)]="f.fullName" /></label>
          <label>Username / PARIVESH e-mail *<input [(ngModel)]="f.username" autocapitalize="none" /></label>
          <label>Password <input [(ngModel)]="f.password" type="text" /></label>
          <label>E-mail<input [(ngModel)]="f.email" type="email" /></label>
          <label>Mobile<input [(ngModel)]="f.mobile" type="tel" /></label>
          <label>Designation<input [(ngModel)]="f.designation" /></label>
          <label>Organisation<input [(ngModel)]="f.organisation" /></label>
          <!-- <app-location-picker [(stateName)]="f.stateName" [(circleName)]="f.circleName" [(divisionName)]="f.divisionName" [lockState]="auth.role() === 'STATE_REVIEWER'" [required]="f.role === 'DFO' || f.role === 'STATE_REVIEWER'" [divisionRequired]="f.role === 'DFO'" /> -->
        </div>
        <div class="row-actions">
          <button class="btn primary" (click)="create()" [disabled]="busy()">Create</button>
          <button class="btn" (click)="form.set(false)">Cancel</button>
        </div>
      </div>
    }

    <div class="card">
      <app-data-table title="Users" [columns]="cols" [rows]="users()" [pivot]="{ rows: ['roleLabel'], cols: ['stateName'], values: [{ key: 'username', fn: 'count' }] }">
        <ng-template #actions let-u>
          @if (canManage(u)) {
            @if (auth.has('NATIONAL_ADMIN')) {
              <select #roleSel class="role-sel" [ngModel]="u.role" (ngModelChange)="setRole(u, $event, roleSel)" title="Change role">
                @for (r of allRoles(); track r.value) { <option [ngValue]="r.value">{{ r.label }}</option> }
              </select>
            }
            <button class="btn sm" (click)="toggleActive(u)">{{ u.active ? 'Disable' : 'Enable' }}</button>
            <button class="btn sm" (click)="resetPw(u)"><app-icon name="key" /></button>
          }
        </ng-template>
      </app-data-table>
    </div>
  `,
  styles: [`
    .grid-form { display:grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap:.7rem }
    .grid-form label { display:flex; flex-direction:column; gap:.25rem; font-size:.85rem; font-weight:600 }
    .row-actions { display:flex; gap:.5rem; margin-top:1rem }
    .role-sel { width:auto; padding:.2rem; font-size:.78rem }
  `],
})
export class UsersComponent implements OnInit {
  auth = inject(AuthService);
  private api = inject(ApiService);
  private toast = inject(ToastService);
  private dialog = inject(DialogService);
  users = signal<User[]>([]);
  creatable = signal<{ value: Role; label: string }[]>([]);
  allRoles = signal<{ value: Role; label: string }[]>([]);
  form = signal(false);
  busy = signal(false);
  f: any = {};

  cols: Col[] = [
    { key: 'fullName', label: 'Name' },
    { key: 'username', label: 'Username' },
    { key: 'roleLabel', label: 'Role' },
    { key: 'stateName', label: 'State / UT', hideMobile: true },
    { key: 'circleName', label: 'Circle', hideMobile: true },
    { key: 'divisionName', label: 'Division', hideMobile: true },
    { key: 'source', label: 'Login Type', hideMobile: true },
    { key: 'active', label: 'Status', type: 'badge', value: (u) => (u.active ? 'ACTIVE' : 'DISABLED') },
  ];

  async ngOnInit() {
    await this.load();
   const r = await this.api.get<{
  all: { value: Role; label: string }[];
  creatable: { value: Role; label: string }[];
}>('/api/users/roles');

const allowedRoles = ['INSTITUTION', 'IT_MEDIA_CELL', 'EDITORIAL'];

this.creatable.set(
  r.creatable.filter(role => allowedRoles.includes(role.value))
);

this.allRoles.set(
  r.all.filter(role => allowedRoles.includes(role.value))
);
  }

  async load() {
    this.users.set(await this.api.get<User[]>('/api/users'));
  }

  canManage(u: User) {
    if (u.id === this.auth.user()?.id) return false;
    if (this.auth.has('NATIONAL_ADMIN')) return true;
    if (this.auth.has('STATE_REVIEWER')) return u.role === 'DFO';
    return false;
  }

  startCreate() {
    this.f = { role: this.creatable()[0]?.value, stateName: this.auth.user()?.stateName ?? null, password: 'Welcome@' + Math.floor(1000 + Math.random() * 9000) };
    this.form.set(true);
  }

  async create() {
    this.busy.set(true);
    try {
      const u = await this.api.post<User>('/api/users', this.f);
      this.toast.ok(this.f.password
        ? `${u.roleLabel} ${u.fullName} created. Share username "${u.username}" and the password securely.`
        : `${u.roleLabel} ${u.fullName} created — they sign in with their PARIVESH credentials ("${u.username}").`);
      this.form.set(false);
      await this.load();
    } catch (e) {
      this.toast.err(errorMessage(e));
    } finally {
      this.busy.set(false);
    }
  }

  async setRole(u: User, role: Role, sel?: HTMLSelectElement) {
    if (role === u.role) return;
    const label = this.allRoles().find((r) => r.value === role)?.label || role;
    if (!(await this.dialog.confirm({ title: 'Change Role?', message: `${u.fullName} will become ${label}.`, okText: 'Change Role' }))) {
      if (sel) sel.selectedIndex = this.allRoles().findIndex((r) => r.value === u.role);
      return;
    }
    try {
      await this.api.put(`/api/users/${u.id}/role`, { role });
      this.toast.ok('Role updated');
    } catch (e) {
      this.toast.err(errorMessage(e));
      if (sel) sel.selectedIndex = this.allRoles().findIndex((r) => r.value === u.role);
    }
    await this.load();
  }

  async toggleActive(u: User) {
    try {
      await this.api.put(`/api/users/${u.id}`, { active: !u.active });
      await this.load();
    } catch (e) {
      this.toast.err(errorMessage(e));
    }
  }

  async resetPw(u: User) {
    const p = await this.dialog.prompt({ title: 'Reset Password', message: `Set a new password for ${u.fullName}.`, okText: 'Reset Password' },
      { label: 'New password', type: 'password', required: true, validate: (v) => (v.length < 8 ? 'Password must be at least 8 characters' : null) });
    if (!p) return;
    try {
      await this.api.put(`/api/users/${u.id}`, { password: p });
      this.toast.ok('Password reset');
    } catch (e) {
      this.toast.err(errorMessage(e));
    }
  }
}
