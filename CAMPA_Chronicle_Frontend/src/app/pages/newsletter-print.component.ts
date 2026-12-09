import { Component, ViewEncapsulation, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { Newsletter } from '../core/models';
import { NewsletterViewComponent } from '../shared/newsletter-view.component';

/**
 * Bare print view opened by the backend's headless Chrome/Edge to produce a PDF that looks exactly like the chosen
 * template (same colours, columns, banners, images and properly shaped Hindi). Also works with the browser's own
 * Print dialog. Access is via a short-lived token issued by the server for one issue.
 */
@Component({
  selector: 'app-newsletter-print',
  imports: [NewsletterViewComponent],
  encapsulation: ViewEncapsulation.None,
  template: `
    @if (nl(); as n) {
      <div class="print-root" [class.ready]="ready()">
        <app-newsletter-view [nl]="n" [printToken]="token" />
      </div>
    } @else if (error()) {
      <p class="print-error">{{ error() }}</p>
    }
  `,
  styles: `
    @page { size: A4; margin: 8mm; }
    html, body { background: #fff !important; margin: 0; }
    * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    .print-root { width: 1080px; margin: 0 auto; }
    .print-root .nl { max-width: none; box-shadow: none; border-radius: 0; margin: 0; }
    .print-root img { max-width: 100%; }
    @media print {
      /* lay out at desktop width, then scale to the A4 printable width (~194mm) so columns/banners stay intact */
      .print-root { zoom: 0.68; }
    }
    .print-error { font: 14px system-ui; padding: 2rem; color: #b71c1c; }
  `,
})
export class NewsletterPrintComponent {
  private http = inject(HttpClient);
  private route = inject(ActivatedRoute);
  nl = signal<Newsletter | null>(null);
  error = signal('');
  ready = signal(false);
  token = this.route.snapshot.queryParamMap.get('t') || '';

  constructor() {
    const id = this.route.snapshot.paramMap.get('id');
    this.http.get<Newsletter>(`/api/public/print/newsletters/${id}`, { params: { t: this.token } }).subscribe({
      next: (n) => {
        this.nl.set(n);
        document.documentElement.lang = n.language === 'hi' ? 'hi' : 'en';
        document.title = n.title;
        setTimeout(() => this.waitForImages(), 0);
      },
      error: () => this.error.set('This print link has expired. Download the PDF again from the newsletter page.'),
    });
  }

  /** Marks the page ready once every image has loaded (or failed), so the PDF never has blank pictures. */
  private waitForImages() {
    const imgs = Array.from(document.querySelectorAll<HTMLImageElement>('.print-root img'));
    imgs.forEach((i) => (i.loading = 'eager'));
    Promise.all(imgs.map((i) => (i.complete ? Promise.resolve() : new Promise((r) => { i.onload = i.onerror = r; }))))
      .then(() => document.fonts?.ready)
      .then(() => this.ready.set(true));
  }
}
