import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { SspCard } from '../../../ssp/ssp-stack';
import { CardChip } from './card-chip';
import { PositionSlider } from './position-slider';
import { cardAtPosition } from './principle-helpers';

@Component({
  selector: 'app-principle-10-suit-trios',
  imports: [CardChip, PositionSlider],
  template: `
    <p class="text-sm leading-relaxed text-slate-700">
      {{ i18n.t().lesson8.demos.p10.introPart1 }}<strong>{{ i18n.t().lesson8.demos.p10.introStrong }}</strong>{{ i18n.t().lesson8.demos.p10.introPart2 }}
    </p>

    <app-position-slider [label]="i18n.t().lesson8.demos.p10.sliderLabel" [(position)]="position" />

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
      <p class="text-[13px] text-slate-600">
        {{ suitsPrefix() }}
        <strong>{{ distinctSuitsLabel() }}</strong>.
      </p>
    </div>
  `,
  host: { class: 'flex flex-col gap-4' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Principle10SuitTrios {
  protected readonly i18n = inject(I18nService);
  protected readonly position = signal<number>(1);

  protected readonly trio = computed<readonly SspCard[]>(() =>
    Array.from({ length: 3 }, (_, i) => cardAtPosition(this.position() + i)),
  );

  protected readonly suitNames = computed<string>(() =>
    this.trio()
      .map((card) => this.i18n.suitName(card.suit))
      .join(', '),
  );

  protected readonly distinctSuits = computed<number>(
    () => new Set(this.trio().map((card) => card.suit)).size,
  );

  protected readonly suitsPrefix = computed<string>(() =>
    this.i18n.format(this.i18n.t().lesson8.demos.p10.suitsPrefix, { suits: this.suitNames() }),
  );

  protected readonly distinctSuitsLabel = computed<string>(() =>
    this.i18n.format(this.i18n.t().lesson8.demos.p10.distinctSuitsTemplate, {
      count: this.distinctSuits(),
    }),
  );
}
