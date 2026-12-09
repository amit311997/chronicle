import {
  Component,
  OnInit,
  OnDestroy,
  inject,
  signal
} from '@angular/core';

import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Title, Meta } from '@angular/platform-browser';

import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { ToastService } from '../core/toast.service';
import { errorMessage } from '../core/auth.interceptor';

import { FIN_YEARS, Newsletter } from '../core/models';

import {
  NEWSLETTER_TEMPLATES,
  NewsletterViewComponent
} from '../shared/newsletter-view.component';

import { IconComponent } from '../shared/icon.component';
import { GovHeaderComponent } from '../shared/gov-header.component';
import { GovFooterComponent } from '../shared/gov-footer.component';

import { environment } from '../../environments/environment';


const PUBLIC_HEADER = `<app-gov-header />`;
const PUBLIC_FOOTER = `<app-gov-footer />`;


const PUBLIC_STYLES = `
  :host {
    display: block;
    min-height: 100dvh;
    background: var(--bg);
  }

  .wrap {
    max-width: 1100px;
    margin: 0 auto;
    padding: 1rem;
  }
`;


// ======================================================
// NEWS LIST COMPONENT
// ======================================================

@Component({
  selector: 'app-news-list',

  imports: [
    IconComponent,
    GovHeaderComponent,
    GovFooterComponent,
    FormsModule,
    RouterLink,
    DatePipe
  ],

  template: PUBLIC_HEADER + `

    <div class="wrap">

      <section class="hero">

        <h1>CAMPA Chronicle</h1>

        <p>
          Quarterly newsletter of the Compensatory Afforestation
          Fund Management and Planning Authority — stories of
          restoration, communities and science from every state.
        </p>

        <div class="filters">

          <input
            placeholder="Search here...."
            [(ngModel)]="q"
            (keyup.enter)="load()"
          />

          <select
            [(ngModel)]="fy"
            (ngModelChange)="load()">

            <option value="">All Years</option>

            @for (y of years; track y) {
              <option [value]="y">{{ y }}</option>
            }

          </select>

          <select [(ngModel)]="lang">

            <option value="">All Languages</option>
            <option value="en">English</option>
            <option value="hi">हिंदी</option>

          </select>

          <button
            class="btn primary"
            (click)="load()">

            <app-icon name="search" />
            Search

          </button>

        </div>

      </section>


      @if (loading()) {

        <p class="muted">Loading…</p>

      } @else if (!shown().length) {

        <div class="card">
          <p class="muted">No published issues yet.</p>
        </div>

      }


      <div class="grid">

        @for (n of shown(); track n.id) {

          <a
            class="nc"
            [routerLink]="['/news', n.slug]"
            [attr.lang]="n.language || 'en'">


            <!-- COVER IMAGE / VIDEO -->

            <div
              class="cv"
              [style.background]="bg(n)">


              @if (n.coverAttachmentId; as coverId) {

                @if (coverTypes().get(coverId) === 'video') {

                  <video
                    [src]="coverUrls().get(coverId) || fileUrl(coverId)"
                    autoplay
                    [muted]="true"
                    loop
                    playsinline
                    preload="metadata"
                    disablePictureInPicture
                    disableRemotePlayback
                    (loadedmetadata)="playCoverVideo($event)"
                    (canplay)="playCoverVideo($event)">
                  </video>

                } @else if (coverTypes().get(coverId) === 'image') {

                  <img
                    [src]="coverUrls().get(coverId) || fileUrl(coverId)"
                    alt=""
                    loading="lazy"
                  />

                }

              }


              <span class="q">

                {{ n.quarter }} · {{ n.finYear }}

                @if (n.language === 'hi') {
                  · हिंदी
                }

              </span>

            </div>


            <!-- NEWSLETTER DETAILS -->

            <div class="bd">

              <h3>{{ n.title }}</h3>

              @if (n.theme) {
                <p class="th">{{ n.theme }}</p>
              }

              <p class="muted small">

                {{ n.publishedAt | date: 'dd MMM yyyy' }}
                ·
                {{ n.views }} views

              </p>

            </div>

          </a>

        }

      </div>

    </div>

  ` + PUBLIC_FOOTER,

  styles: [PUBLIC_STYLES + `

    .hero {
      background: linear-gradient(
        135deg,
        #1b5e20,
        #2e7d32 60%,
        #827717
      );
      color: #fff;
      border-radius: 16px;
      padding: 1.4rem;
      margin-bottom: 1rem;
    }

    .hero h1 {
      margin: 0 0 .3rem;
      font-size: 1.8rem;
    }

    .hero p {
      margin: 0 0 .8rem;
      opacity: .92;
    }

    .filters {
      display: flex;
      gap: .5rem;
      flex-wrap: wrap;
    }

    .filters input {
      flex: 1;
      min-width: 180px;
    }

    .filters select {
      width: auto;
    }

    .grid {
      display: grid;
      grid-template-columns:
        repeat(auto-fill, minmax(260px, 1fr));
      gap: 1rem;
    }

    .nc {
      background: var(--card);
      border-radius: 14px;
      overflow: hidden;
      box-shadow: var(--shadow);
      text-decoration: none;
      color: var(--fg);
      transition: transform .15s;
    }

    .nc:hover {
      transform: translateY(-3px);
    }

    /* COVER IMAGE AND VIDEO */

    .cv {
      height: 150px;
      position: relative;
      overflow: hidden;
    }

    .cv img,
    .cv video {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .cv video {
      pointer-events: none;
    }

    .q {
      position: absolute;
      left: .6rem;
      bottom: .6rem;
      z-index: 2;
      background: rgba(0,0,0,.55);
      color: #fff;
      font-size: .75rem;
      padding: .15rem .5rem;
      border-radius: 20px;
    }

    .bd {
      padding: .8rem;
    }

    .bd h3 {
      margin: 0 0 .3rem;
      font-size: 1.05rem;
    }

    .th {
      margin: 0 0 .3rem;
      color: var(--brand);
      font-weight: 600;
      font-size: .88rem;
    }

  `]
})


export class NewsListComponent implements OnInit, OnDestroy {

  auth = inject(AuthService);

  private api = inject(ApiService);
  private http = inject(HttpClient);
  private title = inject(Title);


  // ==============================
  // NEWSLETTER STATE
  // ==============================

  list = signal<Newsletter[]>([]);

  loading = signal(true);

  years = FIN_YEARS;

  q = '';
  fy = '';
  lang = '';

  readonly apiUrl = environment.apiUrl;


  // ==============================
  // COVER MEDIA STATE
  // ==============================

  coverTypes = signal(
    new Map<number, 'image' | 'video'>()
  );

  coverUrls = signal(
    new Map<number, string>()
  );

  private blobUrls = new Map<number, string>();

  private pendingCovers = new Map<number, Promise<void>>();

  private destroyed = false;


  // ==============================
  // FILTER NEWSLETTERS
  // ==============================

  shown() {

    return this.lang
      ? this.list().filter(
          n => (n.language || 'en') === this.lang
        )
      : this.list();

  }


  // ==============================
  // INITIALIZATION
  // ==============================

  ngOnInit(): void {

    this.title.setTitle(
      'CAMPA Chronicle — Newsletters'
    );

    this.load();

  }


  // ==============================
  // LOAD NEWSLETTERS
  // ==============================

async load(): Promise<void> {
  this.loading.set(true);

  try {
    const newsletters = await this.api.get<Newsletter[]>(
      '/api/public/newsletters',
      {
        q: this.q,
        finYear: this.fy
      }
    );

    if (this.destroyed) return;

    this.list.set(newsletters);

    // Show newsletter cards immediately
    this.loading.set(false);

    const coverIds = [
      ...new Set(
        newsletters
          .map(n => n.coverAttachmentId)
          .filter((id): id is number => id != null)
      )
    ];

    // Load covers in background
    void Promise.all(
      coverIds.map(id => this.detectCoverType(id))
    );

  } catch (error) {
    console.error('Newsletter loading failed:', error);

  } finally {
    if (!this.destroyed) {
      this.loading.set(false);
    }
  }
}


  // ==============================
  // FILE URL
  // ==============================

  fileUrl(id: number): string {

    return `${environment.apiUrl}/public/files/${id}`;

  }


  // ==============================
  // DETECT COVER TYPE
  // ==============================

  async detectCoverType(id: number): Promise<void> {

    if (this.coverTypes().has(id)) {
      return;
    }

    const pending = this.pendingCovers.get(id);

    if (pending) {
      return pending;
    }

    const task = this.loadCoverMedia(id);

    this.pendingCovers.set(id, task);

    try {
      await task;
    } finally {
      this.pendingCovers.delete(id);
    }

  }


  private async loadCoverMedia(id: number): Promise<void> {

    try {

      const blob = await new Promise<Blob>(
        (resolve, reject) => {

          this.http.get(
            this.fileUrl(id),
            {
              responseType: 'blob'
            }
          ).subscribe({

            next: resolve,

            error: reject

          });

        }
      );

      if (this.destroyed) return;

      const contentType =
        blob.type.toLowerCase();


      console.log(
        'Cover ID:',
        id
      );

      console.log(
        'Cover Content-Type:',
        contentType
      );


      let type: 'image' | 'video';


      if (contentType.startsWith('video/')) {

        type = 'video';

      } else if (contentType.startsWith('image/')) {

        type = 'image';

      } else {

        console.error(
          'Unsupported cover type:',
          contentType
        );

        return;

      }


      // Create browser Blob URL

      const blobUrl =
        URL.createObjectURL(blob);


      this.blobUrls.set(
        id,
        blobUrl
      );


      // Store Blob URL

      this.coverUrls.update(map => {

        const updated = new Map(map);

        updated.set(
          id,
          blobUrl
        );

        return updated;

      });


      // Store media type

      this.coverTypes.update(map => {

        const updated = new Map(map);

        updated.set(
          id,
          type
        );

        return updated;

      });


    } catch (error) {

      console.error(
        'Cover loading failed:',
        id,
        error
      );

    }

  }


  // ==============================
  // VIDEO AUTOPLAY
  // ==============================

  playCoverVideo(event: Event): void {

    const video =
      event.target as HTMLVideoElement;

    video.muted = true;

    video.defaultMuted = true;

    video.volume = 0;


    if (!video.paused) {
      return;
    }


    video.play().catch(error => {

      console.error(
        'Video autoplay failed:',
        error
      );

    });

  }


  // ==============================
  // NEWSLETTER BACKGROUND
  // ==============================

  bg(n: Newsletter): string {

    const t =
      NEWSLETTER_TEMPLATES.find(
        x => x.id === n.templateId
      ) || NEWSLETTER_TEMPLATES[0];


    return `linear-gradient(135deg, ${t.primary}, ${t.accent})`;

  }


  // ==============================
  // CLEANUP
  // ==============================

  ngOnDestroy(): void {

    this.destroyed = true;

    for (const url of this.blobUrls.values()) {

      URL.revokeObjectURL(url);

    }

    this.blobUrls.clear();

  }

}


// ======================================================
// NEWS READER COMPONENT
// ======================================================

@Component({

  selector: 'app-news-reader',

  imports: [
    IconComponent,
    GovHeaderComponent,
    GovFooterComponent,
    RouterLink,
    NewsletterViewComponent
  ],

  template: PUBLIC_HEADER + `

    <div class="wrap">

      @if (err()) {

        <div class="card">

          <p>{{ err() }}</p>

          <a
            class="btn"
            routerLink="/news">

            <app-icon name="arrow-left" />
            All issues

          </a>

        </div>

      }


      @if (n(); as n) {

        <div class="bar no-print">

          <a
            class="btn sm"
            routerLink="/news">

            <app-icon name="arrow-left" />
            All issues

          </a>


          @for (e of n.editions || []; track e.id) {

            <a
              class="btn sm primary"
              [routerLink]="['/news', e.slug]"
              [attr.lang]="e.language">

              <app-icon name="globe" />

              {{
                e.language === 'hi'
                  ? 'हिंदी में पढ़ें'
                  : 'Read in English'
              }}

            </a>

          }


          <span class="spacer"></span>


          <button
            class="btn sm"
            (click)="nativeShare()">

            <app-icon name="send" />
            Share

          </button>


          @if (links()?.whatsapp) {

            <a
              class="btn sm"
              [href]="links().whatsapp"
              target="_blank">
              WhatsApp
            </a>

            <a
              class="btn sm"
              [href]="links().x"
              target="_blank">
              𝕏
            </a>

            <a
              class="btn sm"
              [href]="links().facebook"
              target="_blank">
              Facebook
            </a>

            <a
              class="btn sm"
              [href]="links().linkedin"
              target="_blank">
              LinkedIn
            </a>

          }


          <button
            class="btn sm"
            (click)="pdf()">

            <app-icon name="pdf" />
            PDF

          </button>


          <button
            class="btn sm"
            (click)="print()">

            <app-icon name="print" />
            Print

          </button>

        </div>


        <app-newsletter-view
          [nl]="n"
          [templateId]="n.templateId"
          [publicUrls]="true"
        />

      }

    </div>

  ` + PUBLIC_FOOTER,

  styles: [PUBLIC_STYLES + `

    .bar {
      display: flex;
      gap: .4rem;
      flex-wrap: wrap;
      align-items: center;
      margin-bottom: .8rem;
    }

    @media print {

      .wrap {
        padding: 0;
        max-width: none;
      }

    }

  `]

})


export class NewsReaderComponent implements OnInit {

  auth = inject(AuthService);

  private api = inject(ApiService);

  private route = inject(ActivatedRoute);

  private toast = inject(ToastService);

  private title = inject(Title);

  private meta = inject(Meta);


  n = signal<Newsletter | null>(null);

  links = signal<any>(null);

  err = signal('');


  // ==============================
  // INITIALIZATION
  // ==============================

  ngOnInit(): void {

    this.route.paramMap.subscribe(
      p => this.load(p.get('slug')!)
    );

  }


  // ==============================
  // LOAD NEWSLETTER
  // ==============================

  async load(slug: string): Promise<void> {

    this.n.set(null);

    this.err.set('');


    try {

      const n =
        await this.api.get<Newsletter>(
          `/api/public/newsletters/${slug}`
        );


      this.n.set(n);


      this.title.setTitle(
        `${n.title} — CAMPA Chronicle`
      );


      this.meta.updateTag({
        name: 'description',
        content: n.theme || n.subtitle || n.title
      });


      this.meta.updateTag({
        property: 'og:title',
        content: n.title
      });


      this.api.get(
        `/api/public/newsletters/${slug}/share-links`
      )
      .then(l => this.links.set(l))
      .catch(() => {});


    } catch (e) {

      this.err.set(
        errorMessage(e)
      );

    }

  }


  // ==============================
  // SHARE
  // ==============================

  nativeShare(): void {

    const n = this.n()!;

    const url =
      this.links()?.url || location.href;


    if (navigator.share) {

      navigator.share({
        title: n.title,
        text: n.socialText || n.title,
        url
      }).catch(() => {});

    } else {

      navigator.clipboard
        ?.writeText(url)
        .then(() => this.toast.ok('Link copied'));

    }

  }


  // ==============================
  // DOWNLOAD PDF
  // ==============================

  pdf(): void {

    const n = this.n()!;


    this.api.download(
      `/api/public/newsletters/${n.slug}/pdf`,
      `${n.slug}.pdf`
    )
    .catch(
      e => this.toast.err(errorMessage(e))
    );

  }


  // ==============================
  // PRINT
  // ==============================

  print(): void {

    window.print();

  }

}