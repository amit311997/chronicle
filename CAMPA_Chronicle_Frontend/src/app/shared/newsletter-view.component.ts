import {
  Component,
  ViewEncapsulation,
  computed,
  inject,
  input,
  signal,
  effect
} from '@angular/core';
import { DatePipe, NgTemplateOutlet } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MediaRef, Newsletter, NewsletterSection, NewsletterTemplate, NEWS_COMPONENTS } from '../core/models';
import { AuthService } from '../core/auth.service';
import { IconComponent } from './icon.component';
import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';


export const NEWSLETTER_TEMPLATES: NewsletterTemplate[] = [
  { id: 1, name: 'Classic Green', layout: 'single', primary: '#1b5e20', accent: '#a5d6a7', description: 'Traditional magazine, single column, serif headings' },
  { id: 2, name: 'Forest Canopy', layout: 'two-column', primary: '#2e7d32', accent: '#ffcc80', description: 'Two column broadsheet with photo-led stories' },
  { id: 3, name: 'Monsoon Blue', layout: 'single', primary: '#0d47a1', accent: '#81d4fa', description: 'Water & watershed focused, cool palette' },
  { id: 4, name: 'Earth Tones', layout: 'grid', primary: '#5d4037', accent: '#d7ccc8', description: 'Card grid with soil / earth palette' },
  { id: 5, name: 'Government Formal', layout: 'single', primary: '#263238', accent: '#ff9933', description: 'Formal bulletin with tricolour accent' },
  { id: 6, name: 'Magazine Hero', layout: 'hero', primary: '#004d40', accent: '#ffd54f', description: 'Large hero cover image, story cards below' },
  { id: 7, name: 'Minimal White', layout: 'single', primary: '#212121', accent: '#4caf50', description: 'Clean, lots of white space, sans-serif' },
  { id: 8, name: 'Timeline', layout: 'timeline', primary: '#33691e', accent: '#c5e1a5', description: 'Stories laid out on a vertical timeline' },
  { id: 9, name: 'Data Story', layout: 'dashboard', primary: '#1a237e', accent: '#80cbc4', description: 'Snapshot KPI tiles and tables first' },
  { id: 10, name: 'Photo Essay', layout: 'masonry', primary: '#3e2723', accent: '#ffab91', description: 'Masonry photo gallery with captions' },
  { id: 11, name: 'Newspaper', layout: 'three-column', primary: '#000000', accent: '#b71c1c', description: 'Classic three column newspaper' },
  { id: 12, name: 'Tribal Art', layout: 'two-column', primary: '#bf360c', accent: '#ffe0b2', description: 'Warli inspired borders and warm colours' },
  { id: 13, name: 'Himalayan', layout: 'hero', primary: '#37474f', accent: '#b3e5fc', description: 'Mountain blue-grey with hero banner' },
  { id: 14, name: 'Mangrove Coast', layout: 'grid', primary: '#006064', accent: '#a7ffeb', description: 'Teal coastal palette, card grid' },
  { id: 15, name: 'Desert Bloom', layout: 'single', primary: '#e65100', accent: '#fff3e0', description: 'Warm sand palette for arid restoration' },
  { id: 16, name: 'Wildlife', layout: 'masonry', primary: '#1b5e20', accent: '#ffeb3b', description: 'Flora & fauna focused, bold imagery' },
  { id: 17, name: 'Dark Night', layout: 'two-column', primary: '#121212', accent: '#69f0ae', description: 'Dark mode reading experience' },
  { id: 18, name: 'Sidebar Digest', layout: 'sidebar', primary: '#4a148c', accent: '#e1bee7', description: 'Main stories with highlights sidebar' },
  { id: 19, name: 'Infographic', layout: 'dashboard', primary: '#00695c', accent: '#ffca28', description: 'Icon-led infographic blocks' },
  { id: 20, name: 'Compact Brief', layout: 'compact', primary: '#2e7d32', accent: '#e8f5e9', description: 'One page brief, ideal for WhatsApp / print' },
];

const ICONS: Record<string, string> = {
  SNAPSHOTS: 'chart', GIS_CORNER: 'map', SUCCESS_STORY: 'tree', SCHEME_SPOTLIGHT: 'idea', FLORA_FAUNA: 'bird',
  COMMUNITY_LIVELIHOOD: 'handshake', SCIENCE_INNOVATION: 'microscope', POLICY_GOVERNANCE: 'scale', EVENTS_OPPORTUNITIES: 'calendar',
};

/** Fixed labels of the newsletter chrome, per language. */
const LABELS_EN = {
  name: 'CAMPA Chronicle', tag: 'Quarterly e-Newsletter · National CAMPA, MoEF&CC', theme: 'Theme', editor: "From the Editor's Desk",
  editorShort: "Editor's Desk", inIssue: 'In this issue', empty: 'No stories added yet.', watch: 'Watch video', doc: 'Document',
  preview: 'Preview', hide: 'Hide', download: 'Download', kpi: 'Stories in this issue',
  foot1: 'Published by National CAMPA, Ministry of Environment, Forest and Climate Change, Government of India.',
  foot2: 'Content sourced from the Harit GyaanKosh repository — contributed by State CAMPAs, DFOs and institutions.',
};
const LABELS: Record<'en' | 'hi', typeof LABELS_EN> = {
  en: LABELS_EN,
  hi: {
    name: '\u0915\u0948\u092e\u094d\u092a\u093e \u0915\u094d\u0930\u0949\u0928\u093f\u0915\u0932', tag: '\u0924\u094d\u0930\u0948\u092e\u093e\u0938\u093f\u0915 \u0908-\u0938\u092e\u093e\u091a\u093e\u0930 \u092a\u0924\u094d\u0930 · \u0930\u093e\u0937\u094d\u091f\u094d\u0930\u0940\u092f \u0915\u0948\u092e\u094d\u092a\u093e, \u092a\u0930\u094d\u092f\u093e\u0935\u0930\u0923, \u0935\u0928 \u090f\u0935\u0902 \u091c\u0932\u0935\u093e\u092f\u0941 \u092a\u0930\u093f\u0935\u0930\u094d\u0924\u0928 \u092e\u0902\u0924\u094d\u0930\u093e\u0932\u092f',
    theme: '\u0935\u093f\u0937\u092f', editor: '\u0938\u0902\u092a\u093e\u0926\u0915 \u0915\u0940 \u0915\u0932\u092e \u0938\u0947', editorShort: '\u0938\u0902\u092a\u093e\u0926\u0915\u0940\u092f',
    inIssue: '\u0907\u0938 \u0905\u0902\u0915 \u092e\u0947\u0902', empty: '\u0905\u092d\u0940 \u0915\u094b\u0908 \u0932\u0947\u0916 \u0928\u0939\u0940\u0902 \u091c\u094b\u0921\u093c\u093e \u0917\u092f\u093e\u0964',
    watch: '\u0935\u0940\u0921\u093f\u092f\u094b \u0926\u0947\u0916\u0947\u0902', doc: '\u0926\u0938\u094d\u0924\u093e\u0935\u0947\u091c\u093c', preview: '\u092a\u0942\u0930\u094d\u0935\u093e\u0935\u0932\u094b\u0915\u0928', hide: '\u091b\u093f\u092a\u093e\u090f\u0902',
    download: '\u0921\u093e\u0909\u0928\u0932\u094b\u0921', kpi: '\u0907\u0938 \u0905\u0902\u0915 \u0915\u0947 \u0932\u0947\u0916',
    foot1: '\u0930\u093e\u0937\u094d\u091f\u094d\u0930\u0940\u092f \u0915\u0948\u092e\u094d\u092a\u093e, \u092a\u0930\u094d\u092f\u093e\u0935\u0930\u0923, \u0935\u0928 \u090f\u0935\u0902 \u091c\u0932\u0935\u093e\u092f\u0941 \u092a\u0930\u093f\u0935\u0930\u094d\u0924\u0928 \u092e\u0902\u0924\u094d\u0930\u093e\u0932\u092f, \u092d\u093e\u0930\u0924 \u0938\u0930\u0915\u093e\u0930 \u0926\u094d\u0935\u093e\u0930\u093e \u092a\u094d\u0930\u0915\u093e\u0936\u093f\u0924\u0964',
    foot2: '\u0938\u093e\u092e\u0917\u094d\u0930\u0940 \u0939\u0930\u093f\u0924 \u091c\u094d\u091e\u093e\u0928 \u0915\u094b\u0937 \u0938\u0947 — \u0930\u093e\u091c\u094d\u092f \u0915\u0948\u092e\u094d\u092a\u093e, \u0921\u0940\u090f\u092b\u0913 \u090f\u0935\u0902 \u0938\u0902\u0938\u094d\u0925\u093e\u0928\u094b\u0902 \u0915\u0947 \u092f\u094b\u0917\u0926\u093e\u0928 \u0938\u0947\u0964',
  },
};

/** Hindi names of the 9 newsletter components. */
export const NEWS_COMPONENTS_HI: Record<string, string> = {
  SNAPSHOTS: '\u0938\u094d\u0928\u0948\u092a\u0936\u0949\u091f / \u090f\u0915 \u0928\u091c\u093c\u0930 \u092e\u0947\u0902 \u0915\u0948\u092e\u094d\u092a\u093e',
  GIS_CORNER: '\u091c\u0940\u0906\u0908\u090f\u0938 \u0915\u0949\u0930\u094d\u0928\u0930',
  SUCCESS_STORY: '\u0938\u092b\u0932\u0924\u093e \u0915\u0940 \u0915\u0939\u093e\u0928\u0940',
  SCHEME_SPOTLIGHT: '\u092f\u094b\u091c\u0928\u093e \u0935\u093f\u0936\u0947\u0937',
  FLORA_FAUNA: '\u0935\u0928\u0938\u094d\u092a\u0924\u093f \u090f\u0935\u0902 \u091c\u0940\u0935-\u091c\u0902\u0924\u0941',
  COMMUNITY_LIVELIHOOD: '\u0938\u092e\u0941\u0926\u093e\u092f \u090f\u0935\u0902 \u0906\u091c\u0940\u0935\u093f\u0915\u093e',
  SCIENCE_INNOVATION: '\u0935\u093f\u091c\u094d\u091e\u093e\u0928 \u090f\u0935\u0902 \u0928\u0935\u093e\u091a\u093e\u0930',
  POLICY_GOVERNANCE: '\u0928\u0940\u0924\u093f \u090f\u0935\u0902 \u0936\u093e\u0938\u0928',
  EVENTS_OPPORTUNITIES: '\u0906\u0917\u093e\u092e\u0940 \u0915\u093e\u0930\u094d\u092f\u0915\u094d\u0930\u092e \u090f\u0935\u0902 \u0905\u0935\u0938\u0930',
};

/** Renders a CAMPA Chronicle issue in any of the 20 templates. Used by editor preview, public reader and print. */
@Component({
  selector: 'app-newsletter-view',
  imports: [IconComponent, DatePipe, NgTemplateOutlet],
  encapsulation: ViewEncapsulation.None,
  template: `
    @if (nl(); as n) {
      <article class="nl" [class]="'nl layout-' + tpl().layout + ' tpl-' + tpl().id" [attr.lang]="lang()" [class.lang-hi]="lang() === 'hi'" [style.--p]="tpl().primary" [style.--a]="tpl().accent">
        <header class="nl-mast">
          <div class="nl-brand">
            <span class="nl-logo"><img src="/assets/logos/campa-logo.png" alt="National CAMPA" /></span>
            <div><div class="nl-name">{{ t().name }}</div><div class="nl-tag">{{ t().tag }}</div></div>
          </div>
          <div class="nl-issue">{{ n.issueLabel || (n.quarter + ' ' + n.finYear) }} @if (n.publishedAt) { · {{ n.publishedAt | date: 'dd MMM yyyy' }} }</div>
        </header>
        <div class="nl-cover" [class.has-img]="!!cover()">

 @if (cover(); as coverId) {
  @if (coverIsVideo()) {
   <video
  #coverVideo
  [src]="url(coverId)"

  autoplay
  [muted]="true"
  loop
  playsinline
  preload="auto"
  disablePictureInPicture
  disableRemotePlayback
  (loadedmetadata)="playCoverVideo(coverVideo)"
  (canplay)="playCoverVideo(coverVideo)"
  style="width: 100%; height: 100%; object-fit: cover;">
</video>
  } @else {
    <img
      [src]="url(coverId)"
      alt="Newsletter Cover"
    />
  }
}

  <div class="nl-cover-text">

    @if (n.theme) {
      <div class="nl-theme">
        {{ t().theme }}: {{ n.theme }}
      </div>
    }

    <h1>{{ n.title }}</h1>

    @if (n.subtitle) {
      <p class="nl-sub">{{ n.subtitle }}</p>
    }

  </div>

</div>

        <div class="nl-body">
          <div class="nl-main">
            @if (n.editorialNote && tpl().layout !== 'sidebar') {
              <section class="nl-editorial"><h2>{{ t().editor }}</h2>@for (p of paras(n.editorialNote); track $index) { <p>{{ p }}</p> }</section>
            }
            @if (tpl().layout === 'dashboard' && kpis().length) {
              <div class="nl-kpis">
                @for (k of kpis(); track $index) { <div class="nl-kpi"><b>{{ k.value }}</b><span>{{ k.label }}</span></div> }
              </div>
            }
            <div class="nl-sections" [class.blocks]="builder()">
              @for (s of sections(); track $index; let i = $index) {
                @let bt = s.blockType || 'STORY';
                <section [attr.data-comp]="s.component"
                  [class]="'nl-sec bt-' + bt + ' st-' + (s.style || 'plain') + ' w-' + wcls(s.width)"
                  [class.first]="i === 0" [class.has-bg]="!!s.bgColor"
                  [style.background]="s.bgColor || null" [style.color]="s.textColor || null" [style.text-align]="s.align || null">
                  @switch (bt) {
                    @case ('DIVIDER') {
                      <div class="nl-divider"><span></span>@if (s.title) { <b>{{ s.title }}</b> }<span></span></div>
                    }
                    @case ('BANNER') {
                      @let bimg = firstImage(s);
                      <div class="nl-banner" [class.has-img]="!!bimg">
                        @if (bimg) { <img [src]="url(bimg.fileId)" [alt]="bimg.caption || s.title || ''" /> }
                        <div class="nl-banner-text">
                          @if (s.componentLabel || s.component) { <div class="nl-comp"><app-icon [name]="icon(s.component)" [size]="13" /> {{ compLabel(s) }}</div> }
                          @if (s.title) { <h2>{{ s.title }}</h2> }
                          <ng-container *ngTemplateOutlet="bodyTpl; context: { $implicit: s }" />
                        </div>
                      </div>
                    }
                    @case ('QUOTE') {
                      <blockquote class="nl-quote">
                        <app-icon name="quote" [size]="34" />
                        <ng-container *ngTemplateOutlet="bodyTpl; context: { $implicit: s }" />
                        @if (s.title || s.credit) { <footer>— {{ s.title }}@if (s.credit) {, <i>{{ s.credit }}</i>}</footer> }
                      </blockquote>
                    }
                    @case ('STATS') {
                      @if (s.title) { <h2>{{ s.title }}</h2> }
                      <div class="nl-stats" [style.--mc]="s.mediaCols || null">
                        @for (k of stats(s); track $index) { <div class="nl-stat"><b>{{ k.value }}</b><span>{{ k.label }}</span></div> }
                      </div>
                    }
                    @case ('TEXT') {
                      @if (s.title) { <h2>{{ s.title }}</h2> }
                      <ng-container *ngTemplateOutlet="bodyTpl; context: { $implicit: s }" />
                    }
                    @default {
                      @if (bt === 'STORY' && (s.componentLabel || s.component)) {
                        <div class="nl-comp"><app-icon [name]="icon(s.component)" [size]="13" /> {{ compLabel(s) }}</div>
                      }
                      @if (s.title) { <h2>{{ s.title }}</h2> }
                      @if (bt === 'VIDEO' && embed(s.videoUrl); as e) {
                        <div class="nl-embed"><iframe [src]="e" title="Video" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe></div>
                        <p class="nl-print-only"><a class="nl-chip" [href]="s.videoUrl"><app-icon name="play" /> {{ t().watch }}: {{ s.videoUrl }}</a></p>
                      } @else if (bt === 'VIDEO' && s.videoUrl) {
                        <p><a class="nl-chip" [href]="s.videoUrl" target="_blank" rel="noopener"><app-icon name="play" /> {{ t().watch }}</a></p>
                      }
                      @if (visual(s).length) {
                        <div class="nl-media" [class.multi]="visual(s).length > 1" [class.fixed]="!!s.mediaCols" [style.--mc]="s.mediaCols || null">
                          @for (m of visual(s).slice(0, mediaLimit(bt)); track m.fileId) {
                            <figure>
                              @if (kind(m) === 'video') { <video [src]="url(m.fileId)" controls preload="metadata" playsinline></video> }
                              @else { <img [src]="url(m.fileId)" [alt]="m.caption || s.title || ''" loading="lazy" /> }
                              @if (m.caption || m.credit) { <figcaption>{{ m.caption }} @if (m.credit) {<i>© {{ m.credit }}</i>}</figcaption> }
                            </figure>
                          }
                        </div>
                      }
                      @if (bt !== 'GALLERY') { <ng-container *ngTemplateOutlet="bodyTpl; context: { $implicit: s }" /> }
                    @if (docs(s).length) {
  <div class="nl-docs" [class.grid]="bt === 'DOCUMENTS'">

    @for (m of docs(s); track m.fileId) {

      <div class="nl-doc" [attr.data-kind]="kind(m)">

        <span class="di">
          <app-icon [name]="docIcon(m)" [size]="22" />
        </span>

        <span class="dn">
          <b>{{ m.caption || m.fileName || t().doc }}</b>
          <small>
            {{ ext(m) }}
            @if (m.sizeBytes) {
              · {{ size(m.sizeBytes) }}
            }
          </small>
        </span>

        @if (kind(m) === 'pdf') {
          <button
            type="button"
            class="nl-chip no-print"
            (click)="togglePreview(m.fileId)">

            <app-icon
              [name]="previews().has(m.fileId) ? 'eye-off' : 'eye'" />

            {{ previews().has(m.fileId) ? t().hide : t().preview }}

          </button>
        }

        <a
          class="nl-chip"
          [href]="url(m.fileId)"
          target="_blank"
          rel="noopener"
          [attr.download]="m.fileName || null">

          <app-icon name="download" />
          {{ t().download }}

        </a>

      </div>

      <!-- PDF Preview using Blob URL -->
      @if (previews().has(m.fileId)) {

        @if (pdfPreviews().get(m.fileId); as pdfUrl) {

          <iframe
            class="nl-pdf"
            [src]="pdfUrl"
            title="PDF preview"
            width="100%"
            height="600"
            style="border: none; display: block;">
          </iframe>

        }

      }

      @if (pdfErrors().has(m.fileId)) {
        <p style="color: red; padding: 10px;">
          PDF preview load nahi ho pa raha.
        </p>
      }

    }

  </div>
}
                      @if (s.dataTable?.columns?.length) {
                        <div class="nl-table"><table>
                          <thead><tr>@for (c of s.dataTable!.columns; track $index) { <th>{{ c }}</th> }</tr></thead>
                          <tbody>@for (r of s.dataTable!.rows; track $index) { <tr>@for (v of r; track $index) { <td>{{ v }}</td> }</tr> }</tbody>
                        </table></div>
                      }
                      @if (s.stateName || s.credit) {
                        <div class="nl-credit">@if (s.stateName) {<app-icon name="pin" /> {{ s.stateName }}@if (s.divisionName) {, {{ s.divisionName }}}} @if (s.credit) { · {{ s.credit }} }</div>
                      }
                    }
                  }
                </section>
              } @empty {
                <p class="nl-empty">{{ t().empty }}</p>
              }
            </div>
            <ng-template #bodyTpl let-s>
              @if (isHtml(s.body)) {
                <div class="nl-text" [innerHTML]="s.body"></div>
              } @else if (s.body) {
                <div class="nl-text">@for (p of paras(s.body); track $index) { <p>{{ p }}</p> }</div>
              }
            </ng-template>
          </div>
          @if (tpl().layout === 'sidebar') {
            <aside class="nl-side">
              @if (n.editorialNote) { <section><h3>{{ t().editorShort }}</h3>@for (p of paras(n.editorialNote); track $index) { <p>{{ p }}</p> }</section> }
              <section><h3>{{ t().inIssue }}</h3><ol>@for (s of sections(); track $index) { <li>{{ s.title }}</li> }</ol></section>
            </aside>
          }
        </div>
        <footer class="nl-foot">
          <div>{{ t().foot1 }}</div>
          <div>{{ t().foot2 }}</div>
        </footer>
      </article>
    }
  `,
  styleUrl: './newsletter-view.scss',
})
export class NewsletterViewComponent {
  private http = inject(HttpClient);
  coverIsVideo = signal(false);

private pdfBlobUrls = new Map<number, string>();

pdfPreviews = signal(new Map<number, SafeResourceUrl>());
pdfErrors = signal(new Set<number>());
  private auth = inject(AuthService);
  private san = inject(DomSanitizer);
  private embedCache = new Map<string, SafeResourceUrl | null>();
  private safeCache = new Map<string, SafeResourceUrl>();
  previews = signal(new Set<number>());
  nl = input<Newsletter | null>(null);
  templateId = input<number | null>(null);
  publicUrls = input(false);
  /** Set by the headless print view: media is loaded through the short-lived print token. */
  printToken = input<string | null>(null);

  lang = computed<'en' | 'hi'>(() => (this.nl()?.language === 'hi' ? 'hi' : 'en'));
  t = computed(() => LABELS[this.lang()]);
constructor() {
  effect(() => {
    const id = this.cover();

    if (id) {
      this.checkCoverType(id);
    }
  });
}


  compLabel(s: NewsletterSection) {
    if (this.lang() === 'hi' && s.component && NEWS_COMPONENTS_HI[s.component]) return NEWS_COMPONENTS_HI[s.component];
    return s.componentLabel || this.label(s.component);
  }

  tpl = computed(() => {
    const id = this.templateId() ?? this.nl()?.templateId ?? 1;
    return NEWSLETTER_TEMPLATES.find((t) => t.id === id) || NEWSLETTER_TEMPLATES[0];
  });

  sections = computed<NewsletterSection[]>(() => {
    const l = [...(this.nl()?.sections || [])].sort((a, b) => (a.orderNo ?? 0) - (b.orderNo ?? 0));
    if (this.tpl().layout === 'dashboard') {
      return [...l.filter((s) => s.component === 'SNAPSHOTS'), ...l.filter((s) => s.component !== 'SNAPSHOTS')];
    }
    return l;
  });

  cover = computed(() => {
    const n = this.nl();
    if (!n) return null;
    if (n.coverAttachmentId) return n.coverAttachmentId;
    for (const s of this.sections()) if (s.media?.length) return s.media[0].fileId;
    return null;
  });

  kpis = computed(() => {
    const out: { label: string; value: string }[] = [];
    for (const s of this.sections()) {
      const t = s.dataTable;
      if (!t?.rows?.length) continue;
      for (const r of t.rows.slice(0, 6)) {
        const v = r[r.length - 1];
        if (r.length >= 2 && v !== '' && v != null) out.push({ label: String(r[0]), value: String(v) });
      }
      if (out.length >= 6) break;
    }
    if (!out.length) out.push({ label: this.t().kpi, value: String(this.sections().length) });
    return out.slice(0, 6);
  });

  /** Builder mode: any block with a non-default type/width switches the issue to the 12-column block grid. */
  builder = computed(() => this.sections().some((s) => (s.blockType && s.blockType !== 'STORY') || (s.width && s.width !== 'full')));

  wcls(w?: string | null) {
    return ({ '3/4': '34', '2/3': '23', '1/2': '12', '1/3': '13', '1/4': '14' } as Record<string, string>)[w || ''] || 'full';
  }

  kind(m: MediaRef): 'image' | 'video' | 'pdf' | 'doc' {
    const ct = (m.contentType || '').toLowerCase();
    const n = (m.fileName || '').toLowerCase();
    if (ct.startsWith('image/') || /\.(png|jpe?g|gif|webp|svg|bmp|heic)$/.test(n)) return 'image';
    if (ct.startsWith('video/') || /\.(mp4|m4v|webm|mov|ogv)$/.test(n)) return 'video';
    if (ct === 'application/pdf' || n.endsWith('.pdf')) return 'pdf';
    return 'doc';
  }

  /** Images + videos shown in the media grid (all non-image files are listed as documents instead). */
  visual(s: NewsletterSection) {
    return (s.media || []).filter((m) => { const k = this.kind(m); return k === 'image' || k === 'video'; });
  }

  docs(s: NewsletterSection) {
    return (s.media || []).filter((m) => { const k = this.kind(m); return k === 'pdf' || k === 'doc'; });
  }

  firstImage(s: NewsletterSection) {
    return (s.media || []).find((m) => this.kind(m) === 'image') || null;
  }

  mediaLimit(bt: string) {
    if (this.tpl().layout === 'compact' && bt === 'STORY') return 1;
    return bt === 'GALLERY' ? 60 : 12;
  }

  ext(m: MediaRef) {
    const e = (m.fileName || '').split('.').pop();
    return e && e !== m.fileName ? e.toUpperCase() : (m.contentType || 'FILE');
  }

  docIcon(m: MediaRef) {
    const e = (m.fileName || '').toLowerCase().split('.').pop() || '';
    if (this.kind(m) === 'pdf') return 'pdf';
    if (['xls', 'xlsx', 'csv', 'ods'].includes(e)) return 'excel';
    if (['ppt', 'pptx', 'odp'].includes(e)) return 'slides';
    if (['zip', 'rar', '7z'].includes(e)) return 'archive';
    if (['mp3', 'wav', 'ogg', 'm4a'].includes(e)) return 'mic';
    return 'file-text';
  }

  size(b: number) {
    return b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
  }

togglePreview(id: number) {
  const previews = new Set(this.previews());

  if (previews.has(id)) {
    previews.delete(id);
    this.previews.set(previews);
    return;
  }

  const cached = this.pdfPreviews().get(id);

  if (cached) {
    previews.add(id);
    this.previews.set(previews);
    return;
  }

  const fileUrl = this.url(id);

  this.http.get(fileUrl, {
    responseType: 'blob'
  }).subscribe({
    next: (blob) => {
      if (blob.type && blob.type !== 'application/pdf') {
        console.error('Expected PDF, received:', blob.type);
        return;
      }

      const pdfBlob = new Blob([blob], {
        type: 'application/pdf'
      });

      const blobUrl = URL.createObjectURL(pdfBlob);

      this.pdfBlobUrls.set(id, blobUrl);

      const safeUrl =
        this.san.bypassSecurityTrustResourceUrl(blobUrl);

      this.pdfPreviews.update(map => {
        const updated = new Map(map);
        updated.set(id, safeUrl);
        return updated;
      });

      this.pdfErrors.update(set => {
        const updated = new Set(set);
        updated.delete(id);
        return updated;
      });

      this.previews.update(set => {
        const updated = new Set(set);
        updated.add(id);
        return updated;
      });
    },

    error: (err) => {
      console.error('PDF preview failed:', err);

      this.pdfErrors.update(set => {
        const updated = new Set(set);
        updated.add(id);
        return updated;
      });
    }
  });
}

  /** Same-origin file URL for the PDF preview iframe. */
  safe(u: string) {
    let v = this.safeCache.get(u);
    if (!v) { v = this.san.bypassSecurityTrustResourceUrl(u); this.safeCache.set(u, v); }
    return v;
  }

  /** YouTube / Vimeo embed built from an extracted id only — never the raw user URL. */
  embed(u?: string | null): SafeResourceUrl | null {
    if (!u) return null;
    if (this.embedCache.has(u)) return this.embedCache.get(u)!;
    let src: string | null = null;
    const yt = u.match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    const vm = u.match(/^https:\/\/(?:www\.|player\.)?vimeo\.com\/(?:video\/)?(\d{5,12})/);
    if (yt) src = 'https://www.youtube-nocookie.com/embed/' + yt[1];
    else if (vm) src = 'https://player.vimeo.com/video/' + vm[1];
    const r = src ? this.san.bypassSecurityTrustResourceUrl(src) : null;
    this.embedCache.set(u, r);
    return r;
  }

  /** KPI tiles: from the data table (first col = label, last col = value) or "Label: value" lines in the body. */
  stats(s: NewsletterSection) {
    const out: { label: string; value: string }[] = [];
    const t = s.dataTable;
    if (t?.rows?.length) {
      for (const r of t.rows) if (r.length >= 2) out.push({ label: String(r[0] ?? ''), value: String(r[r.length - 1] ?? '') });
    } else {
      for (const line of this.paras(s.body)) {
        const m = line.match(/^(.+?)\s*[:|\-–]\s*(.+)$/);
        if (m) out.push({ label: m[1], value: m[2] });
      }
    }
    return out;
  }

  url(id: number) {
    const pt = this.printToken();
    if (pt) return `${environment.apiUrl}/public/print/files/${id}?t=${encodeURIComponent(pt)}`;
    return this.publicUrls()
  ? `${environment.apiUrl}/public/files/${id}`
  : this.auth.fileUrl(id);
  }

  icon(c?: string) {
    return (c && ICONS[c]) || 'leaf';
  }

  label(c?: string) {
    return NEWS_COMPONENTS.find((x) => x.value === c)?.label || '';
  }

  isHtml(t?: string) {
    return /<\/?(p|h[1-6]|ul|ol|li|br|b|strong|em|i)\b/i.test(t || '');
  }

  paras(t?: string) {
    return (t || '').replace(/<[^>]+>/g, '').split(/\n{1,}/).map((x) => x.trim()).filter(Boolean);
  }
checkCoverType(id: number) {
  this.coverIsVideo.set(false);

  this.http.get(this.url(id), {
    observe: 'response',
    responseType: 'blob'
  }).subscribe({
    next: (response) => {
      const blob = response.body;

      const contentType =
        blob?.type ||
        response.headers.get('Content-Type') ||
        '';

      console.log('Cover ID:', id);
      console.log('Content-Type:', contentType);

      this.coverIsVideo.set(
        contentType.toLowerCase().startsWith('video/')
      );
    },

    error: (err) => {
      console.error('Cover type detection failed:', err);
    }
  });
}
playCoverVideo(video: HTMLVideoElement): void {
  video.muted = true;
  video.defaultMuted = true;
  video.volume = 0;

  if (!video.paused) return;

  video.play().catch(error => {
    console.error('Video autoplay failed:', error);
  });
}
}
