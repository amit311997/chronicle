import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: number;
  text: string;
  kind: 'ok' | 'err' | 'info';
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly toasts = signal<Toast[]>([]);
  private seq = 0;

  show(text: string, kind: Toast['kind'] = 'info', ms = 4000) {
    const t = { id: ++this.seq, text, kind };
    this.toasts.update((l) => [...l, t]);
    setTimeout(() => this.dismiss(t.id), ms);
  }

  ok(text: string) {
    this.show(text, 'ok');
  }

  err(text: string) {
    this.show(text, 'err', 7000);
  }

  dismiss(id: number) {
    this.toasts.update((l) => l.filter((x) => x.id !== id));
  }
}
