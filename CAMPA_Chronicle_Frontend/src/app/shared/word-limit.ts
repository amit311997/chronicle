import { Component, Directive, ElementRef, HostListener, computed, inject, input } from '@angular/core';

/** Mirrors backend common/WordLimits.java — the server rejects anything above these limits. */
export const WORD_LIMITS = {
  TITLE: 25,
  SITE: 20,
  TAGS: 15,
  CONTRIBUTION: 100,
  SHORT_TEXT: 15,
  ADDRESS: 60,
  DESCRIPTION: 300,
  REVIEW_COMMENT: 150,
  EDITORIAL_NOTE: 400,
} as const;

export function countWords(t?: string | null): number {
  const plain = (t || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ');
  return plain.trim().split(/\s+/).filter(Boolean).length;
}

/** First `max` words of plain text, keeping the original spacing and line breaks. */
export function truncateWords(t: string | null | undefined, max: number): string {
  const s = t || '';
  const re = /\S+/g;
  let m: RegExpExecArray | null;
  let n = 0;
  while ((m = re.exec(s))) if (++n === max) return s.slice(0, m.index + m[0].length);
  return s;
}

/**
 * Hard word limit on an <input> / <textarea>: typing a word beyond the limit is ignored and pasted text is cut at
 * the limit, so the field can never hold more than `maxWords` words (text that was already longer can only shrink).
 */
@Directive({ selector: 'input[maxWords], textarea[maxWords]' })
export class MaxWordsDirective {
  maxWords = input.required<number>();
  private el = inject<ElementRef<HTMLInputElement | HTMLTextAreaElement>>(ElementRef).nativeElement;
  private prev: string | null = null;
  private prevCaret = 0;

  @HostListener('focus') @HostListener('keydown') @HostListener('mousedown')
  remember() {
    this.prev = this.el.value;
    this.prevCaret = this.el.selectionStart ?? this.el.value.length;
  }

  @HostListener('input', ['$event'])
  onInput(e: Event) {
    const max = this.maxWords();
    if (!max || !e.isTrusted) return;
    const value = this.el.value;
    const n = countWords(value);
    const prev = this.prev ?? '';
    const before = countWords(prev);
    if (n <= max || n <= before) {
      this.prev = value;
      return;
    }
    const type = (e as InputEvent).inputType || '';
    if (/^insertFrom(Paste|Drop)/.test(type) && before <= max) {
      this.set(truncateWords(value, max), null);
    } else {
      this.set(prev, this.prevCaret);
    }
  }

  private set(v: string, caret: number | null) {
    this.el.value = v;
    this.prev = v;
    const pos = caret ?? v.length;
    try { this.el.setSelectionRange(pos, pos); } catch { /* some input types have no selection */ }
    this.el.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

export interface LimitCheck { label: string; text?: string | null; max: number }

/** Returns one message per field that exceeds its limit (empty when everything fits). */
export function overLimits(fields: LimitCheck[]): string[] {
  return fields
    .map((f) => ({ ...f, n: countWords(f.text) }))
    .filter((f) => f.n > f.max)
    .map((f) => `${f.label}: ${f.n} words (limit ${f.max}) — shorten by ${f.n - f.max}`);
}

/** Live "n / max words" counter; turns red with a prompt to shorten once the limit is crossed. */
@Component({
  selector: 'app-wc',
  template: `<span class="wl" [class.over]="over()" [class.low]="low()" [attr.aria-live]="over() ? 'polite' : null">
    {{ n() }} / {{ max() }} words@if (over()) { — please shorten by {{ n() - max() }} } @else if (n() === max()) { — limit reached }</span>`,
  styles: [`
    :host { display:block; text-align:right }
    .wl { font-size:.72rem; font-weight:600; color:var(--muted) }
    .wl.low { color:#8d6e00 }
    .wl.over { color:#c62828 }
    :host-context([data-theme='dark']) .wl.over { color:#ef9a9a }
  `],
})
export class WordCountComponent {
  text = input<string | null | undefined>('');
  max = input.required<number>();
  min = input(0);
  n = computed(() => countWords(this.text()));
  over = computed(() => this.n() > this.max());
  low = computed(() => this.min() > 0 && this.n() > 0 && this.n() < this.min());
}
