import { Component, computed, input } from '@angular/core';

export interface BarDatum {
  label: string;
  value: number;
  color?: string;
}

/** Lightweight responsive CSS bar chart (no chart library needed, prints nicely). */
@Component({
  selector: 'app-bar-chart',
  template: `
    <div class="bars">
      @for (d of data(); track d.label) {
        <div class="row" [title]="d.label + ': ' + d.value">
          <span class="lbl">{{ d.label }}</span>
          <span class="track"><span class="fill" [style.width.%]="(d.value / max()) * 100" [style.background]="d.color || color()"></span></span>
          <span class="val">{{ d.value }}</span>
        </div>
      } @empty {
        <div class="muted">No data yet</div>
      }
    </div>
  `,
  styles: [`
    .bars { display:flex; flex-direction:column; gap:.35rem }
    .row { display:grid; grid-template-columns: minmax(80px, 40%) 1fr 3rem; gap:.5rem; align-items:center; font-size:.83rem }
    .lbl { overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
    .track { background:var(--line); border-radius:6px; height:12px; overflow:hidden }
    .fill { display:block; height:100%; border-radius:6px; transition: width .6s ease }
    .val { text-align:right; font-weight:600 }
  `],
})
export class BarChartComponent {
  data = input<BarDatum[]>([]);
  color = input('#2e7d32');
  max = computed(() => Math.max(1, ...this.data().map((d) => d.value)));
}

/** Donut chart via conic-gradient. */
@Component({
  selector: 'app-donut',
  template: `
    <div class="donut-wrap">
      <div class="donut" [style.background]="gradient()"><div class="hole"><b>{{ total() }}</b><small>{{ caption() }}</small></div></div>
      <ul class="legend">
        @for (d of data(); track d.label; let i = $index) {
          <li><i [style.background]="d.color || palette[i % palette.length]"></i>{{ d.label }} <b>{{ d.value }}</b></li>
        }
      </ul>
    </div>
  `,
  styles: [`
    .donut-wrap { display:flex; gap:1rem; align-items:center; flex-wrap:wrap }
    .donut { width:130px; height:130px; border-radius:50%; display:grid; place-items:center; flex:none }
    .hole { width:78px; height:78px; border-radius:50%; background:var(--card); display:flex; flex-direction:column; align-items:center; justify-content:center }
    .hole b { font-size:1.3rem } .hole small { font-size:.65rem; color:var(--muted) }
    .legend { list-style:none; margin:0; padding:0; font-size:.82rem; display:flex; flex-direction:column; gap:.2rem }
    .legend i { display:inline-block; width:10px; height:10px; border-radius:2px; margin-right:.4rem }
  `],
})
export class DonutComponent {
  data = input<BarDatum[]>([]);
  caption = input('total');
  palette = ['#2e7d32', '#f9a825', '#0277bd', '#c62828', '#6a1b9a', '#00838f', '#ef6c00', '#558b2f', '#4e342e', '#455a64'];
  total = computed(() => this.data().reduce((s, d) => s + d.value, 0));
  gradient = computed(() => {
    const t = this.total();
    if (!t) return 'conic-gradient(var(--line) 0 100%)';
    let acc = 0;
    const parts = this.data().map((d, i) => {
      const from = (acc / t) * 100;
      acc += d.value;
      return `${d.color || this.palette[i % this.palette.length]} ${from}% ${(acc / t) * 100}%`;
    });
    return `conic-gradient(${parts.join(',')})`;
  });
}
