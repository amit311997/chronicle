import { Component, inject } from '@angular/core';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-toasts',
  template: `
    <div class="toasts" aria-live="polite">
      @for (t of toast.toasts(); track t.id) {
        <div class="toast" [class]="'toast ' + t.kind" (click)="toast.dismiss(t.id)">{{ t.text }}</div>
      }
    </div>
  `,
  styles: [`
    .toasts { position:fixed; top: calc(12px + env(safe-area-inset-top, 0px)); left:50%; transform:translateX(-50%); z-index:100; display:flex; flex-direction:column; gap:.4rem; width:min(420px, 92vw) }
    .toast { padding:.65rem .9rem; border-radius:10px; color:#fff; background:#37474f; box-shadow:0 4px 14px rgba(0,0,0,.25); cursor:pointer; font-size:.9rem }
    .toast.ok { background:#2e7d32 } .toast.err { background:#c62828 }
  `],
})
export class ToastsComponent {
  toast = inject(ToastService);
}
