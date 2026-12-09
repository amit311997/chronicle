import { Component, ElementRef, HostListener, effect, inject, signal, viewChild } from '@angular/core';
import { DialogService, OpenDialog } from '../core/dialog.service';
import { I18nService } from '../core/i18n.service';
import { IconComponent } from './icon.component';

/** Renders DialogService popups (alert / confirm / prompt). Mounted once in the app root. */
@Component({
  selector: 'app-dialog',
  imports: [IconComponent],
  template: `
    @if (svc.current(); as d) {
      <div class="dlg-backdrop" (click)="dismiss(d)">
        <div class="dlg" [class]="'dlg ' + (d.kind || (d.mode === 'alert' ? 'info' : 'warn'))" role="alertdialog" aria-modal="true"
             [attr.aria-labelledby]="'dlg-t-' + d.id" [attr.aria-describedby]="'dlg-m-' + d.id" (click)="$event.stopPropagation()">
          <div class="dlg-ic"><app-icon [name]="icon(d)" [size]="26" /></div>
          <h2 [id]="'dlg-t-' + d.id">{{ d.title || defaultTitle(d) }}</h2>
          @if (d.message) { <p class="dlg-msg" [id]="'dlg-m-' + d.id">{{ d.message }}</p> }
          @if (d.items?.length) { <ul class="dlg-list">@for (x of d.items; track $index) { <li>{{ x }}</li> }</ul> }
          @if (d.mode === 'prompt') {
            <label class="dlg-field">
              @if (d.input?.label) { <span>{{ d.input?.label }}</span> }
              @if (d.input?.multiline) {
                <textarea #field rows="4" [value]="value()" [placeholder]="d.input?.placeholder || ''" (input)="onInput($event)"></textarea>
              } @else {
                <input #field [type]="d.input?.type || 'text'" [value]="value()" [placeholder]="d.input?.placeholder || ''"
                       (input)="onInput($event)" (keydown.enter)="ok(d)" autocomplete="off" />
              }
            </label>
            @if (error()) { <div class="dlg-err" role="alert">{{ error() }}</div> }
          }
          <div class="dlg-actions">
            @if (d.mode !== 'alert') { <button type="button" class="btn" (click)="dismiss(d)">{{ d.cancelText || t('common.cancel', 'Cancel') }}</button> }
            <button #okBtn type="button" class="btn" [class.primary]="d.kind !== 'danger'" [class.danger-solid]="d.kind === 'danger'" (click)="ok(d)">
              {{ d.okText || t('common.ok', 'OK') }}</button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .dlg-backdrop { position: fixed; inset: 0; z-index: 2000; background: rgba(10, 25, 12, .55); backdrop-filter: blur(3px);
      -webkit-backdrop-filter: blur(3px); display: grid; place-items: center; padding: 1rem; animation: dlgFade .18s ease-out; }
    .dlg { width: min(440px, 100%); max-height: calc(100dvh - 2rem); overflow: auto; background: var(--card); color: var(--fg);
      border: 1px solid var(--line); border-radius: 16px; box-shadow: 0 24px 60px rgba(0, 0, 0, .3); padding: 1.4rem 1.4rem 1.1rem;
      text-align: center; animation: dlgPop .22s cubic-bezier(.2, .9, .3, 1.2); }
    .dlg-ic { width: 54px; height: 54px; margin: 0 auto .6rem; border-radius: 50%; display: grid; place-items: center;
      background: var(--brand-l); color: var(--brand); }
    .dlg.warn .dlg-ic { background: #fff3e0; color: var(--warn); }
    .dlg.danger .dlg-ic { background: #fdecec; color: var(--danger); }
    .dlg.info .dlg-ic { background: #e3f2fd; color: var(--info); }
    :host-context([data-theme='dark']) .dlg.warn .dlg-ic { background: #3a2a12; }
    :host-context([data-theme='dark']) .dlg.danger .dlg-ic { background: #3b1414; }
    :host-context([data-theme='dark']) .dlg.info .dlg-ic { background: #12263a; }
    h2 { margin: 0 0 .35rem; font-size: 1.12rem; }
    .dlg-msg { margin: 0; color: var(--muted); white-space: pre-line; line-height: 1.5; }
    .dlg-list { text-align: left; margin: .7rem 0 0; padding: .6rem .8rem .6rem 1.8rem; background: var(--bg); border-radius: 10px;
      font-size: .9rem; max-height: 220px; overflow: auto; }
    .dlg-field { display: grid; gap: .3rem; text-align: left; margin-top: .9rem; font-size: .88rem; font-weight: 600; }
    .dlg-field input, .dlg-field textarea { width: 100%; box-sizing: border-box; font: inherit; font-weight: 400; font-size: 16px;
      padding: .6rem .7rem; border: 1px solid var(--line); border-radius: 10px; background: var(--card); color: var(--fg); }
    .dlg-field input:focus, .dlg-field textarea:focus { outline: 2px solid var(--brand); outline-offset: 1px; }
    .dlg-err { color: var(--danger); font-size: .85rem; text-align: left; margin-top: .35rem; }
    .dlg-actions { display: flex; gap: .6rem; justify-content: center; margin-top: 1.2rem; }
    .dlg-actions .btn { min-width: 110px; justify-content: center; }
    .btn.danger-solid { background: var(--danger); border-color: var(--danger); color: #fff; }
    .btn.danger-solid:hover { background: #a61f1f; }
    @media (max-width: 560px) {
      .dlg-backdrop { place-items: end center; padding: 0; }
      .dlg { width: 100%; border-radius: 18px 18px 0 0; padding-bottom: calc(1.1rem + env(safe-area-inset-bottom, 0px));
        animation: dlgUp .25s cubic-bezier(.2, .9, .3, 1); }
      .dlg-actions { flex-direction: column-reverse; }
      .dlg-actions .btn { width: 100%; min-height: 46px; }
    }
    @keyframes dlgFade { from { opacity: 0 } }
    @keyframes dlgPop { from { opacity: 0; transform: scale(.92) translateY(8px) } }
    @keyframes dlgUp { from { transform: translateY(100%) } }
    @media (prefers-reduced-motion: reduce) { .dlg-backdrop, .dlg { animation: none; } }
  `],
})
export class DialogComponent {
  svc = inject(DialogService);
  private i18n = inject(I18nService);
  value = signal('');
  error = signal<string | null>(null);
  private field = viewChild<ElementRef<HTMLInputElement | HTMLTextAreaElement>>('field');
  private okBtn = viewChild<ElementRef<HTMLButtonElement>>('okBtn');
  private lastId = 0;
  private returnFocus: HTMLElement | null = null;

  constructor() {
    effect(() => {
      const d = this.svc.current();
      if (!d) {
        if (this.lastId) { this.returnFocus?.focus?.(); this.returnFocus = null; this.lastId = 0; }
        return;
      }
      if (d.id === this.lastId) return;
      if (!this.lastId) this.returnFocus = document.activeElement as HTMLElement | null;
      this.lastId = d.id;
      this.value.set(d.input?.value ?? '');
      this.error.set(null);
      setTimeout(() => {
        const f = this.field()?.nativeElement;
        if (f) { f.focus(); f.select?.(); } else this.okBtn()?.nativeElement.focus();
      });
    });
  }

  t(key: string, fallback: string) {
    return this.i18n.t(key, fallback);
  }

  icon(d: OpenDialog) {
    const k = d.kind || (d.mode === 'alert' ? 'info' : 'warn');
    return k === 'success' ? 'check-circle' : k === 'danger' ? 'trash' : k === 'warn' && d.mode === 'prompt' ? 'edit' : 'info';
  }

  defaultTitle(d: OpenDialog) {
    return d.mode === 'confirm' ? this.t('common.confirm', 'Please confirm')
      : d.mode === 'prompt' ? this.t('common.enterValue', 'Enter details') : this.t('common.notice', 'Notice');
  }

  onInput(e: Event) {
    this.value.set((e.target as HTMLInputElement).value);
    this.error.set(null);
  }

  ok(d: OpenDialog) {
    if (d.mode !== 'prompt') return this.svc.close(d.mode === 'confirm' ? true : undefined);
    const v = this.value();
    if (d.input?.required && !v.trim()) return this.error.set(this.t('common.required', 'This field is required'));
    const err = d.input?.validate?.(v) ?? null;
    if (err) return this.error.set(err);
    this.svc.close(v);
  }

  dismiss(d: OpenDialog) {
    this.svc.close(this.svc.dismissValue(d));
  }

  @HostListener('document:keydown.escape')
  onEsc() {
    const d = this.svc.current();
    if (d) this.dismiss(d);
  }
}
