import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { PushService } from '../core/push.service';
import { ToastService } from '../core/toast.service';
import { errorMessage } from '../core/auth.interceptor';
import { AppNotification } from '../core/models';
import { IconComponent } from '../shared/icon.component';

@Component({
  selector: 'app-notifications',
  imports: [IconComponent, DatePipe, FormsModule],
  template: `
    <div class="page-head">
      <div><h2>Notifications</h2><p class="muted">{{ unread() }} unread</p></div>
      <div class="actions">
        <button class="btn" (click)="readAll()" [disabled]="!unread()"><app-icon name="check" /> Mark All Read</button>
        <button class="btn" (click)="load()"><app-icon name="refresh" /></button>
      </div>
    </div>
    @if (auth.isNational()) {
      <details class="card">
        <summary><b><app-icon name="megaphone" /> Broadcast Push to All Users</b></summary>
        <div class="bc">
          <input placeholder="Title" [(ngModel)]="bc.title" />
          <textarea rows="2" placeholder="Message" [(ngModel)]="bc.body"></textarea>
          <input placeholder="Link (e.g. /news)" [(ngModel)]="bc.url" />
          <button class="btn primary" (click)="broadcast()" [disabled]="!bc.title">Send</button>
        </div>
      </details>
    }
    <div class="card list">
      @for (n of items(); track n.id) {
        <div class="it" [class.unread]="!n.read" (click)="open(n)">
          <span class="dot"></span>
          <div class="tx"><b>{{ n.title }}</b>@if (n.body) {<p>{{ n.body }}</p>}<small class="muted">{{ n.createdAt | date: 'dd MMM yyyy, HH:mm' }}</small></div>
          <button class="btn sm" (click)="del(n, $event)" title="Delete"><app-icon name="x" /></button>
        </div>
      } @empty { <p class="muted">No notifications yet.</p> }
    </div>
  `,
  styles: [`
    .list { padding:0 } .it { display:flex; gap:.7rem; align-items:flex-start; padding:.8rem 1rem; border-bottom:1px solid var(--line); cursor:pointer }
    .it:hover { background:rgba(46,125,50,.05) } .it.unread { background:rgba(46,125,50,.08) }
    .dot { width:9px; height:9px; border-radius:50%; margin-top:.4rem; flex:none; background:transparent } .unread .dot { background:var(--brand) }
    .tx { flex:1 } .tx p { margin:.15rem 0; font-size:.9rem }
    .bc { display:grid; gap:.5rem; margin-top:.6rem; max-width:520px }
  `],
})
export class NotificationsComponent implements OnInit {
  auth = inject(AuthService);
  private api = inject(ApiService);
  private router = inject(Router);
  private toast = inject(ToastService);
  items = signal<AppNotification[]>([]);
  unread = signal(0);
  bc = { title: '', body: '', url: '/news' };

  ngOnInit() {
    this.load();
  }

  async load() {
    const r = await this.api.get<{ items: AppNotification[]; unread: number }>('/api/notifications');
    this.items.set(r.items);
    this.unread.set(r.unread);
  }

  async open(n: AppNotification) {
    if (!n.read) await this.api.post(`/api/notifications/${n.id}/read`).catch(() => {});
    if (n.url) this.router.navigateByUrl(n.url);
    else this.load();
  }

  async readAll() {
    await this.api.post('/api/notifications/read-all');
    this.load();
  }

  async del(n: AppNotification, ev: Event) {
    ev.stopPropagation();
    await this.api.delete(`/api/notifications/${n.id}`);
    this.load();
  }

  async broadcast() {
    try {
      await this.api.post('/api/push/broadcast', this.bc);
      this.toast.ok('Broadcast sent');
      this.bc = { title: '', body: '', url: '/news' };
    } catch (e) {
      this.toast.err(errorMessage(e));
    }
  }
}

@Component({
  selector: 'app-profile',
  imports: [IconComponent, FormsModule, DatePipe],
  template: `
    <div class="page-head"><div><h2>My Profile</h2></div></div>
    <div class="grid">
      @if (auth.user(); as u) {
        <div class="card">
          <div class="who"><span class="av">{{ u.fullName.charAt(0) }}</span><div><h3>{{ u.fullName }}</h3><span class="badge s-APPROVED">{{ u.roleLabel }}</span></div></div>
          <table class="table compact">
            <tr><th>Username</th><td>{{ u.username }}</td></tr>
            <tr><th>Login via</th><td>{{ u.source === 'PARIVESH' ? 'PARIVESH SSO' : 'Chronicle' }}</td></tr>
            @if (u.email) { <tr><th>E-mail</th><td>{{ u.email }}</td></tr> }
            @if (u.mobile) { <tr><th>Mobile</th><td>{{ u.mobile }}</td></tr> }
            @if (u.designation) { <tr><th>Designation</th><td>{{ u.designation }}</td></tr> }
            @if (u.organisation) { <tr><th>Organisation</th><td>{{ u.organisation }}</td></tr> }
            @if (u.stateName) { <tr><th>State</th><td>{{ u.stateName }}</td></tr> }
            @if (u.divisionName) { <tr><th>Division</th><td>{{ u.divisionName }}</td></tr> }
            @if (u.lastLoginAt) { <tr><th>Last Login</th><td>{{ u.lastLoginAt | date: 'dd MMM yyyy HH:mm' }}</td></tr> }
          </table>
        </div>
      }

      <div class="card">
        <h3><app-icon name="bell" /> Push Notifications</h3>
        @switch (push.state()) {
          @case ('subscribed') {
            <p><app-icon name="check-circle" /> Enabled on this device. You will be alerted about assignments, reviews and new newsletters.</p>
            <div class="btn-group"><button class="btn" (click)="test()">Send Test</button><button class="btn danger" (click)="push.disable()">Disable</button></div>
          }
          @case ('needs-install') {
            <p><b>iPhone / iPad:</b> notifications work only when the app is installed (iOS 16.4+).</p>
            <ol class="small"><li>Tap the <b>Share</b> button <span aria-hidden="true"><app-icon name="share" /></span> in Safari</li><li>Choose <b>Add to Home Screen</b></li><li>Open <b>CAMPA TPM&amp;E</b> from your Home Screen and come back here</li></ol>
          }
          @case ('denied') { <p>Notifications are blocked. Allow them for this site in your browser / iOS Settings <app-icon name="arrow-right" /> Notifications.</p> }
          @case ('unsupported') { <p class="muted">This browser does not support web push (or the app is running in development mode without a service worker).</p> }
          @default {
            <p>Get instant alerts on this device.</p>
            <button class="btn primary" (click)="enable()" [disabled]="busy()">Enable Notifications</button>
          }
        }
        @if (push.installPrompt()) { <hr /><button class="btn" (click)="push.install()"><app-icon name="phone2" /> Install App</button> }
      </div>

      @if (auth.user()?.source !== 'PARIVESH') {
        <div class="card">
          <h3><app-icon name="key" /> Change Password</h3>
          <form class="pw" (ngSubmit)="changePw()">
            <input type="password" name="o" placeholder="Current password" [(ngModel)]="pw.oldPassword" autocomplete="current-password" required />
            <input type="password" name="n" placeholder="New password (min 8 chars)" [(ngModel)]="pw.newPassword" autocomplete="new-password" required minlength="8" />
            <input type="password" name="c" placeholder="Confirm new password" [(ngModel)]="pw.confirm" autocomplete="new-password" required />
            <button class="btn primary" [disabled]="!pw.oldPassword || pw.newPassword.length < 8 || pw.newPassword !== pw.confirm">Update Password</button>
          </form>
        </div>
      }
      <div class="card"><button class="btn danger block" (click)="auth.logout()">Sign Out</button></div>
    </div>
  `,
  styles: [`
    .grid { display:grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap:1rem; align-items:start }
    .who { display:flex; gap:.8rem; align-items:center; margin-bottom:.8rem } .who h3 { margin:0 0 .2rem }
    .av { width:52px; height:52px; border-radius:50%; background:var(--brand); color:#fff; display:grid; place-items:center; font-size:1.4rem; font-weight:700 }
    h3 { margin-top:0 } .pw { display:grid; gap:.5rem } th { text-align:left; width:38% }
  `],
})
export class ProfileComponent implements OnInit {
  auth = inject(AuthService);
  push = inject(PushService);
  private api = inject(ApiService);
  private toast = inject(ToastService);
  busy = signal(false);
  pw = { oldPassword: '', newPassword: '', confirm: '' };

  ngOnInit() {
    this.auth.refreshMe();
    this.push.refreshState();
  }

  async enable() {
    this.busy.set(true);
    try {
      await this.push.enable();
      this.toast.ok('Notifications enabled');
    } catch (e: any) {
      this.toast.err(e?.message || errorMessage(e));
      this.push.refreshState();
    } finally {
      this.busy.set(false);
    }
  }

  async test() {
    await this.api.post('/api/push/test');
    this.toast.ok('Test sent — check your notifications');
  }

  async changePw() {
    try {
      await this.api.post('/api/auth/change-password', { oldPassword: this.pw.oldPassword, newPassword: this.pw.newPassword });
      this.toast.ok('Password updated');
      this.pw = { oldPassword: '', newPassword: '', confirm: '' };
    } catch (e) {
      this.toast.err(errorMessage(e));
    }
  }
}
