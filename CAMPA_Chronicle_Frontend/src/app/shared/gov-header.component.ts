import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { TPME_URL } from '../core/app-links';
import { IconComponent } from './icon.component';
import { UiPrefsComponent } from './ui-prefs.component';
import { TPipe } from './t.pipe';

/** Government-of-India style masthead: Prakriti logo · National Emblem + authority name · National CAMPA logo, with a green nav bar. */
@Component({
  selector: 'app-gov-header',
  imports: [RouterLink, RouterLinkActive, IconComponent, UiPrefsComponent, TPipe],
  template: `
    <div class="gh-util no-print">
      <div class="gh-wrap">
        <a href="#main" class="skip">{{ 'gh.skip' | t }}</a>
        <span class="spacer"></span>
        <span class="gh-gov">भारत सरकार | Government of India</span>
        <app-ui-prefs class="on-dark" />
        <span class="fs" aria-label="Text size">
          <button type="button" (click)="font(-1)" aria-label="Decrease text size">A-</button>
          <button type="button" (click)="font(0)" aria-label="Default text size">A</button>
          <button type="button" (click)="font(1)" aria-label="Increase text size">A+</button>
        </span>
      </div>
    </div>
    <header class="gh-mast">
      <div class="gh-wrap gh-row">
        <a routerLink="/" class="gh-side gh-left" aria-label="Ministry of Environment, Forest and Climate Change">
          <img src="assets/logos/prakriti.png" alt="MoEF&CC - Nature protects if she is protected" />
        </a>
        <a routerLink="/" class="gh-center">
          <img class="emblem" src="assets/logos/emblem-gold.png" alt="National Emblem of India" />
          <div class="gh-title">
            <b>National Compensatory Afforestation Fund Management and Planning Authority</b>
            <span class="abbr">(Harit GyaanKosh - A National CAMPA Digital Repository)</span>
            <small>Ministry of Environment, Forest and Climate Change · Government of India</small>
          </div>
        </a>
        <a routerLink="/" class="gh-side gh-right" aria-label="National CAMPA">
          <img src="assets/logos/campa-logo.png" alt="National CAMPA logo" />
        </a>
      </div>
    </header>
    <nav class="gh-nav no-print" [class.open]="open()">
      <div class="gh-wrap gh-navrow">
        <button class="gh-burger" type="button" (click)="open.set(!open())" aria-label="Menu"><app-icon [name]="open() ? 'x' : 'menu'" /></button>
        <div class="gh-links">
          <a routerLink="/" routerLinkActive="on" [routerLinkActiveOptions]="{ exact: true }" (click)="open.set(false)"><app-icon name="home" [size]="16" /> {{ 'gh.home' | t }}</a>
          <a routerLink="/news" routerLinkActive="on" (click)="open.set(false)"><app-icon name="newspaper" [size]="16" /> {{ 'nav.chronicle' | t }}</a>
          <a routerLink="/" fragment="notices" (click)="open.set(false)"><app-icon name="megaphone" [size]="16" /> {{ 'gh.notices' | t }}</a>
          <a routerLink="/" fragment="events" (click)="open.set(false)"><app-icon name="calendar" [size]="16" /> {{ 'gh.events' | t }}</a>
          <a routerLink="/" fragment="events" (click)="open.set(false)"><app-icon name="book" [size]="16" /> Resources</a>
        </div>
        <span class="spacer"></span>
        @if (loggedIn()) {
          <a class="gh-cta" routerLink="/dashboard"><app-icon name="dashboard" [size]="16" /> {{ 'gh.dashboard' | t }}</a>
        } @else {
          <a class="gh-cta" routerLink="/login"><app-icon name="login" [size]="16" /> {{ 'gh.login' | t }}</a>
        }
      </div>
    </nav>
  `,
  styles: [`
    :host { display:block; position:relative; z-index:30 }
    .gh-wrap { max-width:1280px; margin:0 auto; padding:0 1rem; }
    .gh-util { background:#1b2a1d; color:#d7e4d8; font-size:.74rem; padding-top: env(safe-area-inset-top,0px) }
    .gh-util .gh-wrap { display:flex; align-items:center; gap:.8rem; min-height:28px }
    .gh-util a { color:#d7e4d8; text-decoration:none } .gh-util a:hover { text-decoration:underline }
    .fs { display:flex; gap:2px } .fs button { background:transparent; color:#d7e4d8; border:1px solid #3c5440; border-radius:4px; font-size:.7rem; padding:0 .35rem; cursor:pointer; line-height:1.4 }
    .fs button:hover { background:#2e4631 }
    .skip { position:absolute; left:-999px } .skip:focus { position:static }
    .gh-mast { background:#fff; border-bottom:3px solid #f9a825; box-shadow:0 2px 8px rgba(0,0,0,.05) }
    .gh-row { display:grid; grid-template-columns: auto 1fr auto; align-items:center; gap:1rem; padding-top:.6rem; padding-bottom:.6rem }
    .gh-side img { height:78px; width:auto; display:block }
    .gh-center { display:flex; align-items:center; justify-content:center; gap:.9rem; text-decoration:none; color:#1f2a1f; text-align:center }
    .emblem { height:72px; width:auto }
    .gh-title { display:flex; flex-direction:column; align-items:center; max-width:720px }
    .gh-title b { font-size:1.12rem; line-height:1.25; letter-spacing:.01em; color:#14361a; text-transform:uppercase; font-weight:800 }
    .gh-title .abbr { font-weight:800; color:#2e7d32; font-size:1rem; margin-top:.1rem }
    .gh-title small { font-size:.8rem; color:#4d5a4e; margin-top:.15rem }
    .gh-nav { background:linear-gradient(90deg,#1b5e20,#2e7d32 60%,#388e3c); color:#fff; position:sticky; top:0; z-index:25; box-shadow:0 2px 10px rgba(0,0,0,.15) }
    .gh-navrow { display:flex; align-items:center; gap:.3rem; min-height:46px }
    .gh-links { display:flex; gap:.15rem; flex-wrap:wrap }
    .gh-links a, .gh-cta { color:#fff; text-decoration:none; padding:.55rem .8rem; border-radius:8px; display:inline-flex; align-items:center; gap:.4rem; font-size:.88rem; font-weight:600; transition:background .2s }
    .gh-links a:hover { background:rgba(255,255,255,.12) }
    .gh-links a.on { background:rgba(255,255,255,.2) }
    .gh-cta { background:#f9a825; color:#1b2a1d; } .gh-cta:hover { background:#ffb300 }
    .gh-burger { display:none; background:transparent; border:0; color:#fff; padding:.4rem; cursor:pointer }
    @media (max-width: 900px) {
      .gh-side img { height:52px } .emblem { height:50px }
      .gh-title b { font-size:.78rem } .gh-title .abbr { font-size:.78rem } .gh-title small { display:none }
      .gh-center { gap:.5rem }
      .gh-row { gap:.5rem }
      .gh-burger { display:inline-flex }
      .gh-links { display:none; position:absolute; left:0; right:0; top:100%; background:#1b5e20; flex-direction:column; padding:.5rem; box-shadow:0 8px 20px rgba(0,0,0,.25) }
      .gh-nav.open .gh-links { display:flex }
      .gh-gov { display:none }
    }
    @media (max-width: 520px) {
      .gh-right { display:none } .gh-row { grid-template-columns:auto 1fr }
      .gh-title b { font-size:.68rem }
      .emblem { height:42px } .gh-side img { height:44px }
    }
    @media print { .gh-mast { box-shadow:none } }
  `],
})
export class GovHeaderComponent {
  private auth = inject(AuthService);
  readonly tpmeUrl = TPME_URL;
  loggedIn = computed(() => this.auth.loggedIn());
  open = signal(false);

  font(d: number) {
    const cur = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const next = d === 0 ? 16 : Math.max(13, Math.min(20, cur + d));
    document.documentElement.style.fontSize = next + 'px';
  }
}
