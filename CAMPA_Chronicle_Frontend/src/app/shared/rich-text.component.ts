import { AfterViewInit, Component, ElementRef, ViewChild, effect, inject, input, model } from '@angular/core';
import { IconComponent } from './icon.component';
import { DialogService } from '../core/dialog.service';

const ALLOWED = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'S', 'STRIKE', 'H3', 'H4', 'P', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'A', 'BR', 'DIV', 'SPAN']);

/** Strips everything except a small whitelist of formatting tags (and safe https/mailto links). */
export function cleanHtml(html: string): string {
  const doc = new DOMParser().parseFromString(`<div>${html || ''}</div>`, 'text/html');
  const walk = (el: Element) => {
    for (const c of Array.from(el.children)) {
      walk(c);
      if (!ALLOWED.has(c.tagName)) {
        c.replaceWith(...Array.from(c.childNodes));
        continue;
      }
      const href = c.tagName === 'A' ? c.getAttribute('href') || '' : '';
      for (const a of Array.from(c.attributes)) c.removeAttribute(a.name);
      if (c.tagName === 'A' && /^(https?:|mailto:)/i.test(href)) {
        c.setAttribute('href', href);
        c.setAttribute('target', '_blank');
        c.setAttribute('rel', 'noopener');
      }
      if (c.tagName === 'DIV') {
        const p = doc.createElement('p');
        p.append(...Array.from(c.childNodes));
        c.replaceWith(p);
      }
      if (c.tagName === 'SPAN') c.replaceWith(...Array.from(c.childNodes));
    }
  };
  const root = doc.body.firstElementChild as Element;
  walk(root);
  return root.innerHTML.replace(/(<p><br><\/p>)+$/g, '').trim();
}

function toHtml(v: string) {
  if (!v) return '';
  if (/<\/?(p|h[1-6]|ul|ol|li|br|b|strong|em|i|u|blockquote)\b/i.test(v)) return v;
  const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return v.split(/\n{1,}/).map((p) => p.trim()).filter(Boolean).map((p) => `<p>${esc(p)}</p>`).join('');
}

/** Lightweight WYSIWYG editor (contenteditable) — works on iOS Safari / Android / desktop. */
@Component({
  selector: 'app-rich-text',
  imports: [IconComponent],
  template: `
    <div class="rt" [class.ro]="readonly()">
      @if (!readonly()) {
        <div class="tb" role="toolbar" aria-label="Formatting">
          @for (b of tools; track b.cmd + (b.arg || '')) {
            <button type="button" [title]="b.title" (mousedown)="$event.preventDefault()" (click)="exec(b.cmd, b.arg)"><app-icon [name]="b.icon" [size]="15" /></button>
          }
          <button type="button" title="Link" (mousedown)="$event.preventDefault()" (click)="link()"><app-icon name="link" [size]="15" /></button>
          <button type="button" title="Clear formatting" (mousedown)="$event.preventDefault()" (click)="exec('removeFormat'); exec('formatBlock', 'P')"><app-icon name="clear-format" [size]="15" /></button>
        </div>
      }
      <div #ed class="ed" [attr.contenteditable]="!readonly()" [attr.data-ph]="placeholder()" (input)="changed()" (blur)="changed(true)" (paste)="paste($event)"></div>
    </div>
  `,
  styles: [`
    .rt { border:1px solid var(--line); border-radius:10px; background:var(--card); overflow:hidden; font-weight:400 }
    .rt:focus-within { border-color:var(--brand); box-shadow:0 0 0 3px rgba(46,125,50,.15) }
    .tb { display:flex; flex-wrap:wrap; gap:2px; padding:4px; border-bottom:1px solid var(--line); background:var(--bg) }
    .tb button { border:0; background:transparent; border-radius:6px; width:30px; height:30px; display:grid; place-items:center; cursor:pointer; color:var(--fg) }
    .tb button:hover { background:#e8f5e9; color:var(--brand) }
    .ed { min-height:120px; max-height:420px; overflow:auto; padding:.6rem .75rem; outline:none; font-size:.9rem; line-height:1.55 }
    .ed:empty::before { content: attr(data-ph); color: var(--muted) }
    .ed :is(p, h3, h4, ul, ol, blockquote) { margin: 0 0 .5em }
    .ed blockquote { border-left:4px solid #a5d6a7; padding-left:.6rem; font-style:italic }
    .ro .ed { background:var(--bg) }
  `],
})
export class RichTextComponent implements AfterViewInit {
  value = model<string>('');
  readonly = input(false);
  placeholder = input('Write here…');
  @ViewChild('ed') ed!: ElementRef<HTMLDivElement>;
  private last = '';

  tools = [
    { cmd: 'bold', icon: 'bold', title: 'Bold' },
    { cmd: 'italic', icon: 'italic', title: 'Italic' },
    { cmd: 'underline', icon: 'underline', title: 'Underline' },
    { cmd: 'strikeThrough', icon: 'strike', title: 'Strikethrough' },
    { cmd: 'formatBlock', arg: 'H3', icon: 'h3', title: 'Heading' },
    { cmd: 'formatBlock', arg: 'P', icon: 'para', title: 'Paragraph' },
    { cmd: 'insertUnorderedList', icon: 'list', title: 'Bullet list' },
    { cmd: 'insertOrderedList', icon: 'list-ordered', title: 'Numbered list' },
    { cmd: 'formatBlock', arg: 'BLOCKQUOTE', icon: 'quote', title: 'Quote' },
    { cmd: 'undo', icon: 'undo', title: 'Undo' },
    { cmd: 'redo', icon: 'redo', title: 'Redo' },
  ] as { cmd: string; arg?: string; icon: string; title: string }[];
  private dialog = inject(DialogService);

  constructor() {
    effect(() => {
      const v = this.value() || '';
      if (this.ed && v !== this.last && document.activeElement !== this.ed.nativeElement) this.render(v);
    });
  }

  ngAfterViewInit() {
    this.render(this.value() || '');
  }

  private render(v: string) {
    this.ed.nativeElement.innerHTML = cleanHtml(toHtml(v));
    this.last = v;
  }

  exec(cmd: string, arg?: string) {
    this.ed.nativeElement.focus();
    document.execCommand(cmd, false, arg);
    this.changed();
  }

  async link() {
    const sel = window.getSelection();
    const range = sel && sel.rangeCount && this.ed.nativeElement.contains(sel.anchorNode) ? sel.getRangeAt(0).cloneRange() : null;
    const u = await this.dialog.prompt({ title: 'Insert link', message: 'Only https://, http:// or mailto: links are allowed.', okText: 'Insert' },
      { label: 'Link URL', type: 'url', placeholder: 'https://…', required: true,
        validate: (v) => (/^(https?:\/\/|mailto:)/i.test(v.trim()) ? null : 'Only https://, http:// or mailto: links are allowed') });
    if (!u) return;
    this.ed.nativeElement.focus();
    if (range) { sel!.removeAllRanges(); sel!.addRange(range); }
    this.exec('createLink', u.trim());
  }

  paste(e: ClipboardEvent) {
    const html = e.clipboardData?.getData('text/html');
    const text = e.clipboardData?.getData('text/plain') || '';
    e.preventDefault();
    document.execCommand('insertHTML', false, html ? cleanHtml(html) : toHtml(text));
    this.changed();
  }

  changed(final = false) {
    const raw = this.ed.nativeElement.innerHTML;
    const v = final ? cleanHtml(raw) : raw;
    if (final && v !== raw) this.ed.nativeElement.innerHTML = v;
    this.last = v;
    this.value.set(v);
  }
}
