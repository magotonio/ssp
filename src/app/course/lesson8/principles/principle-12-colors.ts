import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { CardValue, SSP_STACK, SspCard } from '../../../ssp/ssp-stack';
import { suitColor } from './principle-helpers';

export type TetradId = '10-k' | 'j-a' | 'q-2' | 'k-3' | 'a-4';

export interface TetradOption {
  readonly id: TetradId;
  readonly label: string;
  readonly values: readonly CardValue[];
  readonly description: string;
}

export const WORKING_TETRADS: readonly TetradOption[] = [
  {
    id: '10-k',
    label: '10, J, Q, K',
    values: [10, 11, 12, 13],
    description: 'Empieza en el 10',
  },
  {
    id: 'j-a',
    label: 'J, Q, K, As',
    values: [11, 12, 13, 1],
    description: 'Empieza en la Jota',
  },
  {
    id: 'q-2',
    label: 'Q, K, As, 2',
    values: [12, 13, 1, 2],
    description: 'Empieza en la Reina',
  },
  {
    id: 'k-3',
    label: 'K, As, 2, 3',
    values: [13, 1, 2, 3],
    description: 'Empieza en el Rey',
  },
  {
    id: 'a-4',
    label: 'As, 2, 3, 4',
    values: [1, 2, 3, 4],
    description: 'Empieza en el As',
  },
] as const;

@Component({
  selector: 'app-principle-12-colors',
  template: `
    <p class="text-sm leading-relaxed text-slate-700">
      {{ i18n.t().lesson8.demos.p12.introPart1 }}<strong>{{ i18n.t().lesson8.demos.p12.introStrong1 }}</strong>{{ i18n.t().lesson8.demos.p12.introPart2 }}<strong>{{ i18n.t().lesson8.demos.p12.introStrong2 }}</strong>{{ i18n.t().lesson8.demos.p12.introPart3 }}
    </p>

    <div class="flex flex-col gap-2">
      <div
        class="flex flex-wrap items-center gap-1.5"
        role="group"
        [attr.aria-label]="i18n.t().lesson8.demos.p12.groupAria"
      >
        @for (tetrad of tetradOptions; track tetrad.id) {
          <button
            type="button"
            class="min-h-9 px-3 rounded-md border text-[13px] font-bold cursor-pointer transition-colors"
            [class.bg-slate-900]="selectedTetrad()?.id === tetrad.id"
            [class.text-white]="selectedTetrad()?.id === tetrad.id"
            [class.border-slate-900]="selectedTetrad()?.id === tetrad.id"
            [class.bg-white]="selectedTetrad()?.id !== tetrad.id"
            [class.text-slate-800]="selectedTetrad()?.id !== tetrad.id"
            [class.border-slate-300]="selectedTetrad()?.id !== tetrad.id"
            [attr.aria-pressed]="selectedTetrad()?.id === tetrad.id"
            (click)="selectTetrad(tetrad)"
          >
            {{ removeButtonLabel(tetrad) }}
          </button>
        }
        @if (selectedTetrad() !== null) {
          <button
            type="button"
            class="min-h-9 px-3 rounded-md border border-slate-300 bg-white text-[13px] font-semibold text-slate-600 cursor-pointer hover:bg-slate-50"
            (click)="reset()"
          >
            {{ i18n.t().lesson8.demos.p12.restoreAll }}
          </button>
        }
      </div>
    </div>

    <ol
      class="grid grid-cols-8 sm:grid-cols-13 gap-1"
      [attr.aria-label]="sequenceAriaLabel()"
    >
      @for (card of cards; track card.position) {
        <li
          class="min-h-8 flex items-center justify-center rounded-md text-[12px] font-bold text-white transition-opacity"
          [class.bg-zinc-900]="color(card) === 'black'"
          [class.bg-rose-600]="color(card) === 'red'"
          [class.opacity-15]="isRemoved(card.value)"
          [attr.aria-hidden]="isRemoved(card.value)"
        >
          {{ card.rank }}
        </li>
      }
    </ol>

    <div
      class="p-3.5 rounded-[10px] bg-white border border-slate-200 text-[13px] text-slate-700 flex flex-col gap-1"
      role="status"
      aria-live="polite"
    >
      @if (selectedTetrad(); as selected) {
        <p>
          {{ i18n.t().lesson8.demos.p12.removedSummaryPart1 }}<strong>{{ tetradLabel(selected) }}</strong>{{ i18n.t().lesson8.demos.p12.removedSummaryPart2 }}<strong>{{ remaining().length }}</strong>{{ i18n.t().lesson8.demos.p12.removedSummaryPart3 }}
        </p>
        <p>
          @if (alternates()) {
            <strong class="text-[#397153]">{{ i18n.t().lesson8.demos.p12.alternatesStrong }}</strong>{{ i18n.t().lesson8.demos.p12.alternatesRest }}
          }
        </p>
      } @else {
        {{ i18n.t().lesson8.demos.p12.allCardsStatus }}
      }
    </div>
  `,
  host: { class: 'flex flex-col gap-4' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Principle12Colors {
  protected readonly i18n = inject(I18nService);
  protected readonly tetradOptions = WORKING_TETRADS;
  protected readonly cards: readonly SspCard[] = SSP_STACK;
  protected readonly selectedTetrad = signal<TetradOption | null>(WORKING_TETRADS[4]); // A, 2, 3, 4 por defecto

  protected readonly removedValues = computed<ReadonlySet<CardValue>>(() => {
    const current = this.selectedTetrad();
    return current ? new Set(current.values) : new Set();
  });

  protected readonly remaining = computed<readonly SspCard[]>(() =>
    this.cards.filter((card) => !this.removedValues().has(card.value)),
  );

  protected readonly alternates = computed<boolean>(() => {
    const kept = this.remaining();
    return (
      kept.length > 1 &&
      kept.every((card, i) => suitColor(card.suit) !== suitColor(kept[(i + 1) % kept.length].suit))
    );
  });

  protected readonly sequenceAriaLabel = computed<string>(() =>
    this.i18n.format(this.i18n.t().lesson8.demos.p12.sequenceAriaTemplate, {
      count: this.remaining().length,
    }),
  );

  protected tetradLabel(tetrad: TetradOption): string {
    return this.i18n.t().lesson8.demos.p12.tetrads[tetrad.id];
  }

  protected removeButtonLabel(tetrad: TetradOption): string {
    return this.i18n.format(this.i18n.t().lesson8.demos.p12.removeTemplate, {
      label: this.tetradLabel(tetrad),
    });
  }

  protected isRemoved(value: CardValue): boolean {
    return this.removedValues().has(value);
  }

  protected selectTetrad(tetrad: TetradOption): void {
    if (this.selectedTetrad()?.id === tetrad.id) {
      this.selectedTetrad.set(null);
    } else {
      this.selectedTetrad.set(tetrad);
    }
  }

  protected reset(): void {
    this.selectedTetrad.set(null);
  }

  protected color(card: SspCard): 'black' | 'red' {
    return suitColor(card.suit);
  }
}
