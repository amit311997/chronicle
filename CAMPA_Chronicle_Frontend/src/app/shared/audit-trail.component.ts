import { Component, effect, inject, input, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ApiService } from '../core/api.service';
import { ROLE_LABELS, Role } from '../core/models';
import { IconComponent } from './icon.component';

export interface AuditEntry {
  id: number;
  at: string;
  actorId?: number;
  actorName?: string;
  actorRole?: string;
  action: string;
  entityType: string;
  entityId?: number;
  entityTitle?: string;
  status?: string;
  comment?: string;
  stateName?: string;
}

export const ACTION_LABELS: Record<string, string> = {
  CREATED: 'Created', UPDATED: 'Updated', SUBMITTED: 'Submitted', APPROVED: 'Approved', RETURNED: 'Returned for revision',
  REJECTED: 'Rejected', PUBLISHED: 'Published', ARCHIVED: 'Archived', DELETED: 'Deleted', TRANSLATED: 'Translated',
  STORY_ADDED: 'Story added', HEADLINE_ON: 'Set as headline', HEADLINE_OFF: 'Removed from headline', ROLE_CHANGED: 'Role changed',
  LOGIN: 'Signed in', DEACTIVATED: 'Deactivated', ACTIVATED: 'Activated',
};

export function actionLabel(a: string) {
  return ACTION_LABELS[a] || a.replace(/_/g, ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
}

export function roleLabel(r?: string) {
  return r ? ROLE_LABELS[r as Role] || r : '';
}

export function actionTone(a: string) {
  if (['APPROVED', 'PUBLISHED', 'HEADLINE_ON'].includes(a)) return 'ok';
  if (['REJECTED', 'DELETED'].includes(a)) return 'bad';
  if (['RETURNED', 'ARCHIVED', 'HEADLINE_OFF', 'DEACTIVATED'].includes(a)) return 'warn';
  if (a === 'SUBMITTED') return 'info';
  return '';
}

/** Vertical timeline of who did what to one record (GET /api/audit/{type}/{id}). */
@Component({
  selector: 'app-audit-trail',
  imports: [IconComponent, DatePipe],
  template: `
    <div class="card trail">
      <h3><app-icon name="history" /> Audit Trail <small class="muted">({{ rows().length }})</small></h3>
      @if (loading()) { <p class="muted">Loading…</p> }
      @else if (!rows().length) { <p class="muted">No recorded actions yet.</p> }
      @else {
        <ol>
          @for (r of rows(); track r.id) {
            <li [class]="tone(r.action)">
              <span class="dot"></span>
              <div>
                <b>{{ label(r.action) }}</b>
                @if (r.status) { <span class="badge">{{ r.status }}</span> }
                <div class="who">{{ r.actorName || 'System' }}@if (r.actorRole) { · {{ role(r.actorRole) }} } · {{ r.at | date: 'dd MMM yyyy, h:mm a' }}</div>
                @if (r.comment) { <div class="cmt">“{{ r.comment }}”</div> }
              </div>
            </li>
          }
        </ol>
      }
    </div>
  `,
  styles: [`
    :host { display:block }
    .trail h3 { display:flex; align-items:center; gap:.4rem }
    ol { list-style:none; margin:0; padding:0 0 0 .4rem; border-left:2px solid var(--line, #dfe6e1) }
    li { position:relative; padding:.15rem 0 .85rem 1rem }
    .dot { position:absolute; left:-.48rem; top:.3rem; width:.75rem; height:.75rem; border-radius:50%; background:var(--muted, #8a968e); border:2px solid var(--card, #fff) }
    li.ok .dot { background:#2e7d32 } li.bad .dot { background:#c62828 } li.warn .dot { background:#ef8f00 } li.info .dot { background:#1565c0 }
    li.bad b { color:#c62828 } li.ok b { color:#2e7d32 }
    .badge { margin-left:.4rem; font-size:.7rem }
    .who { font-size:.8rem; color:var(--muted) }
    .cmt { margin-top:.25rem; font-size:.85rem; font-style:italic; background:var(--brand-l, #eef6ef); padding:.3rem .5rem; border-radius:6px }
  `],
})
export class AuditTrailComponent {
  private api = inject(ApiService);
  type = input.required<string>();
  entityId = input.required<number | null | undefined>();
  /** Bump to force a reload after an action. */
  refresh = input(0);
  rows = signal<AuditEntry[]>([]);
  loading = signal(false);
  label = actionLabel;
  role = roleLabel;
  tone = actionTone;

  constructor() {
    effect(() => {
      const id = this.entityId();
      const t = this.type();
      this.refresh();
      if (id) this.load(t, id);
    });
  }

  private async load(t: string, id: number) {
    this.loading.set(true);
    try {
      this.rows.set(await this.api.get<AuditEntry[]>(`/api/audit/${t}/${id}`));
    } catch {
      this.rows.set([]);
    } finally {
      this.loading.set(false);
    }
  }
}
