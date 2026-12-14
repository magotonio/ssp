import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { SSP_STACK, SspCard, SuitCode } from '../../../ssp/ssp-stack';
import {
  getCardCharacterId,
  getCardKingdom,
  KINGDOMS,
  KingdomMeta,
} from '../../lesson5/kingdom-trainer';
import { getCardDeckInkHex } from '../../lesson4/next-card-trainer';
import { CardChip } from './card-chip';

interface KingdomRow {
  readonly kingdom: KingdomMeta;
  readonly cards: readonly SspCard[];
}

@Component({
  selector: 'app-principle-06-kingdoms',
  imports: [CardChip],
  template: `
    <p class="text-sm leading-relaxed text-slate-700">
      {{ i18n.t().lesson8.demos.p06.introBefore }}<strong>{{ i18n.t().lesson8.demos.p06.introStrong }}</strong>{{ i18n.t().lesson8.demos.p06.introAfter }}
    </p>

    <div class="flex flex-col gap-2">
      @for (row of rows; track row.kingdom.order) {
        <div class="flex flex-col gap-1">
          <span class="text-[11px] font-bold uppercase tracking-wide text-slate-500">
            {{ kingdomName(row.kingdom.suit) }} · {{ kingdomRange(row.kingdom.suit) }}
          </span>
          <div
            class="grid grid-cols-7 sm:grid-cols-13 gap-1"
            role="group"
            [attr.aria-label]="kingdomName(row.kingdom.suit)"
          >
            @for (card of row.cards; track card.position) {
              <button
                type="button"
                class="min-h-9 rounded-md border text-[12px] font-bold tabular-nums cursor-pointer"
                [class.border-slate-900]="selected().position === card.position"
                [class.bg-slate-900]="selected().position === card.position"
                [class.text-white]="selected().position === card.position"
                [class.border-slate-300]="selected().position !== card.position"
                [class.bg-white]="selected().position !== card.position"
                [style.color]="selected().position === card.position ? null : ink(card)"
                [attr.aria-pressed]="selected().position === card.position"
                [attr.aria-label]="cardAriaLabel(card)"
                (click)="selected.set(card)"
              >
                {{ card.position }}
              </button>
            }
          </div>
        </div>
      }
    </div>

    <div
      class="p-3.5 rounded-[10px] bg-white border border-slate-200 flex flex-wrap items-center gap-2 text-sm text-slate-800"
      role="status"
      aria-live="polite"
    >
      <app-card-chip [card]="selected()" [showPosition]="true" />
      <span>→ {{ kingdomName(kingdom().suit) }}</span>
      <span class="text-slate-500">({{ character() }})</span>
    </div>
  `,
  host: { class: 'flex flex-col gap-4' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Principle06Kingdoms {
  protected readonly i18n = inject(I18nService);

  protected readonly rows: readonly KingdomRow[] = KINGDOMS.map((kingdom) => ({
    kingdom,
    cards: SSP_STACK.slice(kingdom.startPosition - 1, kingdom.endPosition),
  }));

  protected readonly selected = signal<SspCard>(SSP_STACK[0]);

  protected readonly kingdom = computed<KingdomMeta>(() => getCardKingdom(this.selected()));
  protected readonly character = computed<string>(
    () => this.i18n.t().lesson8.demos.p06.characters[getCardCharacterId(this.selected().value)],
  );

  protected kingdomName(suit: SuitCode): string {
    return this.i18n.t().lesson8.demos.p06.kingdoms[suit].name;
  }

  protected kingdomRange(suit: SuitCode): string {
    return this.i18n.t().lesson8.demos.p06.kingdoms[suit].range;
  }

  protected cardAriaLabel(card: SspCard): string {
    return this.i18n.format(this.i18n.t().lesson8.demos.p06.cardAriaTemplate, {
      position: card.position,
      card: this.i18n.cardFullName(card),
    });
  }

  protected ink(card: SspCard): string {
    return getCardDeckInkHex(card.suit);
  }
}
