import { Component, inject } from '@angular/core';
import { I18nService } from '../core/i18n.service';
import { ThemeService } from '../core/theme.service';
import { IconComponent } from './icon.component';
import { TPipe } from './t.pipe';

/** Language picker (14 Indian languages, local i18n files) + bright / dark mode toggle. */
@Component({
  selector: 'app-ui-prefs',
  imports: [IconComponent, TPipe],
  template: `
    <label class="lp" [title]="'top.language' | t">
      <app-icon name="languages" [size]="16" />
      <select [value]="i18n.lang()" (change)="i18n.use($any($event.target).value)" [attr.aria-label]="'top.language' | t">
        @for (l of i18n.languages; track l.code) { <option [value]="l.code" [selected]="l.code === i18n.lang()">{{ l.native }}@if (l.native !== l.name) { · {{ l.name }}}</option> }
      </select>
    </label>
    <button type="button" class="tm" (click)="theme.toggle()" [title]="(theme.mode() === 'dark' ? 'top.theme.light' : 'top.theme.dark') | t"
      [attr.aria-label]="(theme.mode() === 'dark' ? 'top.theme.light' : 'top.theme.dark') | t">
      <app-icon [name]="theme.mode() === 'dark' ? 'sun' : 'moon'" [size]="16" />
    </button>
  `,
  styles: [`
    :host { display:inline-flex; align-items:center; gap:.35rem }
    .lp { display:inline-flex; align-items:center; gap:.25rem; margin:0 }
    .lp select { width:auto !important; max-width:170px; padding:.2rem 1.4rem .2rem .4rem !important; font-size:.8rem !important; min-height:0 !important; height:auto }
    .tm { display:inline-flex; align-items:center; justify-content:center; width:30px; height:30px; border-radius:50%; border:1px solid var(--line); background:var(--card); color:var(--fg); cursor:pointer }
    :host(.on-dark) .lp { color:#d7e4d8 }
    :host(.on-dark) .lp select { background:#24382a !important; color:#e5ede5 !important; border-color:#3c5440 !important }
    :host(.on-dark) .tm { background:transparent; color:#d7e4d8; border-color:#3c5440; width:24px; height:24px }
    @media (max-width: 520px) { .lp select { max-width:110px } }
  `],
})
export class UiPrefsComponent {
  i18n = inject(I18nService);
  theme = inject(ThemeService);
}
