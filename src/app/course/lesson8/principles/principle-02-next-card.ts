import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { getNextSspCard, SspCard } from '../../../ssp/ssp-stack';
import { CardChip } from './card-chip';
import { PositionSlider } from './position-slider';
import { cardAtPosition } from './principle-helpers';

interface NextCardExplanation {
  readonly valueOperation: string;
  readonly suitOperation: string;
}

@Component({
  selector: 'app-principle-02-next-card',
  imports: [CardChip, PositionSlider],
  template: `
    <p class="text-sm leading-relaxed text-slate-700">
      {{ i18n.t().lesson8.demos.p02.introPart1 }}<strong>{{ i18n.t().lesson8.demos.p02.introStrong1 }}</strong>{{ i18n.t().lesson8.demos.p02.introPart2 }}<strong>{{ i18n.t().lesson8.demos.p02.introStrong2 }}</strong>{{ i18n.t().lesson8.demos.p02.introPart3 }}<strong>{{ i18n.t().lesson8.demos.p02.introStrong3 }}</strong>{{ i18n.t().lesson8.demos.p02.introPart4 }}<strong>{{ i18n.t().lesson8.demos.p02.introStrong4 }}</strong>{{ i18n.t().lesson8.demos.p02.introPart5 }}<strong>{{ i18n.t().lesson8.demos.p02.introStrong5 }}</strong>{{ i18n.t().lesson8.demos.p02.introPart6 }}
    </p>

    <app-position-slider [(position)]="position" />

    <div
      class="p-3.5 rounded-[10px] bg-white border border-slate-200 flex flex-col gap-2"
      role="status"
      aria-live="polite"
    >
      <div class="flex flex-wrap items-center gap-2 text-sm text-slate-800">
        <app-card-chip [card]="card()" [showPosition]="true" />
        <span>→</span>
        <app-card-chip [card]="next()" [showPosition]="true" />
      </div>
      <p class="text-[13px] text-slate-600">
        <strong>{{ i18n.t().lesson8.demos.p02.indexLabel }}</strong> {{ explanation().valueOperation }} ·
        <strong>{{ i18n.t().lesson8.demos.p02.suitLabel }}</strong> {{ explanation().suitOperation }}
      </p>
    </div>
  `,
  host: { class: 'flex flex-col gap-4' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Principle02NextCard {
  protected readonly i18n = inject(I18nService);
  protected readonly position = signal<number>(1);

  protected readonly card = computed<SspCard>(() => cardAtPosition(this.position()));
  protected readonly next = computed<SspCard>(() => getNextSspCard(this.card()));

  protected readonly explanation = computed<NextCardExplanation>(() => {
    const card = this.card();
    const next = this.next();
    const isLow = card.value <= 4;
    return {
      valueOperation: isLow
        ? `${card.value} + 9 = ${next.value}`
        : `${card.value} − 4 = ${next.value}`,
      suitOperation: `${this.i18n.suitName(card.suit)} + ${isLow ? 2 : 1} → ${this.i18n.suitName(next.suit)}`,
    };
  });
}
