import { Component, ElementRef, HostListener, OnDestroy, OnInit, computed, inject, input, signal } from '@angular/core';
import { DatePipe, NgTemplateOutlet } from '@angular/common';
import { AuthService } from '../core/auth.service';
import { PortalItem, PortalMedia } from '../core/models';
import { IconComponent } from './icon.component';

type PageKind = 'cover' | 'toc' | 'item' | 'blank' | 'back';
interface BookPage { kind: PageKind; item?: PortalItem; chapter?: number }
interface Leaf { front: BookPage; back: BookPage | null }

const isImg = (m: PortalMedia) => (m.contentType || '').startsWith('image/');
const isVid = (m: PortalMedia) => (m.contentType || '').startsWith('video/');

/** "Newsletter Manual" flip book: a 3D page-flip book (two-page spread on wide screens, single page on mobile). */
@Component({
  selector: 'app-bulletin-book',
  imports: [IconComponent, DatePipe, NgTemplateOutlet],
  template: `
    <section class="bb" [class.spread]="spread()" [class.single]="!spread()" [class.full]="full()" aria-roledescription="flip book" [attr.aria-label]="title()">
      <header class="bar">
        <div class="ttl"><span class="ic"><app-icon name="book" [size]="18" /></span>
          <div><b>{{ title() }}</b><small>{{ items().length }} page{{ items().length === 1 ? '' : 's' }} · {{ where() }}</small></div></div>
        <div class="nav">
          <button class="nb" (click)="go(0)" [disabled]="pos() === 0" title="Cover" aria-label="Go to cover"><app-icon name="home" [size]="16" /></button>
          <button class="nb" (click)="prev()" [disabled]="pos() === 0" title="Previous page (←)" aria-label="Previous page"><app-icon name="chevron-left" [size]="18" /></button>
          <span class="pg" aria-live="polite">{{ indicator() }}</span>
          <button class="nb" (click)="next()" [disabled]="pos() >= leaves().length" title="Next page (→)" aria-label="Next page"><app-icon name="chevron-right" [size]="18" /></button>
          <button class="nb" (click)="toggleFull()" [title]="full() ? 'Exit full screen (Esc)' : 'Full screen'" [attr.aria-label]="full() ? 'Exit full screen' : 'Full screen'"><app-icon [name]="full() ? 'x' : 'expand'" [size]="16" /></button>
        </div>
      </header>

      <div class="stage" tabindex="0" (keydown)="key($event)" (pointerdown)="down($event)" (pointerup)="up($event)">
        <div class="book" [class.closed]="spread() && pos() === 0" [class.ended]="spread() && pos() >= leaves().length">
          @for (leaf of leaves(); track $index; let i = $index) {
            <div class="leaf" [class.flipped]="i < pos()" [class.top]="i === pos()" [style.z-index]="z(i)">
              <div class="face front"><ng-container *ngTemplateOutlet="pg; context: { $implicit: leaf.front, n: num(leaf.front) }" />
                @if (i === pos()) { <button class="corner r" (click)="next()" aria-label="Turn page"></button> }
              </div>
              <div class="face back">
                @if (leaf.back) { <ng-container *ngTemplateOutlet="pg; context: { $implicit: leaf.back, n: num(leaf.back) }" /> } @else { <div class="paper blank"></div> }
                @if (i === pos() - 1) { <button class="corner l" (click)="prev()" aria-label="Turn back"></button> }
              </div>
            </div>
          }
        </div>
      </div>

      <div class="prog" aria-hidden="true"><i [style.width.%]="leaves().length ? (pos() / leaves().length) * 100 : 0"></i></div>
      <p class="tip"><app-icon name="info" [size]="13" /> Swipe, use ← → keys or click the page corner to turn pages.</p>
    </section>

    <ng-template #pg let-p let-n="n">
      @switch (p.kind) {
        @case ('cover') {
          <div class="paper cover">
            <div class="cv-in">
              <img src="assets/logos/campa-logo.png" alt="National CAMPA" class="cv-logo" />
              <small class="cv-org">National CAMPA · MoEF&amp;CC</small>
              <h2>{{ title() }}</h2>
              <p>{{ tagline() }}</p>
              <div class="cv-meta"><span>{{ items().length }} pages</span>@if (latest()) { <span>Updated {{ latest() | date: 'dd MMM yyyy' }}</span> }</div>
              <button class="btn open" (click)="next()">Open Book <app-icon name="chevron-right" [size]="16" /></button>
            </div>
            <div class="cv-leaf a"></div><div class="cv-leaf b"></div>
          </div>
        }
        @case ('toc') {
          <div class="paper">
            <div class="run"><span>Contents</span><span>{{ n }}</span></div>
            <h3 class="toc-h"><app-icon name="list" [size]="18" /> Contents</h3>
            <ol class="toc">
              @for (it of items(); track it.id; let k = $index) {
                <li><button (click)="goItem(k)"><span class="tn">{{ k + 1 }}</span><span class="tt">{{ it.title }} @if (it.highlight) { <em class="new">NEW</em> }
                  @if (it.subtitle) { <small>{{ it.subtitle }}</small> }</span><span class="tp">p. {{ itemPageNo(k) }}</span></button></li>
              }
            </ol>
          </div>
        }
        @case ('item') {
          <div class="paper">
            <div class="run"><span>{{ title() }}</span><span>{{ n }}</span></div>
            @if (p.item.subtitle) { <span class="chap">{{ p.item.subtitle }}</span> }
            <h3 class="pt">{{ p.item.title }} @if (p.item.highlight) { <em class="new">NEW</em> }</h3>
            @if (p.item.itemDate || p.item.updatedAt) { <small class="dt"><app-icon name="calendar" [size]="12" /> {{ (p.item.itemDate || p.item.updatedAt) | date: 'dd MMM yyyy' }}</small> }
            @if (images(p.item); as imgs) {
              @if (imgs.length) {
                <button class="hero" (click)="openLight(imgs, 0)"><img [src]="url(imgs[0].id)" [alt]="imgs[0].caption || imgs[0].fileName" loading="lazy" /></button>
              }
            }
            @if (p.item.description) { <div class="body" [innerHTML]="p.item.description"></div> }
            @if (images(p.item); as imgs) {
              @if (imgs.length > 1) {
                <div class="thumbs">
                  @for (m of imgs.slice(1); track m.id; let k = $index) {
                    <button (click)="openLight(imgs, k + 1)"><img [src]="url(m.id)" [alt]="m.caption || m.fileName" loading="lazy" /></button>
                  }
                </div>
              }
            }
            @for (v of videos(p.item); track v.id) {
              <video class="vid" [src]="url(v.id)" controls preload="metadata" playsinline></video>
            }
            @if (docs(p.item); as ds) {
              @if (ds.length) {
                <div class="docs">
                  @for (d of ds; track d.id) {
                    <a [href]="url(d.id)" target="_blank" rel="noopener"><app-icon [name]="docIcon(d)" [size]="18" /><span>{{ d.fileName }}<small>{{ size(d.size) }}</small></span><app-icon name="download" [size]="15" /></a>
                  }
                </div>
              }
            }
            @if (p.item.url) { <a class="btn sm more" [href]="p.item.url" target="_blank" rel="noopener"><app-icon name="external" [size]="14" /> Open link</a> }
          </div>
        }
        @case ('back') {
          <div class="paper cover back-c">
            <div class="cv-in">
              <img src="assets/logos/campa-logo.png" alt="" class="cv-logo sm" />
              <h3>~ End of Book ~</h3>
              <p>Compensatory Afforestation Fund Management &amp; Planning Authority</p>
              <button class="btn open" (click)="go(0)"><app-icon name="chevron-left" [size]="16" /> Back to Cover</button>
            </div>
          </div>
        }
        @default { <div class="paper blank"><app-icon name="leaf" [size]="44" /></div> }
      }
    </ng-template>

    @if (light(); as l) {
      <div class="lb" (click)="light.set(null)" role="dialog" aria-label="Image viewer">
        <img [src]="url(l.list[l.i].id)" [alt]="l.list[l.i].caption || l.list[l.i].fileName" (click)="$event.stopPropagation()" />
        @if (l.list[l.i].caption) { <p>{{ l.list[l.i].caption }}</p> }
        @if (l.list.length > 1) {
          <button class="lb-n l" (click)="$event.stopPropagation(); step(-1)" aria-label="Previous image"><app-icon name="chevron-left" [size]="26" /></button>
          <button class="lb-n r" (click)="$event.stopPropagation(); step(1)" aria-label="Next image"><app-icon name="chevron-right" [size]="26" /></button>
        }
        <button class="lb-x" (click)="light.set(null)" aria-label="Close"><app-icon name="x" [size]="22" /></button>
      </div>
    }
  `,
  styles: [`
    :host { display:block; --paper:#fffdf6; --ink:#2b2b23; --spine:rgba(60,40,10,.18) }
    :host-context([data-theme='dark']) { --paper:#1d2520; --ink:#e5ece6; --spine:rgba(0,0,0,.45) }
    .bb { background: radial-gradient(1200px 400px at 50% -10%, rgba(46,125,50,.14), transparent 60%), var(--card); border-radius:18px; box-shadow:var(--shadow); padding:1rem 1rem .6rem; margin-bottom:1rem; overflow:hidden }
    .bb.full { position:fixed; inset:0; z-index:1200; margin:0; border-radius:0; display:flex; flex-direction:column; background: radial-gradient(circle at 50% 30%, #2f4a37, #0f1a13); color:#fff; padding:max(1rem, env(safe-area-inset-top)) 1rem max(.6rem, env(safe-area-inset-bottom)) }
    .bar { display:flex; justify-content:space-between; align-items:center; gap:.6rem; flex-wrap:wrap; margin-bottom:.8rem }
    .ttl { display:flex; gap:.6rem; align-items:center } .ttl b { display:block; color:var(--brand); font-size:1.05rem } .full .ttl b { color:#c8e6c9 }
    .ttl small { color:var(--muted); font-size:.75rem } .full .ttl small { color:#b0c4b5 }
    .ic { width:36px; height:36px; border-radius:10px; display:grid; place-items:center; color:#fff; background:linear-gradient(135deg, #2e7d32, #1b5e20); box-shadow:0 4px 12px rgba(46,125,50,.35) }
    .nav { display:flex; align-items:center; gap:.3rem }
    .nb { width:34px; height:34px; border-radius:50%; border:1px solid var(--line); background:var(--card); color:var(--fg); display:grid; place-items:center; cursor:pointer; transition:all .2s }
    .nb:hover:not(:disabled) { background:var(--brand); color:#fff; border-color:var(--brand); transform:scale(1.06) } .nb:disabled { opacity:.35; cursor:default }
    .pg { min-width:96px; text-align:center; font-size:.8rem; font-weight:700; color:var(--muted) } .full .pg { color:#dce8de }

    .stage { position:relative; display:flex; justify-content:center; padding:.4rem 0 1rem; outline:none; touch-action:pan-y; user-select:none }
    .full .stage { flex:1; align-items:center }
    .stage:focus-visible .book { box-shadow:0 0 0 3px rgba(46,125,50,.45) }
    .book { position:relative; height:clamp(460px, 68vh, 640px); transition: transform .8s cubic-bezier(.645,.045,.355,1); filter: drop-shadow(0 18px 28px rgba(0,0,0,.22)) }
    .spread .book { width:min(100%, 1000px) } .single .book { width:min(100%, 520px) }
    .full .book { height:min(84vh, 760px) } .full.spread .book { width:min(100%, 1180px) }
    .spread .book.closed { transform:translateX(-25%) } .spread .book.ended { transform:translateX(25%) }

    .leaf { position:absolute; top:0; height:100%; transform-origin:left center; transform-style:preserve-3d; transform:perspective(2600px) rotateY(0deg); transition: transform .9s cubic-bezier(.645,.045,.355,1), opacity .3s }
    .spread .leaf { left:50%; width:50% } .single .leaf { left:0; width:100% }
    .leaf.flipped { transform:perspective(2600px) rotateY(-180deg) }
    .single .leaf.flipped { opacity:0; pointer-events:none; transition: transform .8s cubic-bezier(.645,.045,.355,1), opacity .3s .5s }
    .spread .leaf.top:not(.flipped):hover { transform:perspective(2600px) rotateY(-4deg) }
    .face { position:absolute; inset:0; backface-visibility:hidden; -webkit-backface-visibility:hidden; overflow:hidden; background:var(--paper); color:var(--ink) }
    .front { border-radius:2px 12px 12px 2px } .back { transform:rotateY(180deg); border-radius:12px 2px 2px 12px }
    .single .front { border-radius:12px }
    .front::after, .back::after { content:''; position:absolute; top:0; bottom:0; width:38px; pointer-events:none }
    .front::after { left:0; background:linear-gradient(to right, var(--spine), transparent) }
    .back::after { right:0; background:linear-gradient(to left, var(--spine), transparent) }
    .single .front::after { display:none }

    .paper { position:absolute; inset:0; overflow:auto; padding:1.1rem 1.4rem 1.6rem; overscroll-behavior:contain; user-select:text;
      background-image: repeating-linear-gradient(0deg, transparent 0 27px, rgba(46,125,50,.035) 27px 28px) }
    .paper::-webkit-scrollbar { width:6px } .paper::-webkit-scrollbar-thumb { background:rgba(46,125,50,.35); border-radius:6px }
    .run { display:flex; justify-content:space-between; font-size:.68rem; letter-spacing:.08em; text-transform:uppercase; color:#8a8f78; border-bottom:1px solid rgba(138,143,120,.3); padding-bottom:.35rem; margin-bottom:.8rem }
    .chap { display:inline-block; font-size:.72rem; font-weight:700; letter-spacing:.06em; text-transform:uppercase; color:#fff; background:linear-gradient(90deg, #2e7d32, #66bb6a); padding:.15rem .55rem; border-radius:20px; margin-bottom:.35rem }
    .pt { margin:.1rem 0 .25rem; font-family: Georgia, 'Times New Roman', serif; font-size:1.35rem; line-height:1.25; color:var(--brand) }
    :host-context([data-theme='dark']) .pt { color:#a5d6a7 }
    .dt { display:inline-flex; gap:.25rem; align-items:center; color:#8a8f78; font-size:.75rem; margin-bottom:.6rem }
    .new { font-style:normal; font-size:.62rem; font-weight:800; color:#fff; background:#d32f2f; padding:.05rem .35rem; border-radius:4px; vertical-align:middle; animation: blink 1.4s infinite }
    @keyframes blink { 50% { opacity:.45 } }
    .hero { display:block; width:100%; border:0; padding:0; margin:.2rem 0 .7rem; border-radius:10px; overflow:hidden; cursor:zoom-in; background:#000; box-shadow:0 6px 16px rgba(0,0,0,.18) }
    .hero img { width:100%; max-height:240px; object-fit:cover; display:block; transition:transform .5s } .hero:hover img { transform:scale(1.04) }
    .body { font-size:.92rem; line-height:1.65 } .body :is(p, ul, ol, h3, h4, blockquote) { margin:0 0 .6em }
    .body > p:first-child::first-letter { float:left; font-family:Georgia, serif; font-size:2.6em; line-height:.9; padding:.05em .1em 0 0; color:var(--brand) }
    .body blockquote { border-left:4px solid #a5d6a7; padding-left:.7rem; font-style:italic }
    .thumbs { display:grid; grid-template-columns:repeat(auto-fill, minmax(84px, 1fr)); gap:.4rem; margin:.6rem 0 }
    .thumbs button { border:0; padding:0; aspect-ratio:1; border-radius:8px; overflow:hidden; cursor:zoom-in; background:#ddd }
    .thumbs img { width:100%; height:100%; object-fit:cover; transition:transform .3s } .thumbs button:hover img { transform:scale(1.1) }
    .vid { width:100%; border-radius:10px; background:#000; margin:.4rem 0; max-height:260px }
    .docs { display:flex; flex-direction:column; gap:.35rem; margin:.6rem 0 }
    .docs a { display:flex; gap:.55rem; align-items:center; padding:.5rem .65rem; border:1px dashed rgba(46,125,50,.45); border-radius:10px; color:inherit; text-decoration:none; background:rgba(46,125,50,.05); transition:all .2s }
    .docs a:hover { background:rgba(46,125,50,.14); transform:translateX(3px) }
    .docs span { flex:1; min-width:0; font-size:.84rem; font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap } .docs small { display:block; font-weight:400; color:#8a8f78 }
    .more { margin-top:.4rem; display:inline-flex; gap:.3rem; align-items:center }

    .cover { display:grid; place-items:center; text-align:center; color:#fff; overflow:hidden; background:
      radial-gradient(circle at 30% 20%, rgba(255,255,255,.18), transparent 45%),
      linear-gradient(150deg, #1b5e20 0%, #2e7d32 45%, #0d3b12 100%) }
    .cover::before { content:''; position:absolute; inset:14px; border:2px solid rgba(255,236,179,.55); border-radius:8px; pointer-events:none }
    .cv-in { position:relative; z-index:1; padding:1rem; display:flex; flex-direction:column; align-items:center; gap:.4rem }
    .cv-logo { width:96px; height:96px; object-fit:contain; background:#fff; border-radius:50%; padding:8px; box-shadow:0 8px 24px rgba(0,0,0,.35); animation: float 4s ease-in-out infinite }
    .cv-logo.sm { width:70px; height:70px }
    @keyframes float { 50% { transform:translateY(-6px) } }
    .cv-org { letter-spacing:.18em; text-transform:uppercase; font-size:.7rem; color:#ffecb3 }
    .cover h2 { margin:.2rem 0; font-family:Georgia, serif; font-size:clamp(1.6rem, 3.4vw, 2.3rem); text-shadow:0 3px 12px rgba(0,0,0,.35) }
    .cover h3 { font-family:Georgia, serif; margin:.3rem 0 }
    .cover p { max-width:30ch; margin:0; opacity:.9; font-size:.9rem }
    .cv-meta { display:flex; gap:.4rem; flex-wrap:wrap; justify-content:center; margin:.4rem 0 } .cv-meta span { background:rgba(255,255,255,.16); border-radius:20px; padding:.15rem .6rem; font-size:.75rem }
    .open { background:#ffecb3 !important; color:#1b5e20 !important; border:0 !important; font-weight:800; display:inline-flex; gap:.2rem; align-items:center; margin-top:.4rem; box-shadow:0 6px 16px rgba(0,0,0,.25) }
    .cv-leaf { position:absolute; width:180px; height:180px; border-radius:0 100% 0 100%; background:rgba(165,214,167,.14) }
    .cv-leaf.a { right:-50px; bottom:-40px; transform:rotate(20deg) } .cv-leaf.b { left:-60px; top:-50px; transform:rotate(-30deg); width:150px; height:150px }
    .back-c { background:linear-gradient(210deg, #1b5e20, #0d3b12) }
    .blank { display:grid; place-items:center; color:rgba(46,125,50,.25) }

    .toc-h { display:flex; gap:.4rem; align-items:center; font-family:Georgia, serif; color:var(--brand); margin:.2rem 0 .6rem }
    .toc { list-style:none; margin:0; padding:0 }
    .toc button { width:100%; display:flex; gap:.6rem; align-items:baseline; text-align:left; border:0; background:transparent; color:inherit; padding:.45rem .2rem; border-bottom:1px dotted rgba(138,143,120,.5); cursor:pointer; font:inherit; border-radius:6px; transition:background .2s }
    .toc button:hover { background:rgba(46,125,50,.08) }
    .tn { font-weight:800; color:var(--brand); min-width:1.4rem } .tt { flex:1; font-weight:600; font-size:.88rem } .tt small { display:block; font-weight:400; color:#8a8f78; font-size:.75rem } .tp { font-size:.75rem; color:#8a8f78; white-space:nowrap }

    .corner { position:absolute; bottom:0; width:56px; height:56px; border:0; cursor:pointer; z-index:3; padding:0; transition: all .25s }
    .corner.r { right:0; background:linear-gradient(135deg, transparent 50%, rgba(0,0,0,.08) 50%, #e9e3cf 58%, #fffaf0 100%); border-radius:0 0 12px 0 }
    .corner.l { left:0; background:linear-gradient(225deg, transparent 50%, rgba(0,0,0,.08) 50%, #e9e3cf 58%, #fffaf0 100%); border-radius:0 0 0 12px }
    .corner:hover { width:76px; height:76px }
    :host-context([data-theme='dark']) .corner.r { background:linear-gradient(135deg, transparent 50%, rgba(0,0,0,.3) 50%, #2c3a30 58%, #3a4c3f 100%) }
    :host-context([data-theme='dark']) .corner.l { background:linear-gradient(225deg, transparent 50%, rgba(0,0,0,.3) 50%, #2c3a30 58%, #3a4c3f 100%) }

    .prog { height:4px; background:rgba(46,125,50,.15); border-radius:4px; overflow:hidden } .prog i { display:block; height:100%; background:linear-gradient(90deg, #66bb6a, #2e7d32); transition:width .6s }
    .tip { margin:.45rem 0 0; font-size:.72rem; color:var(--muted); display:flex; gap:.3rem; align-items:center } .full .tip { color:#b0c4b5 }

    .lb { position:fixed; inset:0; z-index:1300; background:rgba(0,0,0,.88); display:flex; flex-direction:column; align-items:center; justify-content:center; padding:1rem; animation:fade .2s }
    .lb img { max-width:94vw; max-height:82vh; border-radius:8px; box-shadow:0 10px 40px rgba(0,0,0,.6) } .lb p { color:#eee; margin:.6rem 0 0 }
    .lb-n, .lb-x { position:absolute; border:0; background:rgba(255,255,255,.14); color:#fff; border-radius:50%; width:46px; height:46px; display:grid; place-items:center; cursor:pointer }
    .lb-n.l { left:1rem } .lb-n.r { right:1rem } .lb-x { top:max(1rem, env(safe-area-inset-top)); right:1rem }
    @keyframes fade { from { opacity:0 } }
    @media (max-width: 560px) { .bb { padding:.8rem .6rem .5rem } .paper { padding:.9rem 1rem 1.4rem } .pg { min-width:70px } }
    @media (prefers-reduced-motion: reduce) { .leaf, .book, .prog i { transition:none !important } .cv-logo, .new { animation:none } }
  `],
})
export class BulletinBookComponent implements OnInit, OnDestroy {
  items = input<PortalItem[]>([]);
  title = input('Newsletter Manual');
  tagline = input('Guidelines, templates, photos, videos and documents for preparing the CAMPA Chronicle');
  where = input('');
  private auth = inject(AuthService);
  private host = inject(ElementRef<HTMLElement>);
  private ro?: ResizeObserver;
  private sx = 0;
  private sy = 0;
  private moving = signal<number | null>(null);
  private moveTimer: any;

  spread = signal(true);
  pos = signal(0);
  full = signal(false);
  light = signal<{ list: PortalMedia[]; i: number } | null>(null);

  latest = computed(() => this.items().map((i) => i.updatedAt || i.itemDate || '').sort().pop() || null);

  /** Page sequence: cover, contents, one page per item, (blank to even out the spread), back cover. */
  pages = computed<BookPage[]>(() => {
    const p: BookPage[] = [{ kind: 'cover' }, { kind: 'toc' }];
    this.items().forEach((item, k) => p.push({ kind: 'item', item, chapter: k + 1 }));
    if (this.spread() && (p.length + 1) % 2 === 1) p.push({ kind: 'blank' });
    p.push({ kind: 'back' });
    return p;
  });

  leaves = computed<Leaf[]>(() => {
    const p = this.pages();
    const out: Leaf[] = [];
    if (this.spread()) for (let i = 0; i < p.length; i += 2) out.push({ front: p[i], back: p[i + 1] || null });
    else p.forEach((front) => out.push({ front, back: null }));
    return out;
  });

  indicator = computed(() => {
    const pos = this.pos();
    const n = this.leaves().length;
    if (pos === 0) return 'Cover';
    if (pos >= n) return 'Back cover';
    const total = this.pages().length;
    if (!this.spread()) return `${pos + 1} / ${total}`;
    return `${2 * pos}–${2 * pos + 1} / ${total}`;
  });

  ngOnInit() {
    this.ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width || 0;
      const spread = this.full() ? window.innerWidth >= 820 : w >= 820;
      if (spread === this.spread()) return;
      const page = this.spread() ? Math.max(0, 2 * this.pos() - 1) : this.pos();
      this.spread.set(spread);
      this.pos.set(Math.min(this.leaves().length, spread ? Math.ceil(page / 2) : page));
    });
    this.ro.observe(this.host.nativeElement);
  }

  ngOnDestroy() {
    this.ro?.disconnect();
    clearTimeout(this.moveTimer);
    if (this.full()) document.body.style.overflow = '';
  }

  z(i: number) {
    if (this.moving() === i) return 500;
    return i < this.pos() ? i + 1 : this.leaves().length - i + 1;
  }

  /** Displayed page number (1-based) of a page in the sequence. */
  num(p: BookPage) {
    return this.pages().indexOf(p) + 1;
  }

  itemPageNo(k: number) {
    return k + 3;
  }

  private flipTo(target: number) {
    const n = this.leaves().length;
    target = Math.max(0, Math.min(n, target));
    if (target === this.pos()) return;
    this.host.nativeElement.querySelectorAll('video').forEach((v: HTMLVideoElement) => v.pause());
    this.moving.set(target > this.pos() ? target - 1 : target);
    clearTimeout(this.moveTimer);
    this.moveTimer = setTimeout(() => this.moving.set(null), 900);
    this.pos.set(target);
  }

  next() {
    this.flipTo(this.pos() + 1);
  }

  prev() {
    this.flipTo(this.pos() - 1);
  }

  go(leaf: number) {
    this.flipTo(leaf);
  }

  goItem(k: number) {
    const page = k + 2;
    this.flipTo(this.spread() ? Math.ceil(page / 2) : page);
  }

  toggleFull() {
    const f = !this.full();
    this.full.set(f);
    document.body.style.overflow = f ? 'hidden' : '';
    const page = this.spread() ? Math.max(0, 2 * this.pos() - 1) : this.pos();
    const spread = f ? window.innerWidth >= 820 : this.host.nativeElement.getBoundingClientRect().width >= 820;
    if (spread !== this.spread()) {
      this.spread.set(spread);
      this.pos.set(Math.min(this.leaves().length, spread ? Math.ceil(page / 2) : page));
    }
  }

  key(e: KeyboardEvent) {
    if (this.light() || (e.target as HTMLElement).closest('input, textarea, video')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); this.next(); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); this.prev(); }
    else if (e.key === 'Home') { e.preventDefault(); this.go(0); }
    else if (e.key === 'End') { e.preventDefault(); this.go(this.leaves().length); }
  }

  @HostListener('document:keydown.escape')
  esc() {
    if (this.light()) this.light.set(null);
    else if (this.full()) this.toggleFull();
  }

  @HostListener('document:keydown', ['$event'])
  lightKeys(e: KeyboardEvent) {
    if (!this.light()) return;
    if (e.key === 'ArrowRight') this.step(1);
    else if (e.key === 'ArrowLeft') this.step(-1);
  }

  down(e: PointerEvent) {
    this.sx = e.clientX;
    this.sy = e.clientY;
  }

  up(e: PointerEvent) {
    if ((e.target as HTMLElement).closest('video, a, input')) return;
    const dx = e.clientX - this.sx;
    const dy = e.clientY - this.sy;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
    if (dx < 0) this.next();
    else this.prev();
  }

  url(id: number) {
    return this.auth.fileUrl(id);
  }

  images(i: PortalItem) {
    return (i.media || []).filter(isImg);
  }

  videos(i: PortalItem) {
    return (i.media || []).filter(isVid);
  }

  docs(i: PortalItem) {
    return (i.media || []).filter((m) => !isImg(m) && !isVid(m));
  }

  docIcon(m: PortalMedia) {
    const n = (m.fileName || '').toLowerCase();
    if (n.endsWith('.pdf')) return 'pdf';
    if (/\.(xlsx?|csv)$/.test(n)) return 'excel';
    return 'file-text';
  }

  size(b?: number | null) {
    if (!b) return '';
    if (b < 1024 * 1024) return `${Math.max(1, Math.round(b / 1024))} KB`;
    return `${(b / 1024 / 1024).toFixed(1)} MB`;
  }

  openLight(list: PortalMedia[], i: number) {
    this.light.set({ list, i });
  }

  step(d: number) {
    const l = this.light();
    if (!l) return;
    this.light.set({ list: l.list, i: (l.i + d + l.list.length) % l.list.length });
  }
}
