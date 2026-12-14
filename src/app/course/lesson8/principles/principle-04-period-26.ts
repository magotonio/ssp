import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { SspCard } from '../../../ssp/ssp-stack';
import { CardChip } from './card-chip';
import { PositionSlider } from './position-slider';
import { advanceSuit, cardAtPosition } from './principle-helpers';

@Component({
  selector: 'app-principle-04-period-26',
  imports: [CardChip, PositionSlider],
  template: `
    <p class="text-sm leading-relaxed text-slate-700">
      {{ i18n.t().lesson8.demos.p04.introBefore }}<strong>{{ i18n.t().lesson8.demos.p04.introStrong }}</strong>{{ i18n.t().lesson8.demos.p04.introAfter }}
    </p>

    <app-position-slider [(position)]="position" />

    <div
      class="p-3.5 rounded-[10px] bg-white border border-slate-200 flex flex-col gap-2"
      role="status"
      aria-live="polite"
    >
      <div class="flex flex-wrap items-center gap-2 text-sm text-slate-800">
        <app-card-chip [card]="card()" [showPosition]="true" />
        <span>+ 26 →</span>
        <app-card-chip [card]="twin()" [showPosition]="true" />
      </div>
      <p class="text-[13px] text-slate-600">
        {{ twinsText() }}
        @if (twin().suit === expectedSuit()) {
          {{ i18n.t().lesson8.demos.p04.twoSuitsSameColor }}
        }
      </p>
    </div>
  `,
  host: { class: 'flex flex-col gap-4' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Principle04Period26 {
  protected readonly i18n = inject(I18nService);
  protected readonly position = signal<number>(1);

  protected readonly card = computed<SspCard>(() => cardAtPosition(this.position()));
  protected readonly twin = computed<SspCard>(() => cardAtPosition(this.position() + 26));
  protected readonly expectedSuit = computed(() => advanceSuit(this.card().suit, 2));
  protected readonly twinsText = computed<string>(() =>
    this.i18n.format(this.i18n.t().lesson8.demos.p04.twinsTemplate, {
      fromSuit: this.i18n.suitName(this.card().suit),
      toSuit: this.i18n.suitName(this.twin().suit),
    }),
  );
}
