import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { getNextSspCard, SSP_STACK, SspCard } from '../../../ssp/ssp-stack';
import { CardChip } from './card-chip';

@Component({
  selector: 'app-principle-05-canonical-start',
  imports: [CardChip],
  template: `
    <p class="text-sm leading-relaxed text-slate-700">
      {{ i18n.t().lesson8.demos.p05.introPart1 }}<strong>9♠</strong>{{ i18n.t().lesson8.demos.p05.introPart2 }}<strong>K♦</strong>{{ i18n.t().lesson8.demos.p05.introPart3 }}
    </p>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div class="p-3.5 rounded-[10px] bg-white border border-slate-200 flex flex-col gap-2">
        <span class="text-xs font-bold uppercase tracking-wide text-slate-500">
          {{ i18n.t().lesson8.demos.p05.position1 }}
        </span>
        <app-card-chip [card]="first" [showPosition]="true" />
      </div>
      <div class="p-3.5 rounded-[10px] bg-white border border-slate-200 flex flex-col gap-2">
        <span class="text-xs font-bold uppercase tracking-wide text-slate-500">
          {{ i18n.t().lesson8.demos.p05.position52 }}
        </span>
        <app-card-chip [card]="last" [showPosition]="true" />
      </div>
      <div class="p-3.5 rounded-[10px] bg-white border border-slate-200 flex flex-col gap-2">
        <span class="text-xs font-bold uppercase tracking-wide text-slate-500">
          {{ i18n.t().lesson8.demos.p05.after52 }}
        </span>
        <app-card-chip [card]="afterLast" [showPosition]="true" />
      </div>
    </div>

    <p class="text-[13px] text-slate-600">
      {{ i18n.t().lesson8.demos.p05.closingNote }}
    </p>
  `,
  host: { class: 'flex flex-col gap-4' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Principle05CanonicalStart {
  protected readonly i18n = inject(I18nService);
  protected readonly first: SspCard = SSP_STACK[0];
  protected readonly last: SspCard = SSP_STACK[SSP_STACK.length - 1];
  protected readonly afterLast: SspCard = getNextSspCard(this.last);
}
