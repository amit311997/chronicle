import { Injectable, computed, signal } from '@angular/core';

export type DialogKind = 'info' | 'success' | 'warn' | 'danger';

export interface DialogInput {
  label?: string;
  value?: string;
  placeholder?: string;
  type?: 'text' | 'password' | 'url' | 'email';
  multiline?: boolean;
  required?: boolean;
  /** Returns an error message, or null when the value is acceptable. */
  validate?: (value: string) => string | null;
}

export interface DialogOptions {
  title?: string;
  message?: string;
  /** Optional bullet list shown under the message. */
  items?: string[];
  kind?: DialogKind;
  okText?: string;
  cancelText?: string;
}

export interface OpenDialog extends DialogOptions {
  id: number;
  mode: 'alert' | 'confirm' | 'prompt';
  input?: DialogInput;
  resolve: (value: unknown) => void;
}

/** In-app replacement for window.alert / confirm / prompt (styled, iOS-PWA friendly, queued). */
@Injectable({ providedIn: 'root' })
export class DialogService {
  private seq = 0;
  private readonly queue = signal<OpenDialog[]>([]);
  readonly current = computed(() => this.queue()[0] ?? null);

  alert(opts: DialogOptions | string): Promise<void> {
    return this.open<void>('alert', norm(opts));
  }

  confirm(opts: DialogOptions | string): Promise<boolean> {
    return this.open<boolean>('confirm', norm(opts));
  }

  prompt(opts: DialogOptions | string, input: DialogInput = {}): Promise<string | null> {
    return this.open<string | null>('prompt', norm(opts), input);
  }

  close(value: unknown) {
    const d = this.current();
    if (!d) return;
    this.queue.update((q) => q.slice(1));
    d.resolve(value);
  }

  /** Value used when the dialog is dismissed (Esc / backdrop / Cancel). */
  dismissValue(d: OpenDialog): unknown {
    return d.mode === 'confirm' ? false : d.mode === 'prompt' ? null : undefined;
  }

  private open<T>(mode: OpenDialog['mode'], o: DialogOptions, input?: DialogInput): Promise<T> {
    return new Promise<T>((resolve) => {
      this.queue.update((q) => [...q, { ...o, id: ++this.seq, mode, input, resolve: resolve as (v: unknown) => void }]);
    });
  }
}

function norm(o: DialogOptions | string): DialogOptions {
  return typeof o === 'string' ? { message: o } : o;
}
