import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { SspCard } from '../../../ssp/ssp-stack';
import { getInternalPosition } from '../../lesson6/internal-position-trainer';
import { CardChip } from './card-chip';
import { PositionSlider } from './position-slider';
import { cardAtPosition } from './principle-helpers';

@Component({
  selector: 'app-principle-11-three-sum',
  imports: [CardChip, PositionSlider],
  template: `
    <p class="text-sm leading-relaxed text-slate-700">
      {{ i18n.t().lesson8.demos.p11.introPart1 }}<strong>{{ i18n.t().lesson8.demos.p11.introStrong1 }}</strong>{{ i18n.t().lesson8.demos.p11.introPart2 }}<strong>{{ i18n.t().lesson8.demos.p11.introStrong2 }}</strong>{{ i18n.t().lesson8.demos.p11.introPart3 }}
    </p>

    <app-position-slider [label]="i18n.t().lesson8.demos.p11.sliderLabel" [(position)]="position" />

    <div
      class="p-3.5 rounded-[10px] bg-white border border-slate-200 flex flex-col gap-2"
      role="status"
      aria-live="polite"
    >
      <div class="flex flex-wrap items-center gap-2 text-sm text-slate-800">
        @for (card of trio(); track card.position) {
          <app-card-chip [card]="card" [showPosition]="true" />
        }
      </div>
      <code class="font-mono text-[13px] font-bold tabular-nums">
        {{ valuesText() }} = {{ sum() }} → {{ sum() }} − 14 = {{ result() }}
      </code>
      <p class="text-[13px] text-slate-600">
        {{ expectedBefore() }}<strong>{{ i18n.ordinal(expected()) }}</strong>
        @if (result() === expected()) {
          {{ i18n.t().lesson8.demos.p11.matches }}
        }
      </p>
    </div>
  `,
  host: { class: 'flex flex-col gap-4' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Principle11ThreeSum {
  protected readonly i18n = inject(I18nService);
  protected readonly position = signal<number>(1);

  protected readonly trio = computed<readonly SspCard[]>(() =>
    Array.from({ length: 3 }, (_, i) => cardAtPosition(this.position() + i)),
  );
  protected readonly sum = computed<number>(() =>
    this.trio().reduce((total, card) => total + card.value, 0),
  );
  protected readonly result = computed<number>(() => this.sum() - 14);
  protected readonly expected = computed<number>(() => getInternalPosition(this.trio()[0].value));
  protected readonly valuesText = computed<string>(() =>
    this.trio()
      .map((card) => card.value)
      .join(' + '),
  );
  protected readonly expectedBefore = computed<string>(() =>
    this.i18n.format(this.i18n.t().lesson8.demos.p11.expectedBefore, {
      rank: this.trio()[0].rank,
    }),
  );
}
