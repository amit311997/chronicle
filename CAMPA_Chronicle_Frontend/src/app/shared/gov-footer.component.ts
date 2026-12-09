import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from './icon.component';
import { TPME_URL } from '../core/app-links';

@Component({
  selector: 'app-gov-footer',
  imports: [RouterLink, IconComponent],
  template: `
    <footer class="gf no-print">
      <div class="gf-wrap">
        <div class="gf-col gf-brand">
          <div class="gf-logos">
            <img src="assets/logos/emblem-gold.png" alt="National Emblem" />
            <img src="assets/logos/campa-logo.png" alt="National CAMPA" />
          </div>
          <p><b>National CAMPA</b><br />Ministry of Environment, Forest and Climate Change<br />Indira Paryavaran Bhawan, Jor Bagh Road, New Delhi - 110003</p>
        </div>
        <div class="gf-col">
          <h4>Portal</h4>
          <a routerLink="/"><app-icon name="home" [size]="14" /> Home</a>
          <a routerLink="/news"><app-icon name="newspaper" [size]="14" /> CAMPA Chronicle</a>
          <a routerLink="/login"><app-icon name="login" [size]="14" /> Chronicle / PARIVESH Login</a>
          <a [href]="tpmeUrl + '/login'"><app-icon name="clipboard-check" [size]="14" /> TPM&amp;E Login ↗</a>
        </div>
        <div class="gf-col">
          <h4>Related Links</h4>
          <a href="https://moef.gov.in" target="_blank" rel="noopener">MoEF&amp;CC <app-icon name="external" [size]="12" /></a>
          <a href="https://parivesh.nic.in" target="_blank" rel="noopener">PARIVESH <app-icon name="external" [size]="12" /></a>
          <a href="https://fsi.nic.in" target="_blank" rel="noopener">Forest Survey of India <app-icon name="external" [size]="12" /></a>
          <a href="https://www.india.gov.in" target="_blank" rel="noopener">National Portal of India <app-icon name="external" [size]="12" /></a>
        </div>
      </div>
      <div class="gf-bottom">
        <div class="gf-wrap2">
          <span>© {{ year }} National CAMPA, Government of India. Content owned and maintained by National CAMPA.</span>
          <span>Designed for mobile · Installable app · Works offline</span>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .gf { background:#13301a; color:#cfe0d1; margin-top:2rem; padding-bottom: env(safe-area-inset-bottom,0px) }
    .gf-wrap { max-width:1280px; margin:0 auto; padding:2rem 1rem 1.2rem; display:grid; grid-template-columns:2fr 1fr 1fr; gap:1.5rem }
    .gf-logos { display:flex; gap:.8rem; align-items:center; margin-bottom:.6rem } .gf-logos img { height:56px; background:#fff; border-radius:8px; padding:4px }
    .gf p { font-size:.85rem; margin:0; line-height:1.6 }
    .gf h4 { color:#fff; margin:0 0 .6rem; font-size:.95rem; border-bottom:2px solid #f9a825; display:inline-block; padding-bottom:.2rem }
    .gf-col { display:flex; flex-direction:column; gap:.35rem }
    .gf-col a { color:#cfe0d1; text-decoration:none; font-size:.86rem; display:inline-flex; align-items:center; gap:.35rem } .gf-col a:hover { color:#fff }
    .gf-bottom { background:#0c2111; font-size:.75rem }
    .gf-wrap2 { max-width:1280px; margin:0 auto; padding:.7rem 1rem; display:flex; justify-content:space-between; gap:1rem; flex-wrap:wrap }
    @media (max-width: 760px) { .gf-wrap { grid-template-columns:1fr 1fr } .gf-brand { grid-column:1/-1 } }
  `],
})
export class GovFooterComponent {
  year = new Date().getFullYear();
  readonly tpmeUrl = TPME_URL;
}
