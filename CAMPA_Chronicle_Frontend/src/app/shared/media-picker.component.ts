import { Component, ElementRef, ViewChild, inject, input, model, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService, currentPosition } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { ToastService } from '../core/toast.service';
import { errorMessage } from '../core/auth.interceptor';
import { IconComponent } from './icon.component';
import { environment } from '../../environments/environment';

/** Camera / gallery picker with compression and automatic geo-tagging. Value: [{fileId, fileName, contentType, caption, credit, latitude, longitude}] */
@Component({
  selector: 'app-media-picker',
  imports: [IconComponent, FormsModule],
  template: `
    <div class="media" [class.drop]="dropping()" (dragover)="dragOver($event)" (dragleave)="dropping.set(false)" (drop)="dropped($event)">
      @for (m of value() || []; track m.fileId; let i = $index) {
        <figure>
          @if (isImage(m)) {
            <a [href]="url(m.fileId)" target="_blank"><img [src]="url(m.fileId)" [alt]="m.caption || m.fileName" loading="lazy" /></a>
          } @else if (isVideo(m)) {
            <video [src]="url(m.fileId)" preload="metadata" muted playsinline controls></video>
          } @else {
            <a class="doc" [href]="url(m.fileId)" target="_blank"><app-icon [name]="docIcon(m)" [size]="22" /><span>{{ m.fileName }}</span></a>
          }
          @if (!readonly()) {
            @if (captions()) {
              <input class="cap" [(ngModel)]="m.caption" (ngModelChange)="touch()" placeholder="Caption" />
              <input class="cap" [(ngModel)]="m.credit" (ngModelChange)="touch()" placeholder="Photo credit" />
            }
            <button type="button" class="rm" (click)="remove(i)" aria-label="Remove"><app-icon name="x" /></button>
          } @else if (m.caption) {
            <figcaption>{{ m.caption }}</figcaption>
          }
          @if (m.latitude) { <small class="geo"><app-icon name="pin" /> {{ m.latitude }}, {{ m.longitude }}</small> }
        </figure>
      }
      @if (!readonly() && (multiple() || !(value() || []).length)) {
        <div class="add">
          @if (accept().startsWith('image')) {
            <button type="button" class="btn sm" (click)="cam.click()" [disabled]="busy()"><app-icon name="camera" /> Camera</button>
          }
          <button type="button" class="btn sm" (click)="gal.click()" [disabled]="busy()"><app-icon [name]="accept() === 'image/*' ? 'image' : 'upload'" /> {{ accept() === 'image/*' ? 'Gallery' : (label() || 'Upload file') }}</button>
          @if (busy()) { <small>Uploading…</small> } @else { <small class="hint">or drag &amp; drop files here</small> }
        </div>
      }
      <input #cam type="file" accept="image/*" capture="environment" hidden (change)="picked($event)" />
      <input #gal type="file" [accept]="accept()" [multiple]="multiple()" hidden (change)="picked($event)" />
    </div>
  `,
  styles: [`
    .media { display:flex; flex-wrap:wrap; gap:.6rem; align-items:flex-start }
    figure { margin:0; position:relative; width:130px; display:flex; flex-direction:column; gap:.2rem }
    img, video { width:130px; height:100px; object-fit:cover; border-radius:8px; border:1px solid var(--line); display:block; background:#000 }
    .doc { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:.3rem; height:100px; padding:.5rem; border:1px dashed var(--line); border-radius:8px; font-size:.72rem; word-break:break-all; text-align:center; text-decoration:none; background:var(--bg) }
    .doc span { display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden }
    .rm { position:absolute; top:4px; right:4px; border:0; border-radius:50%; width:24px; height:24px; background:rgba(0,0,0,.6); color:#fff; cursor:pointer }
    .cap { font-size:.75rem !important; padding:.2rem .35rem !important }
    figcaption, .geo { font-size:.7rem; color:var(--muted) }
    .media.drop { outline:2px dashed var(--brand); outline-offset:4px; border-radius:10px; background:#e8f5e9 }
    .hint { color:var(--muted); font-size:.72rem }
    .add { display:flex; gap:.4rem; align-items:center; flex-wrap:wrap; min-height:40px }
  `],
})
export class MediaPickerComponent {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);

  value = model<any[]>([]);
  accept = input('image/*');
  multiple = input(true);
  readonly = input(false);
  captions = input(false);
  publicFile = input(false);
  publicUrls = input(false);
  geotag = input(true);
  label = input('');
  busy = signal(false);
  dropping = signal(false);

  dragOver(e: DragEvent) {
    if (this.readonly() || !e.dataTransfer?.types?.includes('Files')) return;
    e.preventDefault();
    this.dropping.set(true);
  }

  dropped(e: DragEvent) {
    if (this.readonly() || !e.dataTransfer?.files?.length) return;
    e.preventDefault();
    this.dropping.set(false);
    let files = Array.from(e.dataTransfer.files).filter((f) => this.accepts(f));
    if (!this.multiple()) files = files.slice(0, 1);
    if (!files.length) { this.toast.err('File type not allowed here'); return; }
    this.upload(files);
  }

  private accepts(f: File) {
    const rules = this.accept().split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
    const n = f.name.toLowerCase();
    const t = (f.type || '').toLowerCase();
    return !rules.length || rules.some((r) => (r.endsWith('/*') ? t.startsWith(r.slice(0, -1)) : r.startsWith('.') ? n.endsWith(r) : t === r));
  }

  url(id: number) {
    return this.publicUrls()
  ? `${environment.apiUrl}/public/files/${id}`
  : this.auth.fileUrl(id);
  }

  isImage(m: any) {
    return (m.contentType || '').startsWith('image/') || /\.(jpe?g|png|gif|webp)$/i.test(m.fileName || '');
  }

  isVideo(m: any) {
    return (m.contentType || '').startsWith('video/') || /\.(mp4|webm|mov|m4v)$/i.test(m.fileName || '');
  }

  docIcon(m: any) {
    const n = (m.fileName || '').toLowerCase();
    if (n.endsWith('.pdf')) return 'pdf';
    if (/\.(xlsx?|csv|ods)$/.test(n)) return 'excel';
    if (/\.(pptx?|odp)$/.test(n)) return 'slides';
    if (/\.(zip|kmz)$/.test(n)) return 'archive';
    if (/\.(mp3|m4a|wav|ogg)$/.test(n)) return 'mic';
    return 'file-text';
  }

  async picked(ev: Event) {
    const inp = ev.target as HTMLInputElement;
    const files = Array.from(inp.files || []);
    inp.value = '';
    if (!files.length) return;
    await this.upload(files);
  }

  private async upload(files: File[]) {
    this.busy.set(true);
    const pos = this.geotag() ? await currentPosition(8000) : null;
    try {
      for (const f of files) {
        const a = await this.api.upload(f, { latitude: pos?.lat, longitude: pos?.lng, publicFile: this.publicFile() });
        const ref = { fileId: a.id, fileName: a.fileName, contentType: a.contentType, sizeBytes: a.sizeBytes, latitude: a.latitude ?? pos?.lat, longitude: a.longitude ?? pos?.lng, capturedAt: a.capturedAt };
        this.value.set(this.multiple() ? [...(this.value() || []), ref] : [ref]);
      }
    } catch (e) {
      this.toast.err('Upload failed: ' + errorMessage(e));
    } finally {
      this.busy.set(false);
    }
  }

  remove(i: number) {
    const l = [...(this.value() || [])];
    l.splice(i, 1);
    this.value.set(l);
  }

  touch() {
    this.value.set([...(this.value() || [])]);
  }
}

/** Finger / stylus signature pad -> uploaded as PNG -> [{fileId}] */
@Component({
  selector: 'app-signature-pad',
  template: `
    @if ((value() || []).length) {
      <div class="sig"><img [src]="auth.fileUrl(value()[0].fileId)" alt="Signature" />
        @if (!readonly()) { <button type="button" class="btn sm" (click)="value.set([])">Re-sign</button> }
      </div>
    } @else if (!readonly()) {
      <canvas #c width="600" height="180" (pointerdown)="down($event)" (pointermove)="move($event)" (pointerup)="up()" (pointerleave)="up()"></canvas>
      <div class="row"><button type="button" class="btn sm" (click)="clear()">Clear</button>
        <button type="button" class="btn sm primary" (click)="save()" [disabled]="!dirty || busy()">Save Signature</button></div>
    } @else { <span class="muted">Not signed</span> }
  `,
  styles: [`
    canvas { width:100%; max-width:600px; height:150px; border:1px dashed var(--muted); border-radius:8px; background:#fff; touch-action:none; display:block }
    .row { display:flex; gap:.4rem; margin-top:.3rem } .sig img { max-height:90px; background:#fff; border:1px solid var(--line); border-radius:6px }
    .sig { display:flex; gap:.6rem; align-items:center }
  `],
})
export class SignaturePadComponent {
  auth = inject(AuthService);
  private api = inject(ApiService);
  private toast = inject(ToastService);
  @ViewChild('c') canvas?: ElementRef<HTMLCanvasElement>;
  value = model<any[]>([]);
  readonly = input(false);
  busy = signal(false);
  dirty = false;
  private drawing = false;

  private ctx() {
    const c = this.canvas!.nativeElement;
    const x = c.getContext('2d')!;
    x.lineWidth = 2.5;
    x.lineCap = 'round';
    x.strokeStyle = '#0d47a1';
    return { c, x };
  }

  private pt(e: PointerEvent) {
    const c = this.canvas!.nativeElement;
    const r = c.getBoundingClientRect();
    return [((e.clientX - r.left) * c.width) / r.width, ((e.clientY - r.top) * c.height) / r.height];
  }

  down(e: PointerEvent) {
    this.drawing = true;
    const { x } = this.ctx();
    const [px, py] = this.pt(e);
    x.beginPath();
    x.moveTo(px, py);
  }

  move(e: PointerEvent) {
    if (!this.drawing) return;
    const { x } = this.ctx();
    const [px, py] = this.pt(e);
    x.lineTo(px, py);
    x.stroke();
    this.dirty = true;
  }

  up() {
    this.drawing = false;
  }

  clear() {
    const { c, x } = this.ctx();
    x.clearRect(0, 0, c.width, c.height);
    this.dirty = false;
  }

  async save() {
    this.busy.set(true);
    try {
      const blob: Blob = await new Promise((res) => this.canvas!.nativeElement.toBlob((b) => res(b!), 'image/png'));
      const a = await this.api.upload(new File([blob], 'signature.png', { type: 'image/png' }));
      this.value.set([{ fileId: a.id, fileName: a.fileName, contentType: 'image/png' }]);
    } catch (e) {
      this.toast.err(errorMessage(e));
    } finally {
      this.busy.set(false);
    }
  }
}
