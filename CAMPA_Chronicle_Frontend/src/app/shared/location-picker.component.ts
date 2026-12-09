import { Component, OnInit, effect, inject, input, model, signal, untracked } from '@angular/core';
import { MasterCircle, MasterDivision, MasterService, MasterState } from '../core/master.service';

/**
 * State/UT → Circle → Division cascade backed by the PARIVESH master. Values are names (as stored on users and
 * repository items). Use `filter` mode for list filters ("All …" options) and form mode for data entry.
 */
@Component({
  selector: 'app-location-picker',
  host: { style: 'display: contents' },
  template: `
    <label [class.lp-f]="filter()"><span class="lp-t">State / UT</span>@if (required() && !filter()) { * }
      <select [value]="stateName() ?? ''" (change)="pickState($any($event.target).value)" [disabled]="lockState() || disabled()">
        <option value="">{{ filter() ? 'All States / UTs' : '— Select State / UT —' }}</option>
        @if (stateName() && !stateKnown()) { <option [value]="stateName()">{{ stateName() }}</option> }
        @for (s of states(); track s.id) { <option [value]="s.name" [selected]="s.name === stateName()">{{ s.name }}</option> }
      </select>
    </label>
    @if (showCircle()) {
      <label [class.lp-f]="filter()"><span class="lp-t">Circle</span>
        <select [value]="circleName() ?? ''" (change)="pickCircle($any($event.target).value)" [disabled]="!stateName() || disabled()">
          <option value="">{{ filter() ? 'All Circles' : '— Select Circle —' }}</option>
          @if (circleName() && !circleKnown()) { <option [value]="circleName()">{{ circleName() }}</option> }
          @for (c of circles(); track c.circleId) { <option [value]="c.name" [selected]="c.name === circleName()">{{ c.name }}</option> }
        </select>
      </label>
    }
    <label [class.lp-f]="filter()"><span class="lp-t">Division</span>@if (required() && !filter() && divisionRequired()) { * }
      <select [value]="divisionName() ?? ''" (change)="pickDivision($any($event.target).value)" [disabled]="!stateName() || disabled()">
        <option value="">{{ filter() ? 'All Divisions' : '— Select Division —' }}</option>
        @if (divisionName() && !divisionKnown()) { <option [value]="divisionName()">{{ divisionName() }}</option> }
        @for (d of divisions(); track d.divId + ':' + d.circleId) { <option [value]="d.name" [selected]="d.name === divisionName()">{{ d.name }}</option> }
      </select>
    </label>
  `,
  styles: [`
    label.lp-f { display:flex; flex:1 1 160px; max-width:240px; margin:0 }
    label.lp-f select { width:100%; font-size:15px }
    label.lp-f .lp-t { position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap }
  `],
})
export class LocationPickerComponent implements OnInit {
  private master = inject(MasterService);

  stateName = model<string | null | undefined>(null);
  circleName = model<string | null | undefined>(null);
  divisionName = model<string | null | undefined>(null);
  filter = input(false);
  lockState = input(false);
  showCircle = input(true);
  required = input(false);
  divisionRequired = input(false);
  disabled = input(false);

  states = signal<MasterState[]>([]);
  circles = signal<MasterCircle[]>([]);
  divisions = signal<MasterDivision[]>([]);
  private stateId: number | null = null;

  constructor() {
    effect(() => {
      const st = this.stateName();
      const ci = this.circleName();
      const ss = this.states();
      untracked(() => this.refresh(st, ci, ss));
    });
  }

  async ngOnInit() {
    try {
      this.states.set(await this.master.states());
    } catch {
      this.states.set([]);
    }
  }

  stateKnown = () => this.states().some((s) => s.name === this.stateName());
  circleKnown = () => this.circles().some((c) => c.name === this.circleName());
  divisionKnown = () => this.divisions().some((d) => d.name === this.divisionName());

  pickState(v: string) {
    this.stateName.set(v || null);
    this.circleName.set(null);
    this.divisionName.set(null);
  }

  pickCircle(v: string) {
    this.circleName.set(v || null);
    this.divisionName.set(null);
  }

  pickDivision(v: string) {
    this.divisionName.set(v || null);
    if (v && !this.circleName()) {
      const d = this.divisions().find((x) => x.name === v);
      const c = d && this.circles().find((x) => x.circleId === d.circleId);
      if (c) this.circleName.set(c.name);
    }
  }

  private async refresh(stateName: string | null | undefined, circleName: string | null | undefined, states: MasterState[]) {
    if (!states.length) return;
    const st = stateName ? states.find((s) => MasterService.key(s.name) === MasterService.key(stateName)) : undefined;
    if (!st) {
      this.stateId = null;
      this.circles.set([]);
      this.divisions.set([]);
      return;
    }
    if (st.name !== stateName) this.stateName.set(st.name);
    try {
      if (this.stateId !== st.id) {
        this.stateId = st.id;
        this.circles.set(await this.master.circles(st.id));
      }
      const c = circleName ? this.circles().find((x) => MasterService.key(x.name) === MasterService.key(circleName)) : undefined;
      const ds = await this.master.divisions(st.id, c?.circleId);
      if (this.stateId === st.id) this.divisions.set(this.unique(ds));
    } catch {
      this.divisions.set([]);
    }
  }

  private unique(ds: MasterDivision[]) {
    const seen = new Set<string>();
    return ds.filter((d) => !seen.has(d.name) && !!seen.add(d.name));
  }
}
