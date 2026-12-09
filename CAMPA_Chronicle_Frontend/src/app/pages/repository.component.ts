import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuditTrailComponent } from '../shared/audit-trail.component';
import { DatePipe, NgTemplateOutlet } from '@angular/common';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { ToastService } from '../core/toast.service';
import { DialogService } from '../core/dialog.service';
import { errorMessage } from '../core/auth.interceptor';
import { ContentItem, Contributor, FIN_YEARS, NATIONAL, NEWS_COMPONENTS, Newsletter, QUARTERS } from '../core/models';
import { LocationPickerComponent } from '../shared/location-picker.component';
import { WORD_LIMITS, WordCountComponent, MaxWordsDirective, countWords, overLimits, truncateWords } from '../shared/word-limit';
import { DataTableComponent, Col } from '../shared/data-table.component';
import { MediaPickerComponent } from '../shared/media-picker.component';
import { IconComponent } from '../shared/icon.component';
import { HindiTypeDirective } from '../shared/hindi-type.directive';
import { LangService } from '../core/lang.service';
import { I18nService } from '../core/i18n.service';
import { TPipe } from '../shared/t.pipe';

function canReviewItem(auth: AuthService, c: ContentItem) {
  if (c.status !== 'SUBMITTED') return false;
  if (auth.has('NATIONAL_ADMIN')) return true;
  if (c.reviewChannel === 'STATE' && auth.has('STATE_REVIEWER')) return (auth.user()?.stateName || '').toLowerCase() === (c.stateName || '').toLowerCase();
  if (c.reviewChannel === 'EDITORIAL') return auth.has('EDITORIAL');
  return c.reviewChannel === 'NATIONAL_IT' && auth.has('IT_MEDIA_CELL');
}

@Component({
  selector: 'app-repository',
  imports: [IconComponent, FormsModule, RouterLink, DataTableComponent, LocationPickerComponent],
  template: `
    <div class="page-head">
      <div><h2>Harit GyaanKosh — A National CAMPA Digital Repository</h2>
        <p class="muted">DFO / Institutions submit <app-icon name="arrow-right" /> State/UT CAMPA (or NCAMPA IT &amp; Social Media Cell) reviews <app-icon name="arrow-right" /> approved items feed the CAMPA Chronicle editorial pool.</p></div>
      <div class="actions">
        <button class="btn" (click)="xlsx()"><app-icon name="excel" /> Excel</button>
        @if (isEditor()) { <a class="btn" routerLink="/newsletters/compose"><app-icon name="sparkles" /> Compose Newsletter (Multi-Division)</a> }
        <a class="btn primary" routerLink="/repository/new"><app-icon name="plus" /> New Submission</a>
      </div>
    </div>
    @if (queue().length) {
      <div class="alert"><app-icon name="clock" /> <b>{{ queue().length }}</b> submission(s) are waiting for your review. <button class="btn sm" (click)="status = 'SUBMITTED'; load()">Show</button></div>
    }
    <div class="card filters">
      <select [(ngModel)]="status" (ngModelChange)="load()"><option value="">All Statuses</option>@for (s of statuses; track s) { <option [value]="s">{{ s }}</option> }</select>
      @if (isEditor()) { <select [(ngModel)]="component" (ngModelChange)="load()"><option value="">All Components</option>@for (c of comps; track c.value) { <option [value]="c.value">{{ c.label }}</option> }</select> }
      <select [(ngModel)]="quarter" (ngModelChange)="load()"><option value="">All Quarters</option>@for (q of quarters; track q.value) { <option [value]="q.value">{{ q.label }}</option> }</select>
      <select [(ngModel)]="finYear" (ngModelChange)="load()"><option value="">All Financial Years</option>@for (y of years; track y) { <option [value]="y">{{ y }}</option> }</select>
      <label class="ck"><input type="checkbox" [(ngModel)]="mine" (ngModelChange)="load()" /> Only Mine</label>
      @if (auth.role() !== 'DFO') {
        <app-location-picker [filter]="true" [(stateName)]="fState" [(circleName)]="fCircle" [(divisionName)]="fDivision" [lockState]="auth.role() === 'STATE_REVIEWER'" (stateNameChange)="reload()" (circleNameChange)="reload()" (divisionNameChange)="reload()" />
      }
      @if (isEditor() && drafts().length) {
        <select [(ngModel)]="targetNl" title="Newsletter to add items to"><option [ngValue]="null">Add to Newsletter…</option>
          @for (n of drafts(); track n.id) { <option [ngValue]="n.id">{{ n.title }}</option> }</select>
      }
    </div>
    <div class="card">
      <app-data-table title="Harit GyaanKosh Repository" [columns]="visibleCols()" [rows]="list()" [clickable]="true" (rowClick)="open($event)"
        [pivot]="{ rows: [isEditor() ? 'componentLabel' : 'subject'], cols: ['quarter'], values: [{ key: 'title', fn: 'count' }] }">
        <ng-template #actions let-c>
          @if (isEditor() && targetNl && c.status === 'APPROVED') { <button class="btn sm primary" (click)="addTo(c)"><app-icon name="plus" /> Newsletter</button> }
          @if (review(c)) { <button class="btn sm" (click)="open(c)">Review</button> }
        </ng-template>
      </app-data-table>
    </div>
  `,
  styles: [`.filters { display:flex; flex-wrap:wrap; gap:.5rem; align-items:flex-end } .filters label:not(.ck) { display:flex; flex-direction:column; gap:.15rem; font-size:.72rem; font-weight:600; color:var(--muted); flex:1 1 170px; max-width:260px } .filters select { flex:1 1 160px; max-width:240px } .ck { display:flex; gap:.3rem; align-items:center; font-size:.85rem } .ck input { width:auto } `],
})
export class RepositoryComponent implements OnInit {
  auth = inject(AuthService);
  private api = inject(ApiService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  list = signal<ContentItem[]>([]);
  all = signal<ContentItem[]>([]);
  drafts = signal<Newsletter[]>([]);
  statuses = ['DRAFT', 'SUBMITTED', 'RETURNED', 'REJECTED', 'APPROVED'];
  comps = NEWS_COMPONENTS;
  quarters = QUARTERS;
  years = FIN_YEARS;
  status = '';
  component = '';
  quarter = '';
  finYear = '';
  mine = false;
  fState: string | null = null;
  fCircle: string | null = null;
  fDivision: string | null = null;
  private reloadTimer: any;
  targetNl: number | null = null;

  isEditor = computed(() => this.auth.has('EDITORIAL', 'CEO', 'NATIONAL_ADMIN'));
  queue = computed(() => this.all().filter((c) => canReviewItem(this.auth, c)));

  cols: Col[] = [
    { key: 'title', label: 'Title' },
    { key: 'componentLabel', label: 'Component', hideMobile: true },
    { key: 'subject', label: 'Activity / Scheme', hideMobile: true },
    { key: 'quarter', label: 'Qtr', hideMobile: true },
    { key: 'finYear', label: 'FY', hideMobile: true },
    { key: 'stateName', label: 'State / UT', hideMobile: true },
    { key: 'circleName', label: 'Circle', hideMobile: true },
    { key: 'divisionName', label: 'Division', hideMobile: true },
    { key: 'submittedByName', label: 'By', hideMobile: true },
    { key: 'status', label: 'Status', type: 'badge' },
    { key: 'usedInNewsletters', label: 'Used', type: 'number', hideMobile: true },
    { key: 'updatedAt', label: 'Updated', type: 'date', hideMobile: true },
  ];
  visibleCols = computed(() => (this.isEditor() ? this.cols : this.cols.filter((c) => c.key !== 'componentLabel')));

  async ngOnInit() {
    const qs = this.route.snapshot.queryParamMap.get('status');
    if (qs && this.statuses.includes(qs)) this.status = qs;
    if (this.auth.role() === 'STATE_REVIEWER') this.fState = this.auth.user()?.stateName ?? null;
    this.all.set(await this.api.get<ContentItem[]>('/api/content'));
    await this.load();
    if (this.isEditor()) {
      const n = await this.api.get<Newsletter[]>('/api/newsletters').catch(() => []);
      this.drafts.set(n.filter((x) => x.status === 'DRAFT' || x.status === 'RETURNED'));
    }
  }

  async load() {
    const l = await this.api.get<ContentItem[]>('/api/content', { status: this.status, component: this.component, quarter: this.quarter, finYear: this.finYear, mine: this.mine || '', state: this.fState || '', circle: this.fCircle || '', division: this.fDivision || '' });
    this.list.set(l.map((x) => ({ ...x, subject: x.activityName || x.schemeName || '' })));
  }

  /** Debounced so one cascade change (state clears circle and division) fires a single request. */
  reload() {
    clearTimeout(this.reloadTimer);
    this.reloadTimer = setTimeout(() => this.load(), 50);
  }

  review(c: ContentItem) {
    return canReviewItem(this.auth, c);
  }

  open(c: ContentItem) {
    this.router.navigate(['/repository', c.id]);
  }

  async addTo(c: ContentItem) {
    try {
      await this.api.post(`/api/newsletters/${this.targetNl}/add-content/${c.id}`);
      this.toast.ok(`"${c.title}" added to newsletter`);
      await this.load();
    } catch (e) {
      this.toast.err(errorMessage(e));
    }
  }

  xlsx() {
    this.api.download('/api/export/repository.xlsx' + (this.status ? '?status=' + this.status : ''), 'harit-gyan-kosh.xlsx');
  }
}

export const SECTIONS = [
  { key: 'background', label: 'Background and Context', min: 300, max: 350, hint: 'Site/activity context, need, location, and key issue' },
  { key: 'intervention', label: 'Activity/Intervention Undertaken', min: 400, max: 500, hint: 'Intervention, approach, activities, stakeholders, and timeline' },
  { key: 'achievements', label: 'Key Achievements/Results', min: 400, max: 500, hint: 'Outputs, measurable achievements, and changes observed' },
  { key: 'impact', label: 'Impact/Significance', min: 100, max: 200, hint: 'Ecological, social, institutional, or landscape-level significance' },
  { key: 'challenges', label: 'Challenges Addressed', min: 200, max: 250, hint: 'Challenges and measures taken' },
  { key: 'bestPractices', label: 'Best Practices, Innovation & Lessons Learnt', min: 350, max: 400, hint: 'Innovation, good practices, replication/scaling, and lessons' },
  { key: 'benefits', label: 'Community/Ecological Benefits', min: 300, max: 400, hint: 'Benefits to forests, wildlife, biodiversity, communities, and livelihoods' },
  { key: 'wayForward', label: 'Way Forward', min: 200, max: 400, hint: 'Sustainability, continuation, replication/scaling, and next steps' },
];

export const CONTRIB_GROUPS = [
  { value: 'FOREST_GUARD', label: 'Forest Guard / Foresters', org: 'Organisation' },
  { value: 'RO_ACF', label: 'Range Officer (RO) / Assistant Conservator of Forests (ACF)', org: 'Organisation' },
  { value: 'DFO', label: 'Divisional Forest Officer (DFO)', org: 'Organisation' },
  { value: 'COMMUNITY', label: 'Local & Indigenous Community Members', org: 'Organisation / Gram Panchayat' },
  { value: 'OTHER', label: 'Other Personnel / Institutions', org: 'Organisation / Gram Panchayat' },
];

const LEGACY_GROUP: Record<string, string> = { FIELD: 'FOREST_GUARD', SUPERVISORY: 'DFO', INSTITUTION: 'OTHER' };

export function wordCount(t?: string | null) {
  return (t || '').trim().split(/\s+/).filter(Boolean).length;
}

interface CatQuarter { value: string; label: string; months: string; theme: string; intro: string; areas: { code: string; title: string; items: string[] }[] }
interface Catalog {
  categories: { value: string; label: string; activities: string[] }[];
  quarters: CatQuarter[];
  schemes: string[];
  schemesSource: string;
  currentQuarter: string;
  currentFinYear: string;
}

@Component({
  selector: 'app-content-edit',
  imports: [IconComponent, FormsModule, MediaPickerComponent, HindiTypeDirective, TPipe, NgTemplateOutlet, LocationPickerComponent, WordCountComponent, MaxWordsDirective],
  template: `
    <div class="page-head"><div><h2>{{ (id ? 'form.editTitle' : 'form.newTitle') | t }} — Harit GyaanKosh</h2>
      <p class="muted small">{{ 'form.intro' | t }}</p></div></div>

    <div class="card">
    <div class=lang-bar>
      <label>{{ 'form.contentLanguage' | t }}<select [(ngModel)]="c.language"><option value="en">English</option><option value="hi">हिंदी (Hindi)</option></select></label>
      @if (c.language === 'hi') { <span class="small muted">Hindi typing: <b>harit van</b> + space → <b>हरित वन</b> @if (lang.status()?.transliteration) { (Bhashini) } </span> }
      <span class="spacer"></span>
      @if (c.language !== 'hi') {
        <button class="btn" (click)="toHindi()" [disabled]="busy()"><app-icon name="globe" /> {{ 'form.toHindi' | t }}</button>
      } 
        </div>
      <div class="submission-notice">
  <h4>Instructions</h4>
  <ol>
    <li>
      While submitting this section, the author must take adequate
      precautions to ensure that the write-up is not prepared using
      Artificial Intelligence (AI) support.
    </li>
    <li>
      This section will be integrated with BHASHINI software to enable
      authors to submit their stories in various Indian languages.
    </li>
  </ol>
</div>
    </div>
    


    <!-- Step 1: what is the story about -->
    <div class="card">
      <h3><span class="step">1</span> {{ 'form.step1' | t }}</h3>
      <div class="seg" role="radiogroup">
        <button type="button" [class.on]="kind() === 'ACT'" (click)="setKind('ACT')"><app-icon name="leaf" /> {{ 'form.activities' | t }}</button>
        <button type="button" [class.on]="kind() === 'SCHEME'" (click)="setKind('SCHEME')"><app-icon name="landmark" /> {{ 'form.scheme' | t }}</button>
      </div>
      <div class="grid-form">
        @if (kind() === 'ACT') {
          <label>{{ 'form.category' | t }} *<select [(ngModel)]="c.category" (ngModelChange)="c.activityName = null">
            <option [ngValue]="null">— {{ 'form.select' | t }} —</option>
            @for (x of categories(); track x.value; let i = $index) { <option [value]="x.value">{{ 'ABCDEFGH'[i] }}. {{ 'cat.' + x.value | t: x.label }}</option> }</select></label>
          <label>{{ 'form.activity' | t }} *<select [(ngModel)]="c.activityName" [disabled]="!c.category">
            <option [ngValue]="null">— {{ 'form.select' | t }} —</option>
            @for (a of activities(); track a; let i = $index) { <option [value]="a">{{ i + 1 }}. {{ a }}</option> }</select></label>
        } @else {
          <label class="wide">{{ 'form.schemeName' | t }} *<select [(ngModel)]="c.schemeName">
            <option [ngValue]="null">— {{ 'form.select' | t }} —</option>
            @for (s of schemes(); track s) { <option [value]="s">{{ s }}</option> }</select>
            @if (!(cat()?.schemes || []).length) { <small class="muted">{{ 'form.noSchemes' | t: 'No scheme registered yet. National adds schemes in Agencies → Scheme Creation.' }}</small> }</label>
        }
      </div>
    </div>

    <!-- Step 2: quarter, theme, area, sub-activity -->
    <div class="card">
      <h3><span class="step">2</span> {{ 'form.step2' | t }}</h3>
      <div class="grid-form">
        <label>{{ 'form.quarter' | t }} <select [(ngModel)]="c.quarter" (ngModelChange)="onQuarter()">
          @for (q of cat()?.quarters || []; track q.value) { <option [value]="q.value">{{ q.label }}</option> }</select></label>
        <label>{{ 'form.finYear' | t }}<select [(ngModel)]="c.finYear">@for (y of years; track y) { <option [value]="y">{{ y }}</option> }</select></label>
        <div class="wide theme-box">
          <span class="small muted">{{ 'form.theme' | t }} ({{ 'form.auto' | t }})</span>
          <div class="theme"><app-icon name="sparkles" /> {{ quarter()?.theme || c.theme }}</div>
          @if (quarter()?.intro) {
            <details><summary class="small">{{ 'form.guidance' | t }}</summary><p class="small muted pre">{{ quarter()!.intro }}</p></details>
          }
        </div>
        <label class="wide">{{ 'form.area' | t }}<select [(ngModel)]="c.activityArea" (ngModelChange)="c.subActivity = null">
          <option [ngValue]="null">— {{ 'form.select' | t }} —</option>
          @for (a of quarter()?.areas || []; track a.code) { <option [value]="a.code + '. ' + a.title">{{ a.code }}. {{ a.title }}</option> }</select></label>
        <label class="wide">{{ 'form.subActivity' | t }}<select [(ngModel)]="c.subActivity" [disabled]="!c.activityArea">
          <option [ngValue]="null">— {{ 'form.select' | t }} —</option>
          @for (s of subActivities(); track s) { <option [value]="s">{{ s }}</option> }</select></label>
      </div>
    </div>

    <!-- Step 3: basic details -->
    <div class="card">
      <h3><span class="step">3</span> {{ 'form.step3' | t }}</h3>
      <div class="grid-form">
        <label class="wide">{{ 'form.title' | t }} *<div class="with-ai"><input [(ngModel)]="c.title" [maxWords]="L.TITLE" maxlength="300" [appHindi]="c.language === 'hi'" /><button class="btn sm" (click)="assist('headline')" [title]="'form.aiHeadline' | t"><app-icon name="sparkles" /></button></div><app-wc [text]="c.title" [max]="L.TITLE" /></label>
        @if (isEditor()) {
          <label>{{ 'form.component' | t }}<select [(ngModel)]="c.component"><option [ngValue]="null">{{ 'form.componentAuto' | t }}</option>@for (x of comps; track x.value) { <option [value]="x.value">{{ x.label }}</option> }</select></label>
        }
        <app-location-picker [(stateName)]="c.stateName" [(circleName)]="c.circleName" [(divisionName)]="c.divisionName" [lockState]="auth.role() === 'DFO' || auth.role() === 'STATE_REVIEWER'" />

        <label>{{ 'form.site' | t }}<input [(ngModel)]="c.siteName" [maxWords]="L.SITE" [appHindi]="c.language === 'hi'" /><app-wc [text]="c.siteName" [max]="L.SITE" /></label>
        <label>{{ 'form.tags' | t }}<input [(ngModel)]="c.tags" [maxWords]="L.TAGS" placeholder="mangrove, ANR, women SHG" /><app-wc [text]="c.tags" [max]="L.TAGS" /></label>
        <label class="ck"><input type="checkbox" [(ngModel)]="c.podcastNominated" /> {{ 'form.podcast' | t }}</label>
      </div>
      @if (aiOut()?.key === 'title') { <ng-container *ngTemplateOutlet="aiBox" /> }
    </div>

    <!-- Step 4: story sections with word limits -->
    <div class="card">
      <h3><span class="step">4</span> {{ 'form.step4' | t }}</h3>
      <p class="small muted">{{ 'form.sectionsHint' | t }}</p>
      @for (s of sections; track s.key; let i = $index) {
        <div class="sec">
          <div class="sec-h">
            <b>{{ i + 1 }}. {{ 'sec.' + s.key | t: s.label }} @if (s.key === 'background') { * }</b>
            <span class="wc" [class]="'wc ' + wcClass(s)">{{ words(s.key) }} / {{ s.min }}–{{ s.max }} {{ 'form.words' | t }}</span>
            @if (words(s.key) > s.max) { <small class="over-msg" role="alert">{{ 'form.overLimit' | t: 'Word limit exceeded — please shorten by' }} {{ words(s.key) - s.max }}</small> }
          </div>
          <small class="muted">{{ 'hint.' + s.key | t: s.hint }}</small>
          <textarea [rows]="s.max > 300 ? 8 : 5" [(ngModel)]="c.sections[s.key]" [maxWords]="s.max" [appHindi]="c.language === 'hi'"></textarea>
          <div class="ai-row">
            <button class="btn sm" (click)="assist('improve', s.key)" [disabled]="!c.sections[s.key]"><app-icon name="sparkles" /> {{ 'form.aiImprove' | t }}</button>
          </div>
          @if (aiOut()?.key === s.key) { <ng-container *ngTemplateOutlet="aiBox" /> }
        </div>
      }
    </div>

    <ng-template #aiBox>
      <div class="ai-out"><b>{{ 'form.aiSuggestion' | t }}</b><p class="pre">{{ aiOut()!.result }}</p>
        <button class="btn sm primary" (click)="useAi()">{{ 'btn.useThis' | t }}</button> <button class="btn sm" (click)="aiOut.set(null)">{{ 'btn.dismiss' | t }}</button></div>
    </ng-template>

    <div class="card"><h3><span class="step">5</span> {{ 'form.media' | t }}</h3><p class="small muted">{{ 'form.mediaHint' | t }}</p>
      <app-media-picker [(value)]="c.media" [captions]="true" [accept]="mediaAccept" label="Add Photos / Videos / PDF / Documents" /></div>

    <div class="card"><h3><span class="step">6</span> {{ 'form.contributors' | t }}</h3>
      <p class="small muted">{{ 'form.contribHint' | t }}</p>
      @for (g of groups; track g.value) {
        <div class="cg">
          <div class="cg-h"><b>{{ 'cg.' + g.value | t: g.label }}</b>
            <button class="btn sm" (click)="addContributor(g.value)"><app-icon name="plus" /> {{ 'btn.add' | t }}</button></div>
          @for (p of ofGroup(g.value); track p) {
            <div class="contrib">
              <label>{{ 'cf.name' | t }} *<input [(ngModel)]="p.name" /></label>
              <label>{{ 'cf.designation' | t }}<input [(ngModel)]="p.designation" /></label>
              <label>{{ (g.value === 'COMMUNITY' || g.value === 'OTHER' ? 'cf.orgGp' : 'cf.organisation') | t: g.org }}<input [(ngModel)]="p.organisation" /></label>
              <label>{{ 'cf.role' | t }}<input [(ngModel)]="p.role" /></label>
              <label>{{ 'cf.contact' | t }}<input [(ngModel)]="p.contact" placeholder="Phone / e-mail" /></label>
              <label class="wide">{{ 'cf.contribution' | t }}<textarea rows="2" [(ngModel)]="p.contribution" [maxWords]="L.CONTRIBUTION"></textarea><app-wc [text]="p.contribution" [max]="L.CONTRIBUTION" /></label>
              <button class="btn sm danger rm" (click)="removeContributor(p)" [title]="'btn.remove' | t"><app-icon name="x" /></button>
            </div>
          } @empty { <p class="small muted none">{{ 'form.noContrib' | t }}</p> }
        </div>
      }
    </div>

  <div class="card decl">

  <label class="ck" style="align-items: flex-start; gap: 10px;">

    <input
      type="checkbox"
      [(ngModel)]="c.declarationAccepted"
      style="margin-top: 5px;"
    />

    <div>
      <strong>I hereby declare that:</strong>

      <ul style="margin: 10px 0 0; padding-left: 20px; line-height: 1.8;">

        <li>
          The information submitted is accurate, authentic, and
          duly approved for submission/publication.
        </li>

        <li>
          Photographs, videos, documents, and other supporting
          materials are authentic.
        </li>

        <li>
          Necessary permissions/consent have been obtained,
          wherever applicable.
        </li>

        <li>
          Submitted information and materials may be used by
          National CAMPA for documentation, communication,
          knowledge management, repository, and publication purposes.
        </li>

      </ul>
    </div>

  </label>

</div>

    <div class="savebar">
      <button class="btn" (click)="save()" [disabled]="busy() || overFields().length > 0"><app-icon name="save" /> {{ 'btn.saveDraft' | t }}</button>
      <button class="btn primary" (click)="save(true)" [disabled]="busy() || !c.declarationAccepted || overFields().length > 0"><app-icon name="send" /> {{ 'btn.submit' | t }}</button>
      @if (overFields(); as over) { @if (over.length) {
        <span class="over-note" role="alert">{{ over.length }} {{ 'err.wordLimitFields' | t }}</span>
      } }
      <span class="spacer"></span>
      @if (id) { <button class="btn danger" (click)="remove()">{{ 'btn.delete' | t }}</button> }
    </div>
  `,
  styles: [`
    .grid-form { display:grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap:.8rem }
    .grid-form label, .card > label, .contrib label { display:flex; flex-direction:column; gap:.25rem; font-size:.85rem; font-weight:600 }
    .wide { grid-column: 1 / -1 } .with-ai { display:flex; gap:.3rem; align-items:flex-start } .with-ai > :first-child { flex:1 }
    .ai-row { display:flex; gap:.3rem; flex-wrap:wrap; margin-top:.3rem }
    .ai-out { background: color-mix(in srgb, #8e24aa 10%, var(--card)); border-radius:8px; padding:.6rem; margin-top:.5rem } .pre { white-space:pre-wrap; font-size:.88rem }
    .ck { flex-direction:row !important; align-items:flex-start; gap:.5rem !important; font-weight:400 !important } .ck input { width:auto; margin-top:.2rem }
    h3 { margin-top:0; font-size:1rem; color:var(--brand); display:flex; align-items:center; gap:.5rem }
    .step { display:inline-grid; place-items:center; width:1.6rem; height:1.6rem; border-radius:50%; background:var(--brand); color:#fff; font-size:.8rem; flex:none }
    .seg { display:inline-flex; border:1px solid var(--line); border-radius:10px; overflow:hidden; margin-bottom:.8rem; flex-wrap:wrap }
    .seg button { background:transparent; border:0; padding:.55rem 1rem; display:flex; gap:.4rem; align-items:center; cursor:pointer; color:inherit; font:inherit }
    .seg button.on { background:var(--brand); color:#fff }
    .theme-box { display:flex; flex-direction:column; gap:.3rem }
    .theme { display:inline-flex; align-self:flex-start; gap:.4rem; align-items:center; background: color-mix(in srgb, #ef6c00 14%, var(--card)); color:#e65100; padding:.35rem .8rem; border-radius:6px; font-weight:700 }
    :host-context([data-theme='dark']) .theme { color:#ffb74d }
    .sec { border-top:1px solid var(--line); padding:.8rem 0 } .sec:first-of-type { border-top:0 }
    .sec-h { display:flex; justify-content:space-between; gap:.5rem; flex-wrap:wrap; align-items:baseline }
    .sec textarea { width:100%; margin-top:.35rem }
    .wc { font-size:.78rem; font-weight:700; padding:.1rem .5rem; border-radius:10px; white-space:nowrap }
    .wc.low { background: color-mix(in srgb, #f9a825 22%, var(--card)); color:#8d6e00 } .wc.ok { background: color-mix(in srgb, #2e7d32 18%, var(--card)); color:#2e7d32 }
    .over-msg { display:block; width:100%; color:#c62828; font-weight:600; font-size:.78rem }
    .wc.over { background: color-mix(in srgb, #c62828 18%, var(--card)); color:#c62828 } .wc.empty { color:var(--muted) }
    :host-context([data-theme='dark']) .wc.low { color:#ffd54f } :host-context([data-theme='dark']) .wc.ok { color:#81c784 } :host-context([data-theme='dark']) .wc.over { color:#ef9a9a }
    .cg { border:1px solid var(--line); border-radius:10px; padding:.6rem; margin-bottom:.6rem }
    .cg-h { display:flex; justify-content:space-between; align-items:center; gap:.5rem; margin-bottom:.4rem }
    .contrib { position:relative; display:grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap:.5rem; padding:.6rem 2.6rem .6rem .6rem; border-radius:8px; background: color-mix(in srgb, var(--brand) 5%, var(--card)); margin-bottom:.5rem }
    .contrib .rm { position:absolute; top:.5rem; right:.5rem } .none { margin:.2rem 0 }
    .decl { background: color-mix(in srgb, #fbc02d 12%, var(--card)) }
    .lang-bar { display:flex; align-items:flex-end; gap:.8rem; flex-wrap:wrap } .lang-bar label { display:flex; flex-direction:column; gap:.25rem; font-size:.85rem; font-weight:600 }
    .lang-bar .spacer { flex:1 }
    .over-note { color:var(--danger, #b42318); font-size:.82rem; font-weight:600; align-self:center }
    .savebar { position:sticky; bottom:0; background:var(--card); padding:.6rem; display:flex; gap:.5rem; border-top:1px solid var(--line); z-index:5;
      padding-bottom: calc(.6rem + env(safe-area-inset-bottom, 0px)) }
      .submission-notice {
  background: #f0f8f1;
  border: 1px solid #c8e6c9;
  border-left: 4px solid #2e7d32;
  border-radius: 8px;
  padding: 16px 20px;
  margin: 16px 0;

  h4 {
    color: #1b5e20;
    font-size: 16px;
    font-weight: 700;
    margin: 0 0 12px;
  }

  ol {
    margin: 0;
    padding-left: 22px;

    li {
      color: #37474f;
      font-size: 14px;
      line-height: 1.7;
      margin-bottom: 10px;
      padding-left: 5px;

      &::marker {
        color: #2e7d32;
        font-weight: 700;
      }

      &:last-child {
        margin-bottom: 0;
      }
    }
  }
}
  `],
})
export class ContentEditComponent implements OnInit {
  auth = inject(AuthService);
  private api = inject(ApiService);
  private toast = inject(ToastService);
  private dialog = inject(DialogService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private i18n = inject(I18nService);
  lang = inject(LangService);
  id: number | null = null;
  busy = signal(false);
  cat = signal<Catalog | null>(null);
  kind = signal<'ACT' | 'SCHEME'>('ACT');
  aiOut = signal<{ task: string; key: string; result: string } | null>(null);
  comps = NEWS_COMPONENTS;
  years = FIN_YEARS;
  L = WORD_LIMITS;
  sections = SECTIONS;
  groups = CONTRIB_GROUPS;
  mediaAccept = 'image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.csv,.ppt,.pptx,.kml,.kmz,.zip,.mp3,.m4a,.wav';
  c: any = { sections: {}, contributors: [], media: [] };

  isEditor = computed(() => this.auth.has('EDITORIAL', 'CEO', 'NATIONAL_ADMIN'));

  quarter() {
    return this.cat()?.quarters.find((q) => q.value === this.c.quarter) || null;
  }

  /** National CAMPA Activities / National Institutions are reserved for national users and institutions. */
  categories() {
    const all = (this.cat()?.categories || []) as (Catalog['categories'][number] & { nationalOnly?: boolean })[];
    const national = NATIONAL.includes(this.auth.role()!) || this.auth.role() === 'INSTITUTION';
    return all.filter((x) => national || !x.nationalOnly || x.value === this.c.category);
  }

  activities() {
    return this.cat()?.categories.find((x) => x.value === this.c.category)?.activities || [];
  }

  schemes() {
    const l = this.cat()?.schemes || [];
    return this.c.schemeName && !l.includes(this.c.schemeName) ? [this.c.schemeName, ...l] : l;
  }

  subActivities() {
    const code = (this.c.activityArea || '').split('.')[0];
    const items = this.quarter()?.areas.find((a) => a.code === code)?.items || [];
    return this.c.subActivity && !items.includes(this.c.subActivity) ? [this.c.subActivity, ...items] : items;
  }

  async ngOnInit() {
    const me = this.auth.user()!;
    this.lang.loadStatus();
    const catalog = await this.api.get<Catalog>('/api/catalog').catch(() => null);
    const p = this.route.snapshot.paramMap.get('id');
    if (p && p !== 'new') {
      this.id = +p;
      const c = await this.api.get<ContentItem>(`/api/content/${this.id}`);
      const sections: Record<string, string> = { ...(c.sections || {}) };
      // Older entries were free text: carry them into the new sections so nothing is lost.
      if (!c.sections) {
        sections['background'] = [c.summary, c.body].filter(Boolean).join('\n\n');
        if (c.achievements) sections['achievements'] = c.achievements;
        if (c.outcomes) sections['impact'] = c.outcomes;
      }
      const contributors = (c.contributors || []).map((x) => ({ ...x, group: LEGACY_GROUP[x.group] || x.group || 'OTHER' }));
      this.c = { ...c, sections, contributors, media: c.media || [], dataTable: c.dataTable || null, language: c.language || 'en' };
      this.kind.set(c.category === 'SCHEME' ? 'SCHEME' : 'ACT');
    } else {
      this.c = {
        title: '', component: null, category: null, activityName: null, schemeName: null,
        quarter: catalog?.currentQuarter || 'Q1', finYear: catalog?.currentFinYear || FIN_YEARS[0], theme: null,
        activityArea: null, subActivity: null, sections: {},
        stateName: me.stateName ?? null, divisionName: me.divisionName ?? '', siteName: '', media: [], dataTable: null,
        contributors: me.role === 'DFO'
          ? [{ group: 'DFO', name: me.fullName, designation: me.designation || 'Divisional Forest Officer', organisation: me.organisation || me.divisionName || '', role: '', contact: me.email || '', contribution: '' }]
          : [],
        declarationAccepted: false, podcastNominated: false, language: 'en',
      };
    }
    this.cat.set(catalog);
    this.onQuarter(false);
  }

  setKind(k: 'ACT' | 'SCHEME') {
    if (this.kind() === k) return;
    this.kind.set(k);
    this.c.category = k === 'SCHEME' ? 'SCHEME' : null;
    this.c.activityName = null;
    this.c.schemeName = null;
  }

  onQuarter(reset = true) {
    const q = this.quarter();
    if (q) this.c.theme = q.theme;
    if (reset) {
      this.c.activityArea = null;
      this.c.subActivity = null;
    }
  }

  words(key: string) {
    return wordCount(this.c.sections?.[key]);
  }

  wcClass(s: { key: string; min: number; max: number }) {
    const n = this.words(s.key);
    return n === 0 ? 'empty' : n < s.min ? 'low' : n > s.max ? 'over' : 'ok';
  }

  ofGroup(g: string) {
    return (this.c.contributors || []).filter((p: Contributor) => p.group === g);
  }

  addContributor(group: string) {
    this.c.contributors = [...this.c.contributors, { group, name: '', designation: '', organisation: '', role: '', contact: '', contribution: '' }];
  }

  removeContributor(p: Contributor) {
    this.c.contributors = this.c.contributors.filter((x: Contributor) => x !== p);
  }

  /** Bhashini: translate title, site and every story section to Hindi in one call. */
  async toHindi() {
    const keys = ['title', 'siteName'];
    const secKeys = SECTIONS.map((s) => s.key);
    this.busy.set(true);
    try {
      const r = await this.lang.translate([...keys.map((k) => this.c[k] || null), ...secKeys.map((k) => this.c.sections[k] || null)], 'hi', this.c.language || 'en');
      keys.forEach((k, i) => { if (r.texts[i]) this.c[k] = r.texts[i]; });
      secKeys.forEach((k, i) => { if (r.texts[keys.length + i]) this.c.sections[k] = r.texts[keys.length + i]; });
      this.c.language = 'hi';
      this.toast.ok(`हिंदी में अनुवाद हो गया (${r.engine}) — please review before saving`);
    } catch (e) {
      this.toast.err(errorMessage(e));
    } finally {
      this.busy.set(false);
    }
  }

  async assist(task: string, key = 'title') {
    const text = key === 'title' ? SECTIONS.map((s) => this.c.sections[s.key]).filter(Boolean).join('\n\n') : this.c.sections[key];
    try {
      const r = await this.api.post<any>('/api/content/ai-assist', { task, title: this.c.title, text });
      if (this.isEditor() && !this.c.component && r.component) this.c.component = r.component;
      this.aiOut.set({ task, key, result: r.result });
    } catch (e) {
      this.toast.err(errorMessage(e));
    }
  }

  useAi() {
    const o = this.aiOut()!;
    if (o.key === 'title') this.c.title = truncateWords(o.result.replace(/^"|"$/g, ''), WORD_LIMITS.TITLE);
    else this.c.sections[o.key] = truncateWords(o.result, SECTIONS.find((s) => s.key === o.key)?.max ?? 1000);
    this.aiOut.set(null);
  }

  /** Fields currently above their word limit (only possible for text saved before limits were enforced). */
  overFields(): string[] {
    if (!this.c) return [];
    const t = (k: string, f: string) => this.i18n.t(k, f);
    return overLimits([
      { label: t('form.title', 'Title'), text: this.c.title, max: WORD_LIMITS.TITLE },
      { label: t('form.site', 'Site'), text: this.c.siteName, max: WORD_LIMITS.SITE },
      { label: t('form.tags', 'Tags'), text: this.c.tags, max: WORD_LIMITS.TAGS },
      ...SECTIONS.map((s) => ({ label: t('sec.' + s.key, s.label), text: this.c.sections?.[s.key], max: s.max })),
      ...(this.c.contributors || []).map((p: Contributor) => ({ label: t('cf.contribution', 'Contribution') + (p.name ? ' (' + p.name + ')' : ''), text: p.contribution, max: WORD_LIMITS.CONTRIBUTION })),
    ]);
  }

  async save(submit = false) {
    const t = (k: string, f: string) => this.i18n.t(k, f);
    if (!this.c.title?.trim()) return this.toast.err(t('err.title', 'Title is required'));
    if (this.overFields().length) {
      document.querySelector('.wc.over')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (submit) {
      if (this.kind() === 'ACT' && !(this.c.category && this.c.activityName)) return this.toast.err(t('err.activity', 'Select the activity category and activity'));
      if (this.kind() === 'SCHEME' && !this.c.schemeName) return this.toast.err(t('err.scheme', 'Select the National Scheme'));
      if (!this.c.sections.background?.trim()) return this.toast.err(t('err.background', 'Background and Context is required'));
    }
    this.busy.set(true);
    try {
      const body = { ...this.c, contributors: (this.c.contributors || []).filter((p: Contributor) => p.name?.trim()) };
      if (!this.isEditor()) delete body.component;
      const saved = this.id ? await this.api.put<ContentItem>(`/api/content/${this.id}`, body) : await this.api.post<ContentItem>('/api/content', body);
      this.id = saved.id;
      if (submit) {
        const s = await this.api.post<ContentItem>(`/api/content/${saved.id}/submit`);
        this.toast.ok(s.status === 'APPROVED' ? t('ok.published', 'Published to the repository') : t('ok.submitted', 'Submitted for review — the reviewer has been notified'));
      } else this.toast.ok(t('ok.draft', 'Draft saved'));
      this.router.navigate(['/repository', saved.id]);
    } catch (e) {
      this.toast.err(errorMessage(e));
    } finally {
      this.busy.set(false);
    }
  }

  async remove() {
    const t = (k: string, f: string) => this.i18n.t(k, f);
    if (!(await this.dialog.confirm({ title: t('form.confirmDelete', 'Delete this submission?'), message: t('form.confirmDeleteMsg', 'This cannot be undone.'), kind: 'danger', okText: t('common.delete', 'Delete'), cancelText: t('common.cancel', 'Cancel') }))) return;
    try {
      await this.api.delete(`/api/content/${this.id}`);
      this.router.navigate(['/repository']);
    } catch (e) {
      this.toast.err(errorMessage(e));
    }
  }
}

@Component({
  selector: 'app-content-view',
  imports: [IconComponent, FormsModule, DatePipe, RouterLink, MediaPickerComponent, TPipe, AuditTrailComponent, WordCountComponent, MaxWordsDirective],
  template: `
    @if (c(); as c) {
      <div class="page-head">
        <div><h2>{{ c.title }} <span class="badge" [class]="'badge s-' + c.status">{{ c.status }}</span></h2>
          <p class="muted small">@if (isEditor() && c.componentLabel) { {{ c.componentLabel }} · } {{ c.quarter }} {{ c.finYear }} · {{ c.stateName }}@if (c.divisionName) {, {{ c.divisionName }}} · by {{ c.submittedByName }}
            @if (c.submittedAt) { on {{ c.submittedAt | date: 'dd MMM yyyy' }} } · review: {{ c.reviewChannel === 'STATE' ? 'State CAMPA' : c.reviewChannel === 'NATIONAL_IT' ? 'NCAMPA IT & Social Media Cell' : c.reviewChannel === 'EDITORIAL' ? 'National Editorial Team' : 'Auto' }}</p></div>
        <div class="actions no-print">
          @if (canEdit()) { <a class="btn" [routerLink]="['/repository', c.id, 'edit']"><app-icon name="edit" /> {{ 'btn.edit' | t }}</a> }
          @if (canEdit() && (c.status === 'DRAFT' || c.status === 'RETURNED')) { <button class="btn primary" (click)="submit()"><app-icon name="send" /> {{ 'btn.submit' | t }}</button> }
          <button class="btn" (click)="pdf()"><app-icon name="pdf" /> PDF</button><button class="btn" (click)="print()"><app-icon name="print" /> {{ 'btn.print' | t }}</button>
        </div>
      </div>
      @if (c.reviewComment) { <div class="alert" [class.err]="c.status !== 'APPROVED'"><b>Reviewer ({{ c.reviewedByName }}):</b> {{ c.reviewComment }}</div> }
      <div class="card story">
        <div class="meta">
          @if (c.category === 'SCHEME') { <div><span>{{ 'form.scheme' | t }}</span><b>{{ c.schemeName }}</b></div> }
          @else if (c.activityName) { <div><span>{{ 'cat.' + c.category | t: c.category || '' }}</span><b>{{ c.activityName }}</b></div> }
          @if (c.theme) { <div><span>{{ 'form.theme' | t }}</span><b class="theme">{{ c.theme }}</b></div> }
          @if (c.activityArea) { <div><span>{{ 'form.area' | t }}</span><b>{{ c.activityArea }}</b></div> }
          @if (c.subActivity) { <div><span>{{ 'form.subActivity' | t }}</span><b>{{ c.subActivity }}</b></div> }
          @if (c.siteName) { <div><span>{{ 'form.site' | t }}</span><b>{{ c.siteName }}</b></div> }
        </div>
        @if (c.media.length) { <app-media-picker [value]="c.media" [readonly]="true" /> }
        @if (c.sections) {
          @for (s of sections; track s.key) {
            @if (c.sections[s.key]) { <h3>{{ 'sec.' + s.key | t: s.label }}</h3><p class="pre">{{ c.sections[s.key] }}</p> }
          }
        } @else {
          <p class="lead">{{ c.summary }}</p>
          @if (c.body) { <h3>Story</h3><p class="pre">{{ c.body }}</p> }
          @if (c.achievements) { <h3>Key Achievements</h3><p class="pre">{{ c.achievements }}</p> }
          @if (c.outcomes) { <h3>Outcomes</h3><p class="pre">{{ c.outcomes }}</p> }
        }
        @if (c.dataTable?.columns?.length) {
          <h3>Data</h3><div class="tbl"><table class="table compact"><thead><tr>@for (h of c.dataTable!.columns; track $index) { <th>{{ h }}</th> }</tr></thead>
            <tbody>@for (r of c.dataTable!.rows; track $index) { <tr>@for (v of r; track $index) { <td>{{ v }}</td> }</tr> }</tbody></table></div>
        }
        @if (c.contributors.length) {
          <h3>{{ 'form.contributors' | t }}</h3>
          @for (g of groupsOf(c); track g.value) {
            <h4>{{ 'cg.' + g.value | t: g.label }}</h4>
            <div class="tbl"><table class="table compact"><thead><tr><th>{{ 'cf.name' | t }}</th><th>{{ 'cf.designation' | t }}</th><th>{{ 'cf.organisation' | t }}</th><th>{{ 'cf.role' | t }}</th><th>{{ 'cf.contact' | t }}</th><th>{{ 'cf.contribution' | t }}</th></tr></thead>
              <tbody>@for (p of g.people; track $index) { <tr><td><b>{{ p.name }}</b></td><td>{{ p.designation }}</td><td>{{ p.organisation }}</td><td>{{ p.role }}</td><td>{{ p.contact }}</td><td>{{ p.contribution }}</td></tr> }</tbody></table></div>
          }
        }
      </div>
      @if (reviewable()) {
        <div class="card no-print"><h3>{{ 'repo.review' | t }}</h3>
          <textarea rows="2" [(ngModel)]="comment" [maxWords]="L.REVIEW_COMMENT" placeholder="Comments (required to return / reject)"></textarea><app-wc [text]="comment" [max]="L.REVIEW_COMMENT" />
          <div class="row-actions"><button class="btn primary" (click)="review('APPROVE')"><app-icon name="check-circle" /> {{ 'btn.approve' | t }}</button>
            <button class="btn" (click)="review('RETURN')"><app-icon name="undo" /> {{ 'btn.return' | t }}</button><button class="btn danger" (click)="review('REJECT')"><app-icon name="x" /> {{ 'btn.reject' | t }}</button></div>
        </div>
      }
      <app-audit-trail class="no-print" type="CONTENT" [entityId]="c.id" [refresh]="trailTick()" />
    }
  `,
  styles: [`
    .story h3 { font-size:.95rem; color:var(--brand); margin:1rem 0 .3rem } .story h4 { font-size:.85rem; margin:.7rem 0 .3rem }
    .lead { font-size:1.05rem; font-weight:500 } .pre { white-space:pre-wrap }
    .meta { display:grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap:.5rem .9rem; margin-bottom:.8rem }
    .meta div { display:flex; flex-direction:column; gap:.1rem } .meta span { font-size:.72rem; text-transform:uppercase; letter-spacing:.03em; color:var(--muted) }
    .theme { color:#e65100 } :host-context([data-theme='dark']) .theme { color:#ffb74d }
    .tbl { overflow-x:auto } textarea { width:100% } .row-actions { display:flex; gap:.5rem; flex-wrap:wrap; margin-top:.5rem }
  `],
})
export class ContentViewComponent implements OnInit {
  auth = inject(AuthService);
  private api = inject(ApiService);
  private toast = inject(ToastService);
  private route = inject(ActivatedRoute);
  c = signal<ContentItem | null>(null);
  comment = '';
  L = WORD_LIMITS;
  sections = SECTIONS;
  trailTick = signal(0);

  canEdit = computed(() => {
    const c = this.c();
    if (!c) return false;
    const owner = c.submittedById === this.auth.user()?.id;
    return (owner && ['DRAFT', 'RETURNED'].includes(c.status)) || this.auth.has('NATIONAL_ADMIN', 'EDITORIAL');
  });
  reviewable = computed(() => !!this.c() && canReviewItem(this.auth, this.c()!));
  isEditor = computed(() => this.auth.has('EDITORIAL', 'CEO', 'NATIONAL_ADMIN'));

  async ngOnInit() {
    this.c.set(await this.api.get<ContentItem>(`/api/content/${this.route.snapshot.paramMap.get('id')}`));
  }

  groupsOf(c: ContentItem) {
    const people = c.contributors.map((p) => ({ ...p, group: LEGACY_GROUP[p.group] || p.group || 'OTHER' }));
    return CONTRIB_GROUPS.map((g) => ({ ...g, people: people.filter((p) => p.group === g.value) })).filter((g) => g.people.length);
  }

  async submit() {
    try {
      this.c.set(await this.api.post<ContentItem>(`/api/content/${this.c()!.id}/submit`));
      this.trailTick.update((n) => n + 1);
      this.toast.ok('Submitted');
    } catch (e) {
      this.toast.err(errorMessage(e));
    }
  }

  async review(action: string) {
    if (countWords(this.comment) > WORD_LIMITS.REVIEW_COMMENT) {
      this.toast.err(`Comments have ${countWords(this.comment)} words; the limit is ${WORD_LIMITS.REVIEW_COMMENT}. Please shorten them.`);
      return;
    }
    try {
      this.c.set(await this.api.post<ContentItem>(`/api/content/${this.c()!.id}/review`, { action, comment: this.comment }));
      this.trailTick.update((n) => n + 1);
      this.comment = '';
      this.toast.ok('Review recorded — contributor notified');
    } catch (e) {
      this.toast.err(errorMessage(e));
    }
  }

  pdf() {
    const c = this.c()!;
    const story = c.sections
      ? SECTIONS.filter((s) => c.sections![s.key]).map((s) => ({ k: s.label, v: c.sections![s.key] }))
      : [{ k: 'Summary', v: c.summary }, { k: 'Story', v: c.body }, { k: 'Achievements', v: c.achievements }, { k: 'Outcomes', v: c.outcomes }];
    const people = this.groupsOf(c).flatMap((g) => g.people.map((p) => ({ k: `Contributor — ${g.label}`, v: [p.name, p.designation, p.organisation, p.role, p.contact, p.contribution].filter(Boolean).join(' | ') })));
    const rows: any[] = [
      { k: 'Component', v: this.isEditor() ? c.componentLabel : null },
      { k: c.category === 'SCHEME' ? 'National Scheme' : 'Activity', v: c.category === 'SCHEME' ? c.schemeName : c.activityName },
      { k: 'Quarter / FY', v: `${c.quarter || ''} ${c.finYear || ''}` }, { k: 'Quarterly theme', v: c.theme },
      { k: 'Activity area', v: c.activityArea }, { k: 'Sub-activity', v: c.subActivity },
      { k: 'State / Division / Site', v: [c.stateName, c.divisionName, c.siteName].filter(Boolean).join(' / ') }, { k: 'Status', v: c.status }, { k: 'Submitted by', v: c.submittedByName },
      ...story, ...people,
    ].filter((r) => r.v);
    this.api.download('/api/export/pdf', `content-${c.id}.pdf`, { title: c.title, columns: [{ key: 'k', label: 'Field' }, { key: 'v', label: 'Details' }], rows, landscape: false })
      .catch((e) => this.toast.err(errorMessage(e)));
  }

  print() {
    window.print();
  }
}
