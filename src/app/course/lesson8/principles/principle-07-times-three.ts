import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { CARD_RANKS, CardValue } from '../../../ssp/ssp-stack';

import { internalPositionByTimesThree } from './principle-helpers';

@Component({
  selector: 'app-principle-07-times-three',
  template: `
    <p class="text-sm leading-relaxed text-slate-700">
      {{ i18n.t().lesson8.demos.p07.introBefore }}<strong>{{ i18n.t().lesson8.demos.p07.introStrong }}</strong>{{ i18n.t().lesson8.demos.p07.introAfter }}
    </p>

    <div
      class="flex flex-wrap items-center gap-1.5"
      role="group"
      [attr.aria-label]="i18n.t().lesson8.demos.p07.groupAria"
    >
      @for (r of ranks; track r.value) {
        <button
          type="button"
          class="min-w-9 min-h-9 px-2 rounded-md border text-[13px] font-bold cursor-pointer"
          [class.bg-slate-900]="value() === r.value"
          [class.text-white]="value() === r.value"
          [class.border-slate-900]="value() === r.value"
          [class.bg-white]="value() !== r.value"
          [class.text-slate-800]="value() !== r.value"
          [class.border-slate-300]="value() !== r.value"
          [attr.aria-pressed]="value() === r.value"
          (click)="value.set(r.value)"
        >
          {{ r.rank }}
        </button>
      }
    </div>

    <div
      class="p-3.5 rounded-[10px] bg-white border border-slate-200 flex flex-col gap-1.5 text-sm text-slate-800"
      role="status"
      aria-live="polite"
    >
      <code class="font-mono text-[13px] font-bold">
        {{ value() }} × 3 = {{ product() }}
        @if (product() > 13) {
          → {{ product() }} mod 13 = {{ product() % 13 }}
        }
      </code>
      <p>
        {{ resultBefore() }}<strong>{{ i18n.ordinal(internal()) }}</strong>{{ i18n.t().lesson8.demos.p07.resultAfter }}
      </p>
    </div>
  `,
  host: { class: 'flex flex-col gap-4' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Principle07TimesThree {
  protected readonly i18n = inject(I18nService);
  protected readonly ranks = CARD_RANKS;
  protected readonly value = signal<CardValue>(9);

  protected readonly product = computed<number>(() => this.value() * 3);
  protected readonly internal = computed<number>(() => internalPositionByTimesThree(this.value()));
  protected readonly rank = computed<string>(
    () => CARD_RANKS.find((r) => r.value === this.value())?.rank ?? '',
  );
  protected readonly resultBefore = computed<string>(() =>
    this.i18n.format(this.i18n.t().lesson8.demos.p07.resultBefore, { rank: this.rank() }),
  );
}
