import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { SspCard } from '../../../ssp/ssp-stack';
import { SuitIcon } from '../../../ssp/suit-icon';
import { getCardDeckInkHex } from '../../lesson4/next-card-trainer';

/** Ficha compacta de una carta (índice + palo) reutilizada por los demos de los principios. */
@Component({
  selector: 'app-card-chip',
  imports: [SuitIcon],
  template: `
    <span
      class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-300 font-bold text-sm tabular-nums"
      [style.color]="ink()"
    >
      <span class="sr-only">{{ i18n.cardFullName(card()) }}</span>
      <span aria-hidden="true">{{ card().rank }}</span>
      <app-suit-icon aria-hidden="true" [suit]="card().suit" />
      @if (showPosition()) {
        <span class="text-[11px] font-semibold text-slate-500" aria-hidden="true">
          #{{ card().position }}
        </span>
      }
    </span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardChip {
  protected readonly i18n = inject(I18nService);

  readonly card = input.required<SspCard>();
  readonly showPosition = input<boolean>(false);

  protected readonly ink = computed<string>(() => getCardDeckInkHex(this.card().suit));
}

