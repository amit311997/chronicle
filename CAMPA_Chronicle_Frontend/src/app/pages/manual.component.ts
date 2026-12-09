import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { PortalItem } from '../core/models';
import { IconComponent } from '../shared/icon.component';
import { BulletinBookComponent } from '../shared/bulletin-book.component';

/** Newsletter Manual: flip-book of pages managed in Homepage Content, visible to every logged-in role. */
@Component({
  selector: 'app-manual',
  imports: [IconComponent, RouterLink, BulletinBookComponent],
  template: `
    <div class="page-head">
      <div><h2>Newsletter Manual</h2><p class="muted small">Guidelines, formats, sample stories, photos, videos and documents for the CAMPA Chronicle.</p></div>
      @if (editor()) {
        <div class="actions"><a class="btn" routerLink="/portal-content" [queryParams]="{ tab: 'BULLETIN' }"><app-icon name="edit" /> Manage pages</a></div>
      }
    </div>

    @if (pages().length) {
      <app-bulletin-book [items]="pages()" [where]="where()" />
    } @else if (loaded()) {
      <div class="card empty"><app-icon name="file-text" [size]="34" />
        <div><b>The Newsletter Manual has no pages yet</b>
          <small class="muted">@if (editor()) { Add pages (text, images, videos, files) - they appear here as a flip-book for DFO, State, Institution and National users. } @else { National CAMPA will publish the manual here soon. }</small></div>
        @if (editor()) { <a class="btn primary" routerLink="/portal-content" [queryParams]="{ tab: 'BULLETIN' }"><app-icon name="plus" /> Add pages</a> }
      </div>
    }
  `,
  styles: [`
    .empty { display:flex; gap:.9rem; align-items:center; flex-wrap:wrap; border:2px dashed var(--line); color:var(--brand) }
    .empty div { flex:1; min-width:200px } .empty b { display:block; color:var(--fg) } .empty small { display:block }
  `],
})
export class ManualComponent implements OnInit {
  private api = inject(ApiService);
  auth = inject(AuthService);
  pages = signal<PortalItem[]>([]);
  loaded = signal(false);
  editor = computed(() => this.auth.has('NATIONAL_ADMIN', 'IT_MEDIA_CELL', 'CEO', 'EDITORIAL'));
  where = computed(() => {
    const u = this.auth.user();
    return [u?.roleLabel, u?.divisionName || u?.stateName].filter(Boolean).join(' · ');
  });

  async ngOnInit() {
    try {
      this.pages.set(await this.api.get<PortalItem[]>('/api/bulletin'));
    } catch {
      this.pages.set([]);
    } finally {
      this.loaded.set(true);
    }
  }
}
