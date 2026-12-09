import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { ApiService } from '../core/api.service';
import { errorMessage } from '../core/auth.interceptor';
import { IconComponent } from '../shared/icon.component';
import { GovHeaderComponent } from '../shared/gov-header.component';
import { GovFooterComponent } from '../shared/gov-footer.component';
import { TPME_URL } from '../core/app-links';

@Component({
  selector: 'app-login',
  imports: [IconComponent, FormsModule, RouterLink, GovHeaderComponent, GovFooterComponent],
  template: `
    <app-gov-header />
    <main id="main" class="login-page">
      <section class="intro">
        <div class="intro-in">
          <span class="kicker"><app-icon name="shield" [size]="14" /> Secure Access</span>
          <h1>Harit GyaanKosh - A National CAMPA Digital Repository</h1>
          <p>The Harit GyaanKosh knowledge repository and the quarterly CAMPA Chronicle e-newsletter of National CAMPA - in one mobile-ready app.</p>
          <ul class="feat">
            <li><span><app-icon name="book" /></span><div><b>Structured Collection of Stories</b><small>Organised repository of conservation stories from various parts of the country.</small></div></li>
            <li><span><app-icon name="sparkles" /></span><div><b>Verified CAMPA Works</b><small>Accurate and authenticated records of CAMPA projects and activities.</small></div></li>
            <li><span><app-icon name="newspaper" /></span><div><b>People, Participation and Conservation</b><small>Highlighting the role of communities in driving conservation outcomes.</small></div></li>
            <li><span><app-icon name="bell" /></span><div><b>One Repository, Shared Conservation Knowledge Platform</b><small>Working together to build a comprehensive knowledge base for conservation efforts.</small></div></li>
          </ul>
        </div>
      </section>

      <section class="login-card">
        <div class="lc-head">
          <img src="assets/logos/campa-logo.png" alt="" />
          <div><h2>Sign In</h2><p class="muted small">One login for Chronicle &amp; PARIVESH users</p></div>
        </div>
        <form (ngSubmit)="submit()" autocomplete="on">
          <div class="fld">
            <label for="usr">Username / PARIVESH e-mail</label>
            <div class="inp"><app-icon name="users" [size]="16" />
              <input id="usr" name="username" [(ngModel)]="username" required autocomplete="username" autocapitalize="none" placeholder="username or name@nic.in" /></div>
          </div>
          <div class="fld">
            <label for="pwd">Password</label>
            <div class="inp"><app-icon name="key" [size]="16" />
              <input id="pwd" name="password" [type]="show() ? 'text' : 'password'" [(ngModel)]="password" required autocomplete="current-password" />
              <button type="button" class="eye" (click)="show.set(!show())" [attr.aria-label]="show() ? 'Hide password' : 'Show password'"><app-icon [name]="show() ? 'eye-off' : 'eye'" [size]="16" /><span>{{ show() ? 'Hide' : 'Show' }}</span></button>
            </div>
          </div>
          <div class="fld">
  <label for="role">Select Role</label>
  <div class="">
    <select id="role" name="role" [(ngModel)]="selectedRole" required>
      <option value="">Select Role</option>
      <option value="parivesh">Parivesh</option>
      <option value="local">Others</option>
    </select>
  </div>
</div>
          <!-- <div class="fld">
            <label for="cap">Security Check</label>
            <div class="cap-row">
              <div class="cap-img">
                @if (captchaImg()) { <img [src]="captchaImg()" alt="Captcha image - type the characters shown" /> } @else { <span class="muted small">Loading…</span> }
              </div>
              <button type="button" class="btn sm" (click)="loadCaptcha()" aria-label="New captcha" title="New captcha"><app-icon name="refresh" [size]="16" /></button>
            </div>
            <input id="cap" name="captcha" [(ngModel)]="captcha" required maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Type the characters shown above" />
          </div> -->
          @if (error()) { <div class="alert err" role="alert"><app-icon name="x-circle" [size]="16" /> {{ error() }}</div> }
          <button class="btn primary block lg" [disabled]="busy() || !username || !password ">
            @if (busy()) { Signing in… } @else { <app-icon name="login" [size]="18" /> Sign In }
          </button>
        </form>
        <p class="small muted note"><app-icon name="info" [size]="14" /><span><b>DFO / State/UT CAMPA / National CAMPA</b> — sign in with your PARIVESH credentials (account is created on first login).
          <b>Institutions</b> — use your registered official e-mail. National Editorial Team and NCAMPA IT &amp; Social Media Cell accounts are created by National CAMPA.</span></p>
        <div class="lc-links">
          <a routerLink="/"><app-icon name="home" [size]="15" /> Home</a>
          <a routerLink="/news"><app-icon name="newspaper" [size]="15" /> Read CAMPA Chronicle</a>
        </div>
      </section>
    </main>
    <app-gov-footer />
  `,
  styles: [`
    :host { display:block; min-height:100dvh; background:var(--bg) }
    .login-page { max-width:1180px; margin:0 auto; padding:2rem 1rem; display:grid; grid-template-columns: 1.1fr 1fr; gap:2rem; align-items:stretch }
    .intro { border-radius:18px; color:#fff; overflow:hidden; position:relative;
      background: linear-gradient(160deg, rgba(10,45,18,.92), rgba(27,94,32,.86) 55%, rgba(51,105,30,.82)), url('/assets/home/slide-forest.svg') center/cover; }
    .intro-in { padding:2rem; position:relative }
    .kicker { display:inline-flex; gap:.35rem; align-items:center; background:rgba(255,255,255,.15); border-radius:20px; padding:.2rem .7rem; font-size:.75rem; font-weight:700; letter-spacing:.04em; text-transform:uppercase }
    .intro h1 { font-size:1.7rem; margin:.8rem 0 .4rem; line-height:1.2 }
    .intro p { opacity:.9; margin:0 0 1.2rem }
    .feat { list-style:none; margin:0; padding:0; display:grid; gap:.8rem }
    .feat li { display:flex; gap:.8rem; align-items:flex-start; background:rgba(255,255,255,.08); border:1px solid rgba(255,255,255,.12); border-radius:12px; padding:.7rem .8rem; transition:transform .2s, background .2s }
    .feat li:hover { transform:translateX(4px); background:rgba(255,255,255,.13) }
    .feat li > span { background:#f9a825; color:#1b2a1d; border-radius:10px; width:38px; height:38px; display:grid; place-items:center; flex:none }
    .feat b { display:block; font-size:.95rem } .feat small { opacity:.85; font-size:.8rem }
    .login-card { background:var(--card); border:1px solid var(--line); border-radius:18px; box-shadow:0 10px 40px rgba(16,40,16,.12); padding:1.6rem; align-self:center; animation: rise .4s ease both }
    @keyframes rise { from { opacity:0; transform: translateY(12px) } to { opacity:1; transform:none } }
    .lc-head { display:flex; gap:.8rem; align-items:center; margin-bottom:.6rem } .lc-head img { width:56px; height:56px }
    .lc-head h2 { margin:0; color:var(--brand-d) } .lc-head p { margin:0 }
    form { display:flex; flex-direction:column; gap:.9rem; margin-top:1rem }
    .fld { display:flex; flex-direction:column; gap:.35rem } .fld label { font-weight:700; font-size:.84rem }
    .inp { display:flex; align-items:center; gap:.4rem; border:1px solid #c9d3c7; border-radius:10px; padding:0 .6rem; background:var(--card); color:var(--muted); transition: border-color .15s, box-shadow .15s }
    .inp:focus-within { border-color:var(--brand); box-shadow:0 0 0 3px rgba(46,125,50,.18) }
    .inp input { border:0 !important; box-shadow:none !important; padding-left:.2rem !important; background:transparent !important; flex:1 }
    .eye { background:none; border:0; color:var(--brand); cursor:pointer; display:inline-flex; gap:.25rem; align-items:center; font-weight:600; font-size:.8rem }
    .cap-row { display:flex; gap:.5rem; align-items:center }
    .cap-img { flex:1; height:56px; border:1px dashed #a5c4a7; border-radius:10px; display:grid; place-items:center; background:#f6fbf6; overflow:hidden }
    .cap-img img { height:54px; width:auto; user-select:none; -webkit-user-drag:none }
    #cap { letter-spacing:.25em; text-transform:uppercase; font-weight:700 }
    .btn.lg { min-height:46px; font-size:1rem; border-radius:10px }
    .alert { display:flex; gap:.4rem; align-items:center; margin:0 }
    .note { display:flex; gap:.35rem; margin-top:1rem; align-items:flex-start } .note app-icon { flex:none; margin-top:2px }
    .lc-links { display:flex; justify-content:space-between; margin-top:1rem; padding-top:.8rem; border-top:1px solid var(--line); font-size:.86rem }
    .lc-links a { display:inline-flex; gap:.3rem; align-items:center; text-decoration:none; font-weight:600 }
    @media (max-width: 900px) {
      .login-page { grid-template-columns:1fr; padding:1rem .75rem; gap:1rem }
      .intro { order:2 } .intro h1 { font-size:1.3rem }
    }
  `],
})
export class LoginComponent implements OnInit {
  private auth = inject(AuthService);
  private api = inject(ApiService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  readonly tpmeUrl = TPME_URL;
  busy = signal(false);
  show = signal(false);
  error = signal('');
  captchaImg = signal('');
  private captchaId = '';
  username = '';
  password = '';
  captcha = '';
  selectedRole:any='';

  constructor() {
    if (this.auth.loggedIn()) this.router.navigateByUrl('/dashboard');
  }

  ngOnInit() {
   // this.loadCaptcha();
  }

  async loadCaptcha() {
    this.captcha = '';
    try {
      const c = await this.api.get<{ id: string; image: string }>('/api/auth/captcha');
      debugger
      this.captchaId = c.id;
      this.captchaImg.set(c.image);
    } catch (e) {
      this.captchaImg.set('');
      this.error.set('Could not load captcha - check your connection. ' + errorMessage(e));
    }
  }

  async submit() {
    if (!this.selectedRole) {
  this.error.set('Please select a role before signing in.');
  return;
}

    this.busy.set(true);
    this.error.set('');
    try {
      await this.auth.login(this.username.trim(), this.password, this.selectedRole);
      this.router.navigateByUrl(this.route.snapshot.queryParamMap.get('returnUrl') || '/dashboard');
    } catch (e) {
      this.error.set(errorMessage(e));
     // this.loadCaptcha();
    } finally {
      this.busy.set(false);
    }
  }
}
