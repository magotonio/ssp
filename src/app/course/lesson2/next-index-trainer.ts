import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../i18n/i18n.service';
import { Icon } from '../../icon';
import {
  CARD_RANK_BY_VALUE,
  CARD_RANKS,
  CardRankMeta,
  CardValue,
  getNextCardValue,
} from '../../ssp/ssp-stack';

export interface TrainerFeedback {
  readonly kind: 'hit' | 'miss';
  readonly heading: string;
  readonly detail: string;
}

type TrainerAttempt =
  | {
      readonly kind: 'hit';
      readonly promptValue: CardValue;
      readonly expectedValue: CardValue;
    }
  | {
      readonly kind: 'miss';
      readonly promptValue: CardValue;
      readonly selectedValue: CardValue;
    };

export function formatValueWithRank(meta: CardRankMeta): string {
  if (meta.value === 1 || meta.value >= 11) {
    return `${meta.rank} (${meta.value})`;
  }
  return meta.rank;
}

export function describeIndexTransition(fromValue: CardValue): {
  readonly operatorLabel: '− 4' | '+ 9';
  readonly formulaText: string;
  readonly ruleReason: string;
} {
  const fromMeta = CARD_RANK_BY_VALUE[fromValue];
  const toValue = getNextCardValue(fromValue);
  const toMeta = CARD_RANK_BY_VALUE[toValue];

  if (fromValue >= 5) {
    const resultText = toMeta.value === 1 ? `1 (${toMeta.rank})` : toMeta.rank;
    return {
      operatorLabel: '− 4',
      formulaText: `${formatValueWithRank(fromMeta)} − 4 = ${resultText}`,
      ruleReason: `Como ${fromMeta.rank} tiene valor ≥ 5, se resta 4 directamente.`,
    };
  }

  const resultText = toMeta.value >= 11 ? `${toMeta.value} (${toMeta.rank})` : toMeta.rank;
  return {
    operatorLabel: '+ 9',
    formulaText: `${formatValueWithRank(fromMeta)} + 9 = ${resultText}`,
    ruleReason: `Como ${fromMeta.rank} es un valor bajo (≤ 4), restar 4 no sería positivo y se suma 9.`,
  };
}

function pickRandomCardValue(exclude?: CardValue): CardValue {
  const candidates =
    exclude === undefined
      ? CARD_RANKS
      : CARD_RANKS.filter((item) => item.value !== exclude);
  const randomIndex = Math.floor(Math.random() * candidates.length);
  return candidates[randomIndex].value;
}

@Component({
  selector: 'app-next-index-trainer',
  imports: [Icon],
  templateUrl: './next-index-trainer.html',
  styleUrl: './next-index-trainer.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NextIndexTrainer {
  protected readonly i18n = inject(I18nService);
  protected readonly ranks = CARD_RANKS;

  readonly currentValue = signal<CardValue>(pickRandomCardValue());
  readonly hits = signal<number>(0);
  readonly misses = signal<number>(0);
  readonly failedValues = signal<readonly CardValue[]>([]);
  private readonly lastAttempt = signal<TrainerAttempt | null>(null);

  protected readonly currentRank = computed<CardRankMeta>(
    () => CARD_RANK_BY_VALUE[this.currentValue()],
  );

  protected readonly promptAriaLabel = computed<string>(() => {
    const meta = this.currentRank();
    return this.i18n.format(this.i18n.t().lesson2.trainer.currentPromptAria, {
      name: this.i18n.rankName(meta.value),
      rank: meta.rank,
    });
  });

  protected readonly currentCardSubtitle = computed<string>(() => {
    const meta = this.currentRank();
    if (meta.value >= 2 && meta.value <= 10) {
      return this.i18n.format(this.i18n.t().lesson2.trainer.numericSubtitle, {
        rank: meta.rank,
      });
    }
    return this.i18n.rankName(meta.value);
  });

  protected readonly totalAttempts = computed<number>(() => this.hits() + this.misses());

  protected readonly accuracyPercent = computed<number | null>(() => {
    const total = this.totalAttempts();
    if (total === 0) {
      return null;
    }
    return Math.round((this.hits() / total) * 100);
  });

  readonly feedback = computed<TrainerFeedback | null>(() => {
    const attempt = this.lastAttempt();
    if (!attempt) {
      return null;
    }

    const t = this.i18n.t().lesson2.trainer;
    const promptMeta = CARD_RANK_BY_VALUE[attempt.promptValue];

    if (attempt.kind === 'hit') {
      const expectedMeta = CARD_RANK_BY_VALUE[attempt.expectedValue];
      const transition = describeIndexTransition(attempt.promptValue);
      return {
        kind: 'hit',
        heading: this.i18n.format(t.hitHeading, {
          from: promptMeta.rank,
          to: expectedMeta.rank,
        }),
        detail: this.i18n.format(t.hitDetail, {
          formula: transition.formulaText,
        }),
      };
    }

    const selectedMeta = CARD_RANK_BY_VALUE[attempt.selectedValue];
    const hintTemplate = attempt.promptValue >= 5 ? t.missHintHigh : t.missHintLow;
    return {
      kind: 'miss',
      heading: this.i18n.format(t.missHeading, {
        selected: selectedMeta.rank,
        from: promptMeta.rank,
      }),
      detail: this.i18n.format(hintTemplate, {
        rank: promptMeta.rank,
      }),
    };
  });

  selectAnswer(selectedValue: CardValue): void {
    const promptValue = this.currentValue();
    const expectedValue = getNextCardValue(promptValue);

    if (selectedValue === expectedValue) {
      this.hits.update((count) => count + 1);
      this.failedValues.set([]);
      this.lastAttempt.set({
        kind: 'hit',
        promptValue,
        expectedValue,
      });
      this.currentValue.set(pickRandomCardValue(promptValue));
      return;
    }

    this.misses.update((count) => count + 1);
    this.failedValues.update((prev) =>
      prev.includes(selectedValue) ? prev : [...prev, selectedValue],
    );
    this.lastAttempt.set({
      kind: 'miss',
      promptValue,
      selectedValue,
    });
  }

  resetCounters(): void {
    this.hits.set(0);
    this.misses.set(0);
    this.failedValues.set([]);
    this.lastAttempt.set(null);
  }

  setPromptForTesting(value: CardValue): void {
    this.currentValue.set(value);
    this.failedValues.set([]);
    this.lastAttempt.set(null);
  }

  protected isFailedOption(value: CardValue): boolean {
    return this.failedValues().includes(value);
  }

  protected choiceAriaLabel(meta: CardRankMeta): string {
    const name = this.i18n.rankName(meta.value);
    const t = this.i18n.t().lesson2.trainer;
    if (name !== meta.rank) {
      return this.i18n.format(t.chooseAriaWithRank, { name, rank: meta.rank });
    }
    return this.i18n.format(t.chooseAriaSimple, { name });
  }
}

