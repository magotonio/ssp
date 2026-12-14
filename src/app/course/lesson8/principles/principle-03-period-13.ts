import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { SspCard } from '../../../ssp/ssp-stack';
import { CardChip } from './card-chip';
import { PositionSlider } from './position-slider';
import { advanceSuit, cardAtPosition } from './principle-helpers';

@Component({
  selector: 'app-principle-03-period-13',
  imports: [CardChip, PositionSlider],
  template: `
    <p class="text-sm leading-relaxed text-slate-700">
      {{ i18n.t().lesson8.demos.p03.introBefore }}<strong>{{ i18n.t().lesson8.demos.p03.introStrong }}</strong>{{ i18n.t().lesson8.demos.p03.introAfter }}
    </p>

    <app-position-slider [(position)]="position" />

    <div
      class="p-3.5 rounded-[10px] bg-white border border-slate-200 flex flex-col gap-2"
      role="status"
      aria-live="polite"
    >
      <div class="flex flex-wrap items-center gap-2 text-sm text-slate-800">
        <app-card-chip [card]="card()" [showPosition]="true" />
        <span>+ 13 →</span>
        <app-card-chip [card]="later()" [showPosition]="true" />
      </div>
      <p class="text-[13px] text-slate-600">
        {{ detailText() }}
        @if (later().suit === expectedSuit()) {
          {{ i18n.t().lesson8.demos.p03.advancesOneSuit }}
        }
      </p>
    </div>
  `,
  host: { class: 'flex flex-col gap-4' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Principle03Period13 {
  protected readonly i18n = inject(I18nService);
  protected readonly position = signal<number>(1);

  protected readonly card = computed<SspCard>(() => cardAtPosition(this.position()));
  protected readonly later = computed<SspCard>(() => cardAtPosition(this.position() + 13));
  protected readonly expectedSuit = computed(() => advanceSuit(this.card().suit, 1));
  protected readonly detailText = computed<string>(() =>
    this.i18n.format(this.i18n.t().lesson8.demos.p03.detailTemplate, {
      rank: this.card().rank,
      fromSuit: this.i18n.suitName(this.card().suit),
      toSuit: this.i18n.suitName(this.later().suit),
    }),
  );
}
