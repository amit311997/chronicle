import { Directive, ElementRef, HostListener, inject, input } from '@angular/core';
import { LangService } from '../core/lang.service';

/**
 * Hindi phonetic typing for any <input>/<textarea>: type "harit van" + space -> "हरित वन".
 * Uses Bhashini transliteration when configured, otherwise an offline phonetic keyboard. Enable with [appHindi]="true".
 */
@Directive({ selector: 'input[appHindi], textarea[appHindi]' })
export class HindiTypeDirective {
  appHindi = input<boolean>(false);
  private el = inject<ElementRef<HTMLInputElement | HTMLTextAreaElement>>(ElementRef);
  private lang = inject(LangService);

  @HostListener('input', ['$event'])
  onInput(e: Event) {
    const ie = e as InputEvent;
    if (!this.appHindi() || !ie.isTrusted || !ie.data || !/^[\s.,;:!?)\]]$/.test(ie.data)) return;
    const el = this.el.nativeElement;
    const caret = el.selectionStart ?? el.value.length;
    const before = el.value.slice(0, caret - 1);
    const m = before.match(/([A-Za-z]+)$/);
    if (!m) return;
    const word = m[1];
    const start = before.length - word.length;
    this.lang.transliterateWord(word).then((hi) => {
      if (!hi || hi === word) return;
      // earlier words may have been replaced meanwhile (positions shift): use the whole-word match closest to start
      const re = new RegExp(`(^|[^A-Za-z])(${word})(?=[^A-Za-z]|$)`, 'g');
      let at = -1;
      for (let x; (x = re.exec(el.value)); ) {
        const idx = x.index + x[1].length;
        if (at < 0 || Math.abs(idx - start) < Math.abs(at - start)) at = idx;
      }
      if (at < 0) return;
      const pos = el.selectionStart ?? el.value.length;
      el.value = el.value.slice(0, at) + hi + el.value.slice(at + word.length);
      const np = pos >= at + word.length ? pos + hi.length - word.length : pos;
      el.setSelectionRange(np, np);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }
}
