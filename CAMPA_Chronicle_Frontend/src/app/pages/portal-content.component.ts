import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { ToastService } from '../core/toast.service';
import { DialogService } from '../core/dialog.service';
import { errorMessage } from '../core/auth.interceptor';
import { PortalItem } from '../core/models';
import { IconComponent } from '../shared/icon.component';
import { MediaPickerComponent } from '../shared/media-picker.component';
import { RichTextComponent } from '../shared/rich-text.component';
import { AuthService } from '../core/auth.service';
  import { environment } from '../../environments/environment';

type T = PortalItem['type'];
const TYPES: { key: T; label: string; icon: string; hint: string }[] = [
  { key: 'SLIDE', label: 'Home slider', icon: 'gallery', hint: 'Large banner images on the homepage. Upload a wide photo (1600×640 or larger).' },
  { key: 'NOTICE', label: 'Notice board', icon: 'megaphone', hint: 'Scrolling notices. Attach a PDF or give a link. Highlight shows a blinking NEW tag.' },
  { key: 'EVENT', label: 'Conferences & workshops', icon: 'calendar-days', hint: 'Events with date, venue and optional PDF (shows type and size).' },
  { key: 'MINISTER', label: "Hon'ble Ministers", icon: 'landmark', hint: 'Shown in the green strip below the slider. Upload a square portrait.' },
  { key: 'DIGNITARY', label: 'Leadership / officials', icon: 'users', hint: 'Officials shown on the homepage with photo and designation.' },
  { key: 'LINK', label: 'Related links', icon: 'link', hint: 'External websites listed on the homepage.' },
  { key: 'BULLETIN', label: 'Newsletter Manual', icon: 'file-text', hint: 'Private flip-book in the sidebar tab "Newsletter Manual" (DFO, State, Institution, National, Editorial, NCAMPA IT & Social Media Cell). Each item = one page: text + images, videos and files. NOT shown on the public homepage.' },
];

import { WORD_LIMITS, WordCountComponent, MaxWordsDirective, countWords } from '../shared/word-limit';

@Component({
  selector: 'app-portal-content',
  imports: [FormsModule, DatePipe, RouterLink, IconComponent, MediaPickerComponent, RichTextComponent, WordCountComponent, MaxWordsDirective],
  template: `
    <div class="page-head">
      <div><h2>Homepage Content</h2><p class="muted small">Manage the public homepage - slider, notice board, events, ministers and officials.</p></div>
      <div class="actions">
        @if (tab() === 'BULLETIN') { <a class="btn" routerLink="/manual"><app-icon name="file-text" /> View Newsletter Manual</a> }
        @else { <a class="btn" routerLink="/" target="_blank"><app-icon name="external" /> View homepage</a> }
        <button class="btn primary" (click)="newItem()"><app-icon name="plus" /> Add {{ tab() === 'BULLETIN' ? 'manual page' : cur().label.toLowerCase() }}</button></div>
    </div>
    <div class="tabs">
      @for (t of types; track t.key) {
        <button [class.on]="tab() === t.key" (click)="tab.set(t.key); edit.set(null)"><app-icon [name]="t.icon" [size]="16" /> {{ t.label }} <span class="cnt">{{ count(t.key) }}</span></button>
      }
    </div>
    <p class="alert"><app-icon name="info" [size]="16" /> {{ cur().hint }}</p>

    @if (edit(); as e) {
      <div class="card editor">
        <h3>{{ e.id ? 'Edit' : 'New' }} - {{ cur().label }}</h3>
        <div class="grid">
          <label class="wide">{{ tab() === 'MINISTER' || tab() === 'DIGNITARY' ? 'Name' : 'Title' }} *<input [(ngModel)]="e.title" [maxWords]="L.TITLE" required /><app-wc [text]="e.title" [max]="L.TITLE" /></label>
          @if (tab() !== 'LINK') {
            <label class="wide">{{ subLabel() }}<input [(ngModel)]="e.subtitle" [maxWords]="L.TITLE" /><app-wc [text]="e.subtitle" [max]="L.TITLE" /></label>
          }
          @if (tab() === 'NOTICE' || tab() === 'EVENT' || tab() === 'BULLETIN') {
            <label>Date<input type="date" [(ngModel)]="e.itemDate" /></label>
          }
          @if (tab() !== 'MINISTER' && tab() !== 'DIGNITARY') {
            <label [class.wide]="tab() === 'LINK' || tab() === 'SLIDE'">Link (optional)<input [(ngModel)]="e.url" placeholder="https://… or /news" /></label>
          }
          <label>Display order<input type="number" [(ngModel)]="e.sortOrder" /></label>
          <label class="chk"><input type="checkbox" [(ngModel)]="e.active" /> Active (visible)</label>
          @if (tab() === 'NOTICE' || tab() === 'BULLETIN') { <label class="chk"><input type="checkbox" [(ngModel)]="e.highlight" /> Highlight as NEW</label> }
        </div>
        @if (tab() === 'BULLETIN') {
          <div class="fld"><b>Page text</b>
            <app-rich-text [(value)]="bodyHtml" placeholder="Write the page content - headings, bullet points, quotes…" />
            <small class="muted" [class.over]="bodyHtml.length > 4000">{{ bodyHtml.length }} / 4000 characters</small>
          </div>
          <div class="fld"><b>Images, videos &amp; files ({{ media().length }})</b>
            <app-media-picker [value]="media()" (valueChange)="media.set($event)" [multiple]="true" accept="image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip" label="Add image / video / file" [geotag]="false" />
            <small class="muted">Files stay private - only logged-in portal users can open them.</small>
          </div>
        }
        @if (tab() === 'SLIDE' || tab() === 'MINISTER' || tab() === 'DIGNITARY') {
          <div class="fld"><b>{{ tab() === 'SLIDE' ? 'Slide image' : 'Photo' }}</b>
            <app-media-picker [value]="img()" (valueChange)="setImg($event)" [multiple]="false" [publicFile]="true" [publicUrls]="true" [geotag]="false" />
            @if (tab() === 'SLIDE' && !e.imageId && e.description) { <small class="muted">Currently using built-in illustration: {{ e.description }}</small> }
          </div>
        }
        @if (tab() === 'NOTICE' || tab() === 'EVENT') {
          <div class="fld"><b>Document (PDF, Word, Excel …)</b>
            <app-media-picker [value]="doc()" (valueChange)="setDoc($event)" [multiple]="false" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,image/*" label="Upload document" [publicFile]="true" [publicUrls]="true" [geotag]="false" />
          </div>
        }
        <div class="actions">
          <button class="btn primary" (click)="save()" [disabled]="busy() || !e.title"><app-icon name="save" /> Save</button>
          <button class="btn" (click)="edit.set(null)">Cancel</button>
        </div>
      </div>
    }

    <div class="list">
      @for (i of shown(); track i.id) {
        <div class="row card" [class.off]="!i.active">
          <div class="thumb">
@if (i.imageId) {
  <img
    [src]="apiUrl + '/public/files/' + i.imageId"
    alt=""
  />
}            @else if (i.type === 'SLIDE' && i.description) { <img [src]="i.description" alt="" /> }
            @else if (firstImage(i); as m) { <img [src]="auth.fileUrl(m.id)" alt="" /> }
            @else { <app-icon [name]="cur().icon" [size]="26" /> }
          </div>
          <div class="info">
            <b>{{ i.title }} @if (i.highlight) { <span class="badge s-PENDING">NEW</span> } @if (!i.active) { <span class="badge s-INACTIVE">Hidden</span> }</b>
            <small class="muted">
              @if (i.subtitle) { {{ i.subtitle }} · } @if (i.itemDate) { {{ i.itemDate | date: 'dd MMM yyyy' }} · }
              @if (i.attachmentName) { <app-icon name="attach" [size]="12" /> {{ i.attachmentName }} · } @if (i.media?.length) { <app-icon name="attach" [size]="12" /> {{ i.media!.length }} file(s) · } @if (i.url) { {{ i.url }} · } order {{ i.sortOrder }}
            </small>
          </div>
          <div class="btn-group">
            <button class="btn sm" (click)="editItem(i)" aria-label="Edit"><app-icon name="edit" /></button>
            <button class="btn sm" (click)="toggle(i)" [attr.aria-label]="i.active ? 'Hide' : 'Show'"><app-icon [name]="i.active ? 'eye-off' : 'eye'" /></button>
            <button class="btn sm danger" (click)="remove(i)" aria-label="Delete"><app-icon name="trash" /></button>
          </div>
        </div>
      } @empty { <p class="muted">Nothing here yet.</p> }
    </div>
  `,
  styles: [`
    .tabs { display:flex; gap:.3rem; flex-wrap:wrap; margin-bottom:.8rem }
    .tabs button { border:1px solid var(--line); background:var(--card); border-radius:20px; padding:.4rem .8rem; cursor:pointer; display:inline-flex; gap:.35rem; align-items:center; font-weight:600; font-size:.84rem; color:var(--fg); transition:all .2s }
    .tabs button.on { background:var(--brand); color:#fff; border-color:var(--brand) }
    .cnt { background:rgba(0,0,0,.08); border-radius:10px; padding:0 .4rem; font-size:.72rem } .on .cnt { background:rgba(255,255,255,.25) }
    .alert { display:flex; gap:.4rem; align-items:center }
    .editor { border-left:4px solid var(--brand); animation: fade .25s ease }
    @keyframes fade { from { opacity:0; transform:translateY(-6px) } to { opacity:1; transform:none } }
    .grid { display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap:.7rem; margin-bottom:.8rem }
    .grid label { display:flex; flex-direction:column; gap:.25rem; font-weight:600 } .wide { grid-column: 1 / -1 }
    .chk { flex-direction:row !important; align-items:center }
    .fld { display:flex; flex-direction:column; gap:.35rem; margin-bottom:.8rem }
    .list { display:flex; flex-direction:column; gap:.5rem }
    .row { display:flex; gap:.8rem; align-items:center; margin:0; padding:.6rem .8rem; transition: box-shadow .2s }
    .row:hover { box-shadow:0 6px 18px rgba(0,0,0,.08) } .row.off { opacity:.6 }
    .thumb { width:72px; height:52px; border-radius:8px; overflow:hidden; display:grid; place-items:center; background:var(--brand-l); color:var(--brand); flex:none }
    .thumb img { width:100%; height:100%; object-fit:cover }
    .info { flex:1; min-width:0 } .info b { display:block } .info small { display:block; overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
    .over { color:var(--danger) !important; font-weight:700 }
  `],
})
export class PortalContentComponent implements OnInit {

readonly apiUrl = environment.apiUrl;
  L = WORD_LIMITS;
  private api = inject(ApiService);
  private toast = inject(ToastService);
  private dialog = inject(DialogService);
  types = TYPES;
  items = signal<PortalItem[]>([]);
  tab = signal<T>('NOTICE');
  edit = signal<PortalItem | null>(null);
  busy = signal(false);
  img = signal<any[]>([]);
  doc = signal<any[]>([]);
  media = signal<any[]>([]);
  bodyHtml = '';
  auth = inject(AuthService);
  private route = inject(ActivatedRoute);

  cur = computed(() => TYPES.find((t) => t.key === this.tab())!);
  shown = computed(() => this.items().filter((i) => i.type === this.tab()));
  subLabel = computed(() => ({ SLIDE: 'Caption', NOTICE: 'Short note', EVENT: 'Venue', MINISTER: 'Designation', DIGNITARY: 'Designation', LINK: '', BULLETIN: 'Chapter / sub-heading' } as Record<T, string>)[this.tab()]);

  ngOnInit() {
    const q = this.route.snapshot.queryParamMap.get('tab');
    if (q && TYPES.some((t) => t.key === q)) this.tab.set(q as T);
    this.load();
  }

  count(t: T) {
    return this.items().filter((i) => i.type === t).length;
  }

  async load() {
    try {
      this.items.set(await this.api.get<PortalItem[]>('/api/portal-items'));
    } catch (e) {
      this.toast.err(errorMessage(e));
    }
  }

  newItem() {
    this.img.set([]);
    this.doc.set([]);
    this.media.set([]);
    this.bodyHtml = '';
    this.edit.set({ type: this.tab(), title: '', active: true, highlight: false, sortOrder: this.count(this.tab()) });
  }

  editItem(i: PortalItem) {
    this.img.set(i.imageId ? [{ fileId: i.imageId, fileName: 'image.jpg', contentType: 'image/jpeg' }] : []);
    this.doc.set(i.attachmentId ? [{ fileId: i.attachmentId, fileName: i.attachmentName, contentType: i.attachmentType }] : []);
    this.media.set((i.media || []).map((m) => ({ fileId: m.id, fileName: m.fileName, contentType: m.contentType, sizeBytes: m.size, caption: m.caption })));
    this.bodyHtml = i.type === 'BULLETIN' ? i.description || '' : '';
    this.edit.set({ ...i });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  firstImage(i: PortalItem) {
    return (i.media || []).find((m) => (m.contentType || '').startsWith('image/')) || null;
  }

  private payload(i: PortalItem): PortalItem {
    const { media, ...rest } = i;
    return { ...rest, mediaIds: (media || []).map((m) => m.id) };
  }

  setImg(v: any[]) {
    this.img.set(v);
    const e = this.edit();
    if (e) e.imageId = v[0]?.fileId ?? null;
  }

  setDoc(v: any[]) {
    this.doc.set(v);
    const e = this.edit();
    if (e) e.attachmentId = v[0]?.fileId ?? null;
  }

  async save() {
    const e = this.edit();
    if (!e) return;
    let body: PortalItem = e;
    if (e.type === 'BULLETIN') {
      if (this.bodyHtml.length > 4000) return this.toast.err('Page text is too long (max 4000 characters) - split it into another page.');
      body = { ...e, description: this.bodyHtml || null, media: undefined, mediaIds: this.media().map((m) => m.fileId) };
    } else {
      body = this.payload(e);
    }
    this.busy.set(true);
    try {
      if (e.id) await this.api.put(`/api/portal-items/${e.id}`, body);
      else await this.api.post('/api/portal-items', body);
      this.toast.ok('Saved');
      this.edit.set(null);
      await this.load();
    } catch (err) {
      this.toast.err(errorMessage(err));
    } finally {
      this.busy.set(false);
    }
  }

  async toggle(i: PortalItem) {
    try {
      await this.api.put(`/api/portal-items/${i.id}`, { ...this.payload(i), active: !i.active });
      await this.load();
    } catch (e) {
      this.toast.err(errorMessage(e));
    }
  }

  async remove(i: PortalItem) {
    if (!(await this.dialog.confirm({ title: 'Delete item?', message: `"${i.title}" will be removed from the portal.`, kind: 'danger', okText: 'Delete' }))) return;
    try {
      await this.api.delete(`/api/portal-items/${i.id}`);
      await this.load();
    } catch (e) {
      this.toast.err(errorMessage(e));
    }
  }
}
