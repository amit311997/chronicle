import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { ToastService } from '../core/toast.service';
import { DialogService } from '../core/dialog.service';
import { errorMessage } from '../core/auth.interceptor';
import { BlockType, BlockWidth, ContentItem, FIN_YEARS, NEWS_COMPONENTS, Newsletter, NewsletterSection, QUARTERS } from '../core/models';
import { DataTableComponent, Col } from '../shared/data-table.component';
import { NEWSLETTER_TEMPLATES, NewsletterViewComponent } from '../shared/newsletter-view.component';
import { MediaPickerComponent } from '../shared/media-picker.component';
import { IconComponent } from '../shared/icon.component';
import { HindiTypeDirective } from '../shared/hindi-type.directive';
import { RichTextComponent, cleanHtml } from '../shared/rich-text.component';
import { AuditTrailComponent } from '../shared/audit-trail.component';

import { WORD_LIMITS, WordCountComponent, MaxWordsDirective, countWords } from '../shared/word-limit';

@Component({
  selector: 'app-newsletters',
  imports: [IconComponent, FormsModule, DataTableComponent],
  template: `
    <div class="page-head">
      <div><h2>Newsletter Studio — CAMPA Chronicle</h2><p class="muted">Editorial team composes from the Harit GyaanKosh repository <app-icon name="arrow-right" /> CEO, National CAMPA approves <app-icon name="arrow-right" /> published to everyone, with optional site headline & social sharing.</p></div>
      <div class="actions">
        <select [(ngModel)]="quarter">@for (q of quarters; track q.value) { <option [value]="q.value">{{ q.label }}</option> }</select>
        <select [(ngModel)]="finYear">@for (y of years; track y) { <option [value]="y">{{ y }}</option> }</select>
        <button class="btn primary" (click)="compose()"><app-icon name="layers" /> Compose from Divisions</button>
        <button class="btn" (click)="auto()" [disabled]="busy()"><app-icon name="sparkles" /> AI Auto-Compose</button>
        <button class="btn" (click)="blank()"><app-icon name="plus" /> Blank Issue</button>
      </div>
    </div>
    <div class="card">
      <app-data-table title="Newsletter issues" [columns]="cols" [rows]="list()" [clickable]="true" (rowClick)="open($event.id)"
        [pivot]="{ rows: ['finYear'], cols: ['status'], values: [{ key: 'title', fn: 'count' }, { key: 'views', fn: 'sum' }] }" />
    </div>
  `,
})
export class NewslettersComponent implements OnInit {
  auth = inject(AuthService);
  private api = inject(ApiService);
  private toast = inject(ToastService);
  private router = inject(Router);
  list = signal<Newsletter[]>([]);
  busy = signal(false);
  quarters = QUARTERS;
  years = FIN_YEARS;
  quarter = 'Q1';
  finYear = '2025-2026';

  cols: Col[] = [
    { key: 'title', label: 'Title' },
    { key: 'issueLabel', label: 'Issue', hideMobile: true },
    { key: 'language', label: 'Lang', value: (n) => (n.language === 'hi' ? 'हिंदी' : 'English') },
    { key: 'quarter', label: 'Qtr' },
    { key: 'finYear', label: 'FY', hideMobile: true },
    { key: 'template', label: 'Template', hideMobile: true, value: (n) => NEWSLETTER_TEMPLATES.find((t) => t.id === n.templateId)?.name },
    { key: 'status', label: 'Status', type: 'badge' },
    { key: 'headline', label: 'Headline', value: (n) => (n.headline ? 'Yes' : '') },
    { key: 'views', label: 'Views', type: 'number', hideMobile: true },
    { key: 'publishedAt', label: 'Published', type: 'date', hideMobile: true },
  ];

  async ngOnInit() {
    this.list.set(await this.api.get<Newsletter[]>('/api/newsletters'));
  }

  open(id: number) {
    this.router.navigate(['/newsletters', id]);
  }

  compose() {
    this.router.navigate(['/newsletters/compose'], { queryParams: { quarter: this.quarter, finYear: this.finYear } });
  }

  async auto() {
    this.busy.set(true);
    try {
      const n = await this.api.post<Newsletter>('/api/newsletters/auto-compose', { quarter: this.quarter, finYear: this.finYear, templateId: 6 });
      this.toast.ok(`Draft composed with ${n.sections.length} stories`);
      this.open(n.id);
    } catch (e) {
      this.toast.err(errorMessage(e));
    } finally {
      this.busy.set(false);
    }
  }

  async blank() {
    try {
      const q = QUARTERS.find((x) => x.value === this.quarter)!;
      const n = await this.api.post<Newsletter>('/api/newsletters', { title: `CAMPA Chronicle — ${q.label} ${this.finYear}`, quarter: this.quarter, finYear: this.finYear, theme: q.theme, templateId: 1, sections: [] });
      this.open(n.id);
    } catch (e) {
      this.toast.err(errorMessage(e));
    }
  }
}

@Component({
  selector: 'app-newsletter-editor',
  imports: [IconComponent, FormsModule, DatePipe, NewsletterViewComponent, MediaPickerComponent, RichTextComponent, HindiTypeDirective, AuditTrailComponent, WordCountComponent, MaxWordsDirective],
  template: `
    @if (n(); as n) {
      <div class="page-head">
        <div><h2>{{ n.title }} <span class="badge" [class]="'badge s-' + n.status">{{ n.status }}</span> <span class="badge">{{ n.language === 'hi' ? 'हिंदी' : 'EN' }}</span> @if (n.headline) {<span class="badge s-APPROVED"><app-icon name="star" /> Headline</span>}</h2>
          <p class="muted small">Created by {{ n.createdByName }} · updated {{ n.updatedAt | date: 'dd MMM yyyy HH:mm' }}@if (n.publishedAt) { · published {{ n.publishedAt | date: 'dd MMM yyyy' }} by {{ n.approvedByName }} · {{ n.views }} views }</p></div>
        <div class="actions">
          @if ((n.language || 'en') === 'en' && !hasEdition('hi')) {
            <button class="btn primary" (click)="hindiEdition()" [disabled]="busy()" title="Translate the whole issue (text, captions, tables) to Hindi with Bhashini - layout and media stay identical"><app-icon name="globe" /> हिंदी संस्करण बनाएं</button>
          }
          @for (e of n.editions || []; track e.id) {
            <a class="btn" [href]="'/newsletters/' + e.id" (click)="$event.preventDefault(); openEdition(e.id)"><app-icon name="globe" /> {{ e.language === 'hi' ? 'हिंदी संस्करण' : 'English edition' }}</a>
          }
          <button class="btn" (click)="pdf()"><app-icon name="pdf" /> PDF</button>
          <button class="btn" (click)="print()"><app-icon name="print" /> Print</button>
          @if (n.status === 'PUBLISHED') { <a class="btn" [href]="'/news/' + n.slug" target="_blank"><app-icon name="globe" /> Public page</a> }
        </div>
      </div>
      @if (n.reviewComment && n.status === 'RETURNED') { <div class="alert err"><b>CEO comments:</b> {{ n.reviewComment }}</div> }

      <div class="mtabs no-print">
        <button [class.on]="mtab() === 'edit'" (click)="mtab.set('edit')">Edit</button>
        <button [class.on]="mtab() === 'preview'" (click)="mtab.set('preview')">Preview</button>
      </div>

      <div class="studio">
        <div class="left no-print" [class.hide-m]="mtab() !== 'edit'">
          <div class="card">
            <h3>Issue Details</h3>
            <div class="gf">
              <label class="w">Title<input [(ngModel)]="d.title" [maxWords]="L.TITLE" [disabled]="!editable()" [appHindi]="d.language === 'hi'" /><app-wc [text]="d.title" [max]="L.TITLE" /></label>
              <label class="w">Subtitle<input [(ngModel)]="d.subtitle" [maxWords]="L.TITLE" [disabled]="!editable()" [appHindi]="d.language === 'hi'" /><app-wc [text]="d.subtitle" [max]="L.TITLE" /></label>
              <label>Issue label<input [(ngModel)]="d.issueLabel" [disabled]="!editable()" placeholder="Vol 1 · Issue 2" /></label>
              <label>Quarter<select [(ngModel)]="d.quarter" (ngModelChange)="setTheme()" [disabled]="!editable()">@for (q of quarters; track q.value) { <option [value]="q.value">{{ q.label }}</option> }</select></label>
              <label>FY<select [(ngModel)]="d.finYear" [disabled]="!editable()">@for (y of years; track y) { <option [value]="y">{{ y }}</option> }</select></label>
              <label>Theme<input [(ngModel)]="d.theme" [disabled]="!editable()" /></label>
              <label>Language<select [(ngModel)]="d.language" [disabled]="!editable()"><option value="en">English</option><option value="hi">हिंदी (Hindi)</option></select></label>
              <label class="w">Editorial note<textarea rows="4" [(ngModel)]="d.editorialNote" [disabled]="!editable()" [appHindi]="d.language === 'hi'"></textarea></label>
              <label class="w">Cover image</label>
              <div class="w"><app-media-picker [value]="d.coverAttachmentId ? [{ fileId: d.coverAttachmentId, contentType: 'image/jpeg' }] : []" (valueChange)="d.coverAttachmentId = $event[0]?.fileId ?? null" [multiple]="false" [readonly]="!editable()" [publicFile]="true" [geotag]="false" /></div>
              <label class="w">Social media text <button class="btn sm" (click)="aiSocial()" [disabled]="!editable()"><app-icon name="sparkles" /> AI</button><textarea rows="2" [(ngModel)]="d.socialText" [disabled]="!editable()"></textarea></label>
              <label class="w">Headline banner text<input [(ngModel)]="d.headlineText" [disabled]="!editable()" placeholder="Shown at the top of every page when marked as headline" /></label>
            </div>
          </div>

          <div class="card">
            <h3>Template <small class="muted">({{ tplName() }})</small></h3>
            <div class="tpls">
              @for (t of templates; track t.id) {
                <button class="tpl" [class.on]="d.templateId === t.id" (click)="d.templateId = t.id" [disabled]="!editable()" [title]="t.description">
                  <span class="sw" [style.background]="'linear-gradient(135deg,' + t.primary + ' 55%,' + t.accent + ' 55%)'"><i>{{ t.layout }}</i></span>
                  <small>{{ t.id }}. {{ t.name }}</small>
                </button>
              }
            </div>
          </div>

          <div class="card builder">
            <h3>Page Builder <small class="muted">{{ d.sections.length }} Blocks</small></h3>
            @if (editable()) {
              <div class="pal-h">Add a row layout</div>
              <div class="rows">
                @for (r of rowPresets; track r.label) {
                  <button type="button" class="rowp" (click)="addRow(r.widths)" [title]="r.label">
                    <span class="rp">@for (w of r.widths; track $index) { <i [style.flex]="flexOf(w)"></i> }</span><small>{{ r.label }}</small>
                  </button>
                }
              </div>
              <label class="rowtype">New row blocks are <select [(ngModel)]="rowType">@for (b of blockTypes; track b.value) { <option [value]="b.value">{{ b.label }}</option> }</select></label>
              <div class="pal-h">Add a single block</div>
              <div class="pal">
                @for (b of blockTypes; track b.value) {
                  <button type="button" (click)="addBlock(b.value)" [title]="b.hint"><app-icon [name]="b.icon" [size]="18" /><small>{{ b.label }}</small></button>
                }
              </div>
            }

            <div class="blist">
              @for (s of d.sections; track s; let i = $index) {
                <details class="sec" [open]="openSec === i" (toggle)="openSec = $any($event.target).open ? i : openSec"
                  [class.dragging]="dragIdx === i" [class.over]="overIdx === i && dragIdx !== i"
                  (dragover)="onDragOver($event, i)" (drop)="onDrop($event, i)" (dragleave)="overIdx === i && (overIdx = -1)">
                  <summary>
                    @if (editable()) { <span class="grip" draggable="true" (dragstart)="onDragStart($event, i)" (dragend)="dragIdx = -1; overIdx = -1" title="Drag to reorder"><app-icon name="grip" [size]="16" /></span> }
                    <span class="n">{{ i + 1 }}</span>
                    <app-icon [name]="btIcon(s.blockType)" [size]="15" />
                    <span class="st">{{ s.title || '(' + btLabel(s.blockType) + ')' }}</span>
                    <span class="wb">{{ s.width || 'full' }}</span>
                  </summary>

                  <div class="opts">
                    <div class="seg" role="group" aria-label="Block type">
                      @for (b of blockTypes; track b.value) {
                        <button type="button" [class.on]="(s.blockType || 'STORY') === b.value" (click)="s.blockType = b.value" [disabled]="!editable()" [title]="b.label"><app-icon [name]="b.icon" [size]="15" /></button>
                      }
                    </div>
                    <div class="og">
                      <span class="ol">Width</span>
                      <div class="seg">
                        @for (w of widths; track w) { <button type="button" [class.on]="(s.width || 'full') === w" (click)="s.width = w" [disabled]="!editable()">{{ w === 'full' ? 'Full' : w }}</button> }
                      </div>
                    </div>
                    <div class="og">
                      <span class="ol">Style</span>
                      <div class="seg">
                        @for (st of styles; track st) { <button type="button" [class.on]="(s.style || 'plain') === st" (click)="s.style = st" [disabled]="!editable()">{{ st }}</button> }
                      </div>
                    </div>
                    <div class="og">
                      <span class="ol">Align</span>
                      <div class="seg">
                        @for (a of aligns; track a) { <button type="button" [class.on]="(s.align || 'left') === a" (click)="s.align = a" [disabled]="!editable()" [title]="a"><app-icon [name]="'align-' + a" [size]="15" /></button> }
                      </div>
                      @if (['STORY', 'GALLERY', 'STATS'].includes(s.blockType || 'STORY')) {
                        <span class="ol">Columns</span>
                        <div class="seg">
                          <button type="button" [class.on]="!s.mediaCols" (click)="s.mediaCols = null" [disabled]="!editable()">Auto</button>
                          @for (c of [1, 2, 3, 4]; track c) { <button type="button" [class.on]="s.mediaCols === c" (click)="s.mediaCols = c" [disabled]="!editable()">{{ c }}</button> }
                        </div>
                      }
                    </div>
                    <div class="og">
                      <span class="ol">Colours</span>
                      <label class="clr">BG <input type="color" [value]="s.bgColor || '#ffffff'" (input)="s.bgColor = $any($event.target).value" [disabled]="!editable()" /></label>
                      <label class="clr">Text <input type="color" [value]="s.textColor || '#1f2421'" (input)="s.textColor = $any($event.target).value" [disabled]="!editable()" /></label>
                      @if (s.bgColor || s.textColor) { <button type="button" class="btn sm" (click)="s.bgColor = null; s.textColor = null" [disabled]="!editable()"><app-icon name="x" /> Reset</button> }
                      @for (c of swatches; track c[0]) { <button type="button" class="sw2" [style.background]="c[0]" [style.color]="c[1]" (click)="s.bgColor = c[0]; s.textColor = c[1]" [disabled]="!editable()" title="Preset">Aa</button> }
                    </div>
                  </div>

                  <div class="gf">
                    @if ((s.blockType || 'STORY') === 'STORY' || s.blockType === 'BANNER') {
                      <label>Component<select [(ngModel)]="s.component" [disabled]="!editable()">@for (c of comps; track c.value) { <option [value]="c.value">{{ c.label }}</option> }</select></label>
                      <label>Credit<input [(ngModel)]="s.credit" [disabled]="!editable()" /></label>
                    }
                    @if (s.blockType === 'QUOTE') {
                      <label>Quoted person<input [(ngModel)]="s.title" [disabled]="!editable()" placeholder="Name" /></label>
                      <label>Designation / place<input [(ngModel)]="s.credit" [disabled]="!editable()" /></label>
                    } @else {
                      <label class="w">{{ s.blockType === 'DIVIDER' ? 'Divider label (optional)' : 'Heading' }}<input [(ngModel)]="s.title" [disabled]="!editable()" /></label>
                    }
                    @if (s.blockType === 'VIDEO') {
                      <label class="w">YouTube / Vimeo link (or upload a video file below)<input type="url" [(ngModel)]="s.videoUrl" [disabled]="!editable()" placeholder="https://www.youtube.com/watch?v=…" /></label>
                    }
                    @if (s.blockType !== 'DIVIDER' && s.blockType !== 'GALLERY') {
                      <div class="w">
                        <span class="ol">{{ s.blockType === 'STATS' ? 'Figures — one per line, e.g. "Saplings planted: 12.4 lakh"' : s.blockType === 'QUOTE' ? 'Quote text' : 'Text' }}</span>
                        <app-rich-text [(value)]="s.body" [readonly]="!editable()" />
                      </div>
                    }
                    @if (s.blockType !== 'DIVIDER' && s.blockType !== 'QUOTE' && s.blockType !== 'STATS' && s.blockType !== 'TEXT') {
                      <div class="w">
                        <span class="ol">{{ mediaLabel(s.blockType) }}</span>
                        <app-media-picker [(value)]="s.media" [captions]="true" [readonly]="!editable()" [publicFile]="true" [geotag]="false" [accept]="acceptFor(s.blockType)" [label]="s.blockType === 'DOCUMENTS' ? 'Upload documents' : 'Upload image / video / file'" />
                        @if (editable() && s.contentItemId) {
                          <button type="button" class="btn sm" (click)="pullMedia(s)"><app-icon name="refresh" [size]="14" /> Pull latest photos / files from Harit GyaanKosh #{{ s.contentItemId }}</button>
                        }
                      </div>
                    }
                  </div>
                  @if (editable()) {
                    <div class="row">
                      <button class="btn sm" (click)="mv(i, -1)" [disabled]="i === 0" title="Move up"><app-icon name="arrow-up" /></button>
                      <button class="btn sm" (click)="mv(i, 1)" [disabled]="i === d.sections.length - 1" title="Move down"><app-icon name="arrow-down" /></button>
                      <button class="btn sm" (click)="dup(i)"><app-icon name="duplicate" /> Duplicate</button>
                      <span class="spacer"></span>
                      <button class="btn sm danger" (click)="d.sections.splice(i, 1)"><app-icon name="trash" /> Remove</button>
                    </div>
                  }
                </details>
              } @empty {
                <p class="muted small">No blocks yet — add a row layout or a block above, or pull approved stories from Harit GyaanKosh.</p>
              }
            </div>
            @if (editable()) {
              <div class="row"><button class="btn sm primary" (click)="openPool()"><app-icon name="plus" /> From Harit GyaanKosh</button></div>
            }
          </div>

          @if (pool().length) {
            <div class="card pool">
              <h3>Approved Repository Items <button class="btn sm" (click)="pool.set([])"><app-icon name="x" /></button></h3>
              <input placeholder="Search…" [(ngModel)]="poolQ" />
              @for (c of filteredPool(); track c.id) {
                <div class="pi"><div><b>{{ c.title }}</b><small>{{ c.componentLabel }} · {{ c.stateName }}@if (c.divisionName) { · {{ c.divisionName }} } · {{ c.quarter }} {{ c.finYear }} · used {{ c.usedInNewsletters }}×</small>
                    @if (c.media?.length) {
                      <div class="pm">
                        @for (m of c.media.slice(0, 6); track m.fileId) {
                          @if (kindOf(m) === 'image') { <img [src]="auth.fileUrl(m.fileId)" [alt]="m.caption || m.fileName || ''" loading="lazy" /> }
                          @else { <span class="pd" [title]="m.fileName"><app-icon [name]="kindOf(m) === 'video' ? 'video' : kindOf(m) === 'pdf' ? 'pdf' : 'file-text'" [size]="16" /></span> }
                        }
                        <small>{{ mediaSummary(c.media) }}</small>
                      </div>
                    } @else { <small class="nomedia">No photos / files attached</small> }
                  </div>
                  <button class="btn sm primary" (click)="addContent(c)" [disabled]="inIssue(c.id)">{{ inIssue(c.id) ? 'Added' : 'Add' }}</button></div>
              }
            </div>
          }
        </div>

        <div class="right" [class.hide-m]="mtab() !== 'preview'">
          <app-newsletter-view [nl]="preview()" [templateId]="d.templateId" />
        </div>
      </div>

      <div class="savebar no-print">
        @if (editable()) {
          <button class="btn" (click)="save()" [disabled]="busy()"><app-icon name="save" /> Save</button>
          @if (n.status === 'DRAFT' || n.status === 'RETURNED') { <button class="btn primary" (click)="act('submit')" [disabled]="busy()"><app-icon name="send" /> Submit to CEO</button> }
        }
        @if (isApprover() && (n.status === 'PENDING_APPROVAL' || n.status === 'DRAFT' || n.status === 'RETURNED')) {
          <label class="ck"><input type="checkbox" [(ngModel)]="pubShare" /> Auto-share social</label>
          <label class="ck"><input type="checkbox" [(ngModel)]="pubHeadline" /> Make headline</label>
          <button class="btn primary" (click)="publish()" [disabled]="busy()"><app-icon name="rocket" /> Publish</button>
          @if (n.status === 'PENDING_APPROVAL') { <button class="btn" (click)="ret()"><app-icon name="undo" /> Return</button> }
        }
        @if (n.status === 'PUBLISHED') {
          <button class="btn" (click)="headline(!n.headline)"><app-icon name="star" /> {{ n.headline ? 'Remove headline' : 'Set as headline' }}</button>
          <button class="btn" (click)="share()"><app-icon name="link" /> Share</button>
          @if (isApprover()) { <button class="btn danger" (click)="act('archive')">Archive</button> }
        }
        <span class="spacer"></span>
        @if (n.status !== 'PUBLISHED') { <button class="btn danger" (click)="remove()">Delete</button> }
      </div>

      @if (links()) {
        <div class="card share no-print">
          <h3>Share This Issue</h3>
          <div class="row">
            <a class="btn" [href]="links().x" target="_blank">𝕏 X / Twitter</a><a class="btn" [href]="links().facebook" target="_blank">Facebook</a>
            <a class="btn" [href]="links().linkedin" target="_blank">LinkedIn</a><a class="btn" [href]="links().whatsapp" target="_blank">WhatsApp</a>
            <a class="btn" [href]="links().email">E-mail</a><button class="btn" (click)="copy(links().url)">Copy Link</button>
          </div>
          @if (n.socialStatus) { <p class="small muted">Auto-share: {{ socialSummary(n.socialStatus) }}</p> }
          @if (!links().autoShareConfigured) { <p class="small muted">Automatic posting is not configured (set SOCIAL_* environment variables). Use the buttons above to share manually.</p> }
        </div>
      }
      <app-audit-trail class="no-print" type="NEWSLETTER" [entityId]="n.id" [refresh]="trailTick()" />
    }
  `,
  styles: [`
    .studio { display:grid; grid-template-columns: minmax(340px, 440px) 1fr; gap:1rem; align-items:start }
    .right { position:sticky; top:70px; max-height: calc(100dvh - 90px); overflow:auto; border-radius:14px }
    .gf { display:grid; grid-template-columns: 1fr 1fr; gap:.5rem } .gf label { display:flex; flex-direction:column; gap:.2rem; font-size:.8rem; font-weight:600 } .w { grid-column: 1 / -1 }
    h3 { margin:0 0 .5rem; font-size:.95rem; color:var(--brand); display:flex; justify-content:space-between; align-items:center }
    .tpls { display:grid; grid-template-columns: repeat(auto-fill, minmax(88px, 1fr)); gap:.4rem }
    .tpl { border:2px solid var(--line); border-radius:8px; background:var(--card); padding:.25rem; cursor:pointer; display:flex; flex-direction:column; gap:.2rem; color:var(--fg) }
    .tpl.on { border-color:var(--brand); box-shadow:0 0 0 2px #a5d6a7 }
    .sw { height:44px; border-radius:5px; display:flex; align-items:flex-end; justify-content:flex-end; padding:2px 4px } .sw i { font-size:.58rem; color:#fff; background:rgba(0,0,0,.35); border-radius:3px; padding:0 3px; font-style:normal }
    .tpl small { font-size:.66rem; line-height:1.1; text-align:left }
    .sec { border:1px solid var(--line); border-radius:8px; padding:.4rem .6rem; margin-bottom:.4rem } .sec summary { cursor:pointer; font-size:.88rem; font-weight:600 }
    .n { background:var(--brand); color:#fff; border-radius:50%; display:inline-grid; place-items:center; width:20px; height:20px; font-size:.7rem; margin-right:.2rem }
    .row { display:flex; gap:.4rem; flex-wrap:wrap; margin-top:.4rem }
    .pool .pi { display:flex; justify-content:space-between; gap:.5rem; align-items:center; padding:.4rem 0; border-bottom:1px solid var(--line) } .pi small { display:block; color:var(--muted); font-size:.72rem }
    .pm { display:flex; flex-wrap:wrap; gap:.3rem; align-items:center; margin-top:.3rem }
    .pm img, .pm .pd { width:44px; height:34px; object-fit:cover; border-radius:5px; border:1px solid var(--line) }
    .pm .pd { display:grid; place-items:center; background:var(--bg); color:var(--brand) }
    .pm small { flex-basis:100% } .pi .nomedia { font-style:italic }
    .savebar { position:sticky; bottom:0; background:var(--card); padding:.6rem; display:flex; gap:.5rem; flex-wrap:wrap; align-items:center; border-top:1px solid var(--line); z-index:6; margin-top:1rem;
      padding-bottom: calc(.6rem + env(safe-area-inset-bottom, 0px)) }
    .ck { display:flex; gap:.3rem; align-items:center; font-size:.82rem } .ck input { width:auto }
    .mtabs { display:none }
    .pal-h { font-size:.72rem; font-weight:700; text-transform:uppercase; letter-spacing:.06em; color:var(--muted); margin:.5rem 0 .3rem }
    .rows { display:grid; grid-template-columns: repeat(auto-fill, minmax(78px, 1fr)); gap:.35rem }
    .rowp { border:1px solid var(--line); background:var(--card); border-radius:8px; padding:.35rem; cursor:pointer; display:flex; flex-direction:column; gap:.25rem; color:var(--fg); transition: border-color .2s, transform .2s }
    .rowp:hover, .pal button:hover { border-color:var(--brand); transform: translateY(-1px) }
    .rp { display:flex; gap:3px; height:22px } .rp i { background:#a5d6a7; border-radius:3px; display:block }
    .rowp small, .pal small { font-size:.64rem; text-align:center; line-height:1.1 }
    .rowtype { display:flex; align-items:center; gap:.4rem; font-size:.78rem; margin-top:.4rem } .rowtype select { width:auto; padding:.2rem .4rem }
    .pal { display:grid; grid-template-columns: repeat(auto-fill, minmax(70px, 1fr)); gap:.35rem }
    .pal button { border:1px solid var(--line); background:var(--card); border-radius:8px; padding:.45rem .2rem; cursor:pointer; display:flex; flex-direction:column; align-items:center; gap:.2rem; color:var(--brand); transition: border-color .2s, transform .2s }
    .blist { margin-top:.8rem }
    .sec summary { display:flex; align-items:center; gap:.35rem; list-style:none } .sec summary::-webkit-details-marker { display:none }
    .sec .st { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
    .wb { font-size:.66rem; background:#e8f5e9; color:var(--brand); border-radius:10px; padding:0 .4rem; font-weight:700 }
    .grip { cursor:grab; color:var(--muted); display:inline-flex; touch-action:none }
    .sec.dragging { opacity:.45 } .sec.over { border-color:var(--brand); box-shadow: 0 -3px 0 var(--brand) }
    .sec[open] { background: color-mix(in srgb, var(--brand) 3%, var(--card)) }
    .opts { display:flex; flex-direction:column; gap:.4rem; margin:.5rem 0; padding:.5rem; background:var(--bg); border-radius:8px }
    .og { display:flex; flex-wrap:wrap; align-items:center; gap:.35rem }
    .ol { font-size:.7rem; font-weight:700; color:var(--muted); text-transform:uppercase; letter-spacing:.04em; min-width:52px }
    .seg { display:inline-flex; flex-wrap:wrap; border:1px solid var(--line); border-radius:8px; overflow:hidden; background:var(--card) }
    .seg button { border:0; border-right:1px solid var(--line); background:transparent; padding:.25rem .45rem; font-size:.72rem; cursor:pointer; color:var(--fg); display:inline-flex; align-items:center; text-transform:capitalize; min-height:28px }
    .seg button:last-child { border-right:0 } .seg button.on { background:var(--brand); color:#fff }
    .clr { display:inline-flex; align-items:center; gap:.25rem; font-size:.72rem } .clr input { width:32px; height:26px; padding:0; border:1px solid var(--line); border-radius:6px }
    .sw2 { width:28px; height:26px; border-radius:6px; border:1px solid var(--line); font-size:.66rem; font-weight:700; cursor:pointer }
    .spacer { flex:1 }
    @media (max-width: 1000px) {
      .studio { grid-template-columns: 1fr } .right { position:static; max-height:none }
      .mtabs { display:flex; gap:.3rem; margin-bottom:.6rem } .mtabs button { flex:1; padding:.5rem; border:1px solid var(--line); background:var(--card); border-radius:8px; color:var(--fg) }
      .mtabs button.on { background:var(--brand); color:#fff }
      .hide-m { display:none }
    }
    @media print { .studio { display:block } .right { position:static; max-height:none; overflow:visible } .hide-m { display:block !important } }
  `],
})
export class NewsletterEditorComponent implements OnInit {
  L = WORD_LIMITS;
  auth = inject(AuthService);
  private api = inject(ApiService);
  private toast = inject(ToastService);
  private dialog = inject(DialogService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  n = signal<Newsletter | null>(null);
  trailTick = signal(0);
  pool = signal<ContentItem[]>([]);
  links = signal<any>(null);
  busy = signal(false);
  mtab = signal<'edit' | 'preview'>('edit');
  tick = signal(0);
  templates = NEWSLETTER_TEMPLATES;
  comps = NEWS_COMPONENTS;
  quarters = QUARTERS;
  years = FIN_YEARS;
  d: any = { sections: [] };
  openSec = -1;
  poolQ = '';
  pubShare = true;
  pubHeadline = true;

  isApprover = computed(() => this.auth.has('CEO', 'NATIONAL_ADMIN'));
  editable = computed(() => {
    const s = this.n()?.status;
    if (s === 'PUBLISHED') return this.auth.has('NATIONAL_ADMIN');
    if (s === 'PENDING_APPROVAL') return this.isApprover();
    return s !== 'ARCHIVED';
  });

  preview(): Newsletter {
    return { ...this.n()!, ...this.d, sections: this.d.sections };
  }

  tplName() {
    return NEWSLETTER_TEMPLATES.find((t) => t.id === this.d.templateId)?.name;
  }

  filteredPool() {
    const q = this.poolQ.toLowerCase();
    return this.pool().filter((c) => !q || (c.title + ' ' + c.stateName + ' ' + c.componentLabel).toLowerCase().includes(q));
  }

  async ngOnInit() {
    await this.load();
  }

  async load() {
    const n = await this.api.get<Newsletter>(`/api/newsletters/${this.route.snapshot.paramMap.get('id')}`);
    this.set(n);
  }

  private set(n: Newsletter) {
    this.n.set(n);
    this.trailTick.update((x) => x + 1);
    this.d = JSON.parse(JSON.stringify({
      title: n.title, subtitle: n.subtitle, issueLabel: n.issueLabel, quarter: n.quarter, finYear: n.finYear, theme: n.theme, templateId: n.templateId,
      coverAttachmentId: n.coverAttachmentId ?? null, editorialNote: n.editorialNote, socialText: n.socialText, headlineText: n.headlineText,
      language: n.language || 'en',
      sections: (n.sections || []).map((s) => ({ ...s, media: s.media || [] })),
    }));
    if (n.status === 'PUBLISHED') this.api.get(`/api/newsletters/${n.id}/share-links`).then((l) => this.links.set(l)).catch(() => {});
  }

  compLabel(c?: string) {
    return NEWS_COMPONENTS.find((x) => x.value === c)?.label || '';
  }

  setTheme() {
    this.d.theme = QUARTERS.find((q) => q.value === this.d.quarter)?.theme;
  }

  blockTypes: { value: BlockType; label: string; icon: string; hint: string }[] = [
    { value: 'STORY', label: 'Story', icon: 'newspaper', hint: 'Heading, text, photos/videos/files, data table' },
    { value: 'BANNER', label: 'Banner', icon: 'banner', hint: 'Large image banner with overlay heading' },
    { value: 'GALLERY', label: 'Gallery', icon: 'gallery', hint: 'Photo / video grid' },
    { value: 'VIDEO', label: 'Video', icon: 'video', hint: 'YouTube / Vimeo link or uploaded video' },
    { value: 'DOCUMENTS', label: 'Files', icon: 'attach', hint: 'PDF / Word / Excel / PPT downloads with PDF preview' },
    { value: 'QUOTE', label: 'Quote', icon: 'quote', hint: 'Pull quote / testimonial' },
    { value: 'STATS', label: 'Stats', icon: 'chart', hint: 'KPI number tiles' },
    { value: 'TEXT', label: 'Text', icon: 'type', hint: 'Rich text only' },
    { value: 'DIVIDER', label: 'Divider', icon: 'divider', hint: 'Section separator' },
  ];
  rowPresets: { label: string; widths: BlockWidth[] }[] = [
    { label: 'Single', widths: ['full'] },
    { label: '2 columns', widths: ['1/2', '1/2'] },
    { label: '3 columns', widths: ['1/3', '1/3', '1/3'] },
    { label: '4 columns', widths: ['1/4', '1/4', '1/4', '1/4'] },
    { label: '2/3 + 1/3', widths: ['2/3', '1/3'] },
    { label: '1/3 + 2/3', widths: ['1/3', '2/3'] },
    { label: '3/4 + 1/4', widths: ['3/4', '1/4'] },
    { label: '1/4 + 1/2 + 1/4', widths: ['1/4', '1/2', '1/4'] },
  ];
  widths: BlockWidth[] = ['full', '3/4', '2/3', '1/2', '1/3', '1/4'];
  styles = ['plain', 'card', 'tinted', 'bordered', 'dark', 'overlay'];
  aligns = ['left', 'center', 'right'];
  swatches = [['#e8f5e9', '#1b5e20'], ['#fff8e1', '#5d4037'], ['#e3f2fd', '#0d47a1'], ['#1b5e20', '#ffffff'], ['#263238', '#eceff1']];
  rowType: BlockType = 'STORY';
  dragIdx = -1;
  overIdx = -1;

  flexOf(w: string) {
    return ({ full: 12, '3/4': 9, '2/3': 8, '1/2': 6, '1/3': 4, '1/4': 3 } as Record<string, number>)[w] || 12;
  }

  btIcon(t?: string) {
    return this.blockTypes.find((b) => b.value === (t || 'STORY'))?.icon || 'newspaper';
  }

  btLabel(t?: string) {
    return this.blockTypes.find((b) => b.value === (t || 'STORY'))?.label || 'Story';
  }

  acceptFor(t?: string) {
    if (t === 'GALLERY') return 'image/*,video/*';
    if (t === 'BANNER') return 'image/*';
    if (t === 'VIDEO') return 'video/*';
    if (t === 'DOCUMENTS') return '.pdf,.doc,.docx,.xls,.xlsx,.csv,.ppt,.pptx,.odt,.ods,.odp,.rtf,.txt,.zip,.mp3,.wav';
    return 'image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.csv,.ppt,.pptx,.zip,.txt';
  }

  mediaLabel(t?: string) {
    return ({ GALLERY: 'Photos & videos', BANNER: 'Banner image', VIDEO: 'Video file', DOCUMENTS: 'Documents' } as Record<string, string>)[t || ''] || 'Images, videos, PDFs & other files';
  }

  private newBlock(type: BlockType, width: BlockWidth = 'full'): NewsletterSection {
    return {
      component: type === 'STORY' || type === 'BANNER' ? 'SUCCESS_STORY' : 'EVENTS_OPPORTUNITIES', title: '', body: '', media: [],
      blockType: type, width, style: type === 'STORY' && width !== 'full' ? 'card' : 'plain', align: type === 'QUOTE' || type === 'DIVIDER' ? 'center' : 'left', mediaCols: null,
    } as NewsletterSection;
  }

  addBlock(type: BlockType) {
    this.d.sections.push(this.newBlock(type));
    this.openSec = this.d.sections.length - 1;
  }

  addRow(widths: BlockWidth[]) {
    const first = this.d.sections.length;
    for (const w of widths) this.d.sections.push(this.newBlock(this.rowType, w));
    this.openSec = first;
    this.toast.ok(widths.length === 1 ? 'Block added' : widths.length + ' column row added');
  }

  dup(i: number) {
    const c = JSON.parse(JSON.stringify(this.d.sections[i]));
    delete c.id;
    delete c.contentItemId;
    this.d.sections.splice(i + 1, 0, c);
    this.openSec = i + 1;
  }

  onDragStart(e: DragEvent, i: number) {
    this.dragIdx = i;
    e.dataTransfer?.setData('text/plain', String(i));
    if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
  }

  onDragOver(e: DragEvent, i: number) {
    if (this.dragIdx < 0) return;
    e.preventDefault();
    this.overIdx = i;
  }

  onDrop(e: DragEvent, i: number) {
    e.preventDefault();
    const from = this.dragIdx;
    this.dragIdx = this.overIdx = -1;
    if (from < 0 || from === i) return;
    const [m] = this.d.sections.splice(from, 1);
    this.d.sections.splice(i, 0, m);
    this.openSec = i;
  }

  mv(i: number, dir: number) {
    const a = this.d.sections;
    [a[i], a[i + dir]] = [a[i + dir], a[i]];
  }


  async openPool() {
    this.pool.set(await this.api.get<ContentItem[]>('/api/content', { status: 'APPROVED' }));
    if (!this.pool().length) this.toast.show('No approved repository items yet');
  }

  inIssue(id: number) {
    return this.d.sections.some((s: NewsletterSection) => s.contentItemId === id);
  }

  kindOf(m: any): 'image' | 'video' | 'pdf' | 'doc' {
    const t = (m.contentType || '').toLowerCase();
    const n = (m.fileName || '').toLowerCase();
    if (t.startsWith('image/') || /\.(jpe?g|png|gif|webp|heic)$/.test(n)) return 'image';
    if (t.startsWith('video/') || /\.(mp4|webm|mov|m4v)$/.test(n)) return 'video';
    if (t === 'application/pdf' || n.endsWith('.pdf')) return 'pdf';
    return 'doc';
  }

  mediaSummary(media: any[]) {
    const c = { image: 0, video: 0, pdf: 0, doc: 0 };
    media.forEach((m) => c[this.kindOf(m)]++);
    const parts = [[c.image, 'photo'], [c.video, 'video'], [c.pdf, 'PDF'], [c.doc, 'document']]
      .filter(([n]) => (n as number) > 0).map(([n, w]) => `${n} ${w}${n === 1 || w === 'PDF' ? '' : 's'}`);
    return parts.join(' · ');
  }

  /** Adds photos / files the contributor attached to the repository item after it was placed in this issue. */
  async pullMedia(s: NewsletterSection) {
    try {
      const c = await this.api.get<ContentItem>(`/api/content/${s.contentItemId}`);
      const have = new Set((s.media || []).map((m: any) => m.fileId));
      const extra = (c.media || []).filter((m: any) => !have.has(m.fileId));
      s.media = [...(s.media || []), ...extra];
      this.d.sections = [...this.d.sections];
      this.toast.ok(extra.length ? `${extra.length} file(s) added from Harit GyaanKosh — click Save` : 'Already up to date');
    } catch (e) {
      this.toast.err(errorMessage(e));
    }
  }

  async addContent(c: ContentItem) {
    try {
      await this.save(true);
      const n = await this.api.post<Newsletter>(`/api/newsletters/${this.n()!.id}/add-content/${c.id}`);
      this.set(n);
      this.toast.ok('Story added');
    } catch (e) {
      this.toast.err(errorMessage(e));
    }
  }

  private body() {
    return {
      ...this.d,
      sections: this.d.sections.map((s: any) => ({
        component: s.component, title: s.title, body: s.body && /<[a-z]/i.test(s.body) ? cleanHtml(s.body) : s.body, contentItemId: s.contentItemId, media: s.media || [], dataTable: s.dataTable || null,
        stateName: s.stateName, divisionName: s.divisionName, credit: s.credit,
        blockType: s.blockType || 'STORY', width: s.width || 'full', mediaCols: s.mediaCols ?? null, style: s.style || 'plain',
        bgColor: s.bgColor || null, textColor: s.textColor || null, align: s.align || 'left', videoUrl: (s.videoUrl || '').trim() || null,
      })),
    };
  }

  async save(silent = false) {
    this.busy.set(true);
    try {
      const n = await this.api.put<Newsletter>(`/api/newsletters/${this.n()!.id}`, this.body());
      this.set(n);
      if (!silent) this.toast.ok('Saved');
    } catch (e) {
      if (!silent) this.toast.err(errorMessage(e));
      else throw e;
    } finally {
      this.busy.set(false);
    }
  }

  async act(a: 'submit' | 'archive') {
    try {
      if (a === 'submit') await this.save(true);
      this.set(await this.api.post<Newsletter>(`/api/newsletters/${this.n()!.id}/${a}`));
      this.toast.ok(a === 'submit' ? 'Sent to CEO, National CAMPA for approval' : 'Archived');
    } catch (e) {
      this.toast.err(errorMessage(e));
    }
  }

  async publish() {
    if (!(await this.dialog.confirm({ title: 'Publish this issue?', message: 'It will be visible to everyone and subscribers will get a push notification.', kind: 'success', okText: 'Publish' }))) return;
    this.busy.set(true);
    try {
      if (this.editable()) await this.save(true);
      const n = await this.api.post<Newsletter>(`/api/newsletters/${this.n()!.id}/publish`, {}, { shareSocial: this.pubShare, headline: this.pubHeadline });
      this.set(n);
      this.toast.ok('Published successfully');
    } catch (e) {
      this.toast.err(errorMessage(e));
    } finally {
      this.busy.set(false);
    }
  }

  async ret() {
    const comment = await this.dialog.prompt({ title: 'Return to Editorial Team', message: 'Explain what needs to change before this issue can be approved.', okText: 'Return' },
      { label: 'Comments', multiline: true, required: true, placeholder: 'Comments for the Editorial Team',
        validate: (v) => (countWords(v) > WORD_LIMITS.REVIEW_COMMENT ? `${countWords(v)} words; the limit is ${WORD_LIMITS.REVIEW_COMMENT}. Please shorten.` : null) });
    if (!comment?.trim()) return;
    try {
      this.set(await this.api.post<Newsletter>(`/api/newsletters/${this.n()!.id}/return`, { comment }));
    } catch (e) {
      this.toast.err(errorMessage(e));
    }
  }

  async headline(on: boolean) {
    try {
      this.set(await this.api.post<Newsletter>(`/api/newsletters/${this.n()!.id}/headline`, { on, text: this.d.headlineText }));
      this.toast.ok(on ? 'Now shown as headline on every page' : 'Headline removed');
    } catch (e) {
      this.toast.err(errorMessage(e));
    }
  }

  async share() {
    const l = this.links() || (await this.api.get<any>(`/api/newsletters/${this.n()!.id}/share-links`));
    this.links.set(l);
    if (navigator.share) navigator.share({ title: this.n()!.title, text: this.d.socialText || this.n()!.title, url: l.url }).catch(() => {});
  }

  socialSummary(s: any) {
    try {
      const arr = typeof s === 'string' ? JSON.parse(s) : s;
      return (Array.isArray(arr) ? arr : []).map((x: any) => `${x.channel}: ${x.ok ? 'posted' : 'failed'}`).join(' · ') || 'none';
    } catch {
      return String(s);
    }
  }

  async aiSocial() {
    const r = await this.api.post<any>('/api/content/ai-assist', { task: 'social', title: this.d.title, text: this.d.sections.map((s: any) => s.title).join('; ') });
    this.d.socialText = r.result;
  }

  copy(t: string) {
    navigator.clipboard?.writeText(t).then(() => this.toast.ok('Link copied'));
  }

  pdf() {
    const n = this.n()!;
    this.toast.ok('Preparing PDF in the "' + (this.tplName() || 'selected') + '" design…');
    this.api.download(`/api/export/newsletters/${n.id}.pdf`, `${n.slug}.pdf`).catch((e) => this.toast.err(errorMessage(e)));
  }

  hasEdition(lang: string) {
    return (this.n()?.editions || []).some((e) => e.language === lang);
  }

  /** Bhashini translation of the full issue into a linked Hindi edition (same template, blocks and media). */
  async hindiEdition() {
    if (this.editable()) await this.save(true);
    this.busy.set(true);
    try {
      const h = await this.api.post<Newsletter>(`/api/newsletters/${this.n()!.id}/translate?target=hi`, {});
      this.toast.ok('हिंदी संस्करण तैयार है — review and submit it like any issue');
      await this.openEdition(h.id);
    } catch (e) {
      this.toast.err(errorMessage(e));
    } finally {
      this.busy.set(false);
    }
  }

  async openEdition(id: number) {
    await this.router.navigate(['/newsletters', id]);
    await this.load();
  }

  print() {
    this.mtab.set('preview');
    setTimeout(() => window.print(), 200);
  }

  async remove() {
    if (!(await this.dialog.confirm({ title: 'Delete this issue?', message: 'The newsletter issue and its layout will be removed permanently.', kind: 'danger', okText: 'Delete' }))) return;
    try {
      await this.api.delete(`/api/newsletters/${this.n()!.id}`);
      this.router.navigate(['/newsletters']);
    } catch (e) {
      this.toast.err(errorMessage(e));
    }
  }
}
