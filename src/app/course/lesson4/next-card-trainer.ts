import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { I18nService } from '../../i18n/i18n.service';
import { Icon } from '../../icon';
import {
  CARD_RANK_BY_VALUE,
  CARD_RANKS,
  CardRankMeta,
  CardValue,
  DECK_SIZE,
  getNextSspCard,
  getSspCardByValueAndSuit,
  SSP_STACK,
  SspCard,
  SuitCode,
} from '../../ssp/ssp-stack';
import { SuitIcon } from '../../ssp/suit-icon';
import { describeIndexTransition } from '../lesson2/next-index-trainer';
import { SUIT_CHOICE_OPTIONS, SuitChoiceOption } from '../lesson3/suit-order-trainer';

export interface NextCardTrainerFeedback {
  readonly kind: 'hit' | 'miss';
  readonly heading: string;
  readonly detail: string;
}

type NextCardFeedbackState =
  | {
      readonly kind: 'hit';
      readonly cycleCompleted: boolean;
      readonly promptCard: SspCard;
      readonly expectedCard: SspCard;
    }
  | {
      readonly kind: 'miss';
      readonly promptCard: SspCard;
      readonly expectedCard: SspCard;
      readonly chosenCard: SspCard;
      readonly valueMatches: boolean;
      readonly suitMatches: boolean;
    };

export function getCardDeckInkHex(suit: SuitCode): string {
  return suit === 'C' || suit === 'D' ? '#e11d48' : '#18181b';
}

export function shuffleSspDeck(
  cards: readonly SspCard[] = SSP_STACK,
  randomFn: () => number = Math.random,
): readonly SspCard[] {
  const copy = [...cards];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(randomFn() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function formatStopwatchTime(elapsedMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(elapsedMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
}

const averageSecondsFormatterEs = new Intl.NumberFormat('es-ES', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const averageSecondsFormatterEn = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

@Component({
  selector: 'app-next-card-trainer',
  imports: [Icon, SuitIcon],
  templateUrl: './next-card-trainer.html',
  styleUrl: './next-card-trainer.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NextCardTrainer {
  private readonly destroyRef = inject(DestroyRef);
  protected readonly i18n = inject(I18nService);

  protected readonly deckSize = DECK_SIZE;
  protected readonly ranks = CARD_RANKS;
  protected readonly suitOptions: readonly SuitChoiceOption[] = SUIT_CHOICE_OPTIONS;

  readonly deck = signal<readonly SspCard[]>(shuffleSspDeck());
  readonly currentIndex = signal<number>(0);
  readonly isCycleCompleted = signal<boolean>(false);
  readonly hits = signal<number>(0);
  readonly misses = signal<number>(0);
  readonly selectedValue = signal<CardValue | null>(null);
  readonly selectedSuit = signal<SuitCode | null>(null);
  readonly elapsedMs = signal<number>(0);
  readonly isTimerRunning = signal<boolean>(false);

  private readonly feedbackState = signal<NextCardFeedbackState | null>(null);

  readonly feedback = computed<NextCardTrainerFeedback | null>(() => {
    const state = this.feedbackState();
    if (state === null) {
      return null;
    }

    const fb = this.i18n.t().lesson4.trainer.feedback;
    const promptName = this.i18n.cardFullName(state.promptCard);
    const expectedName = this.i18n.cardFullName(state.expectedCard);

    if (state.kind === 'hit') {
      const transition = describeIndexTransition(state.promptCard.value);
      const suitStepText =
        state.promptCard.value >= 5 ? fb.suitStepGeneral : fb.suitStepJump;
      const headingTemplate = state.cycleCompleted ? fb.hitCompletedHeading : fb.hitHeading;

      return {
        kind: 'hit',
        heading: this.i18n.format(headingTemplate, {
          from: promptName,
          to: expectedName,
        }),
        detail: this.i18n.format(fb.hitDetail, {
          formula: transition.formulaText,
          suitStep: suitStepText,
        }),
      };
    }

    const chosenName = this.i18n.cardFullName(state.chosenCard);
    let hint: string;
    if (state.valueMatches && !state.suitMatches) {
      const template =
        state.promptCard.value >= 5 ? fb.missHintSuitGeneral : fb.missHintSuitJump;
      hint = this.i18n.format(template, {
        rank: state.expectedCard.rank,
        promptRank: state.promptCard.rank,
      });
    } else if (!state.valueMatches && state.suitMatches) {
      const template =
        state.promptCard.value >= 5 ? fb.missHintRankGeneral : fb.missHintRankJump;
      hint = this.i18n.format(template, {
        suit: this.i18n.suitName(state.expectedCard.suit),
        promptRank: state.promptCard.rank,
      });
    } else {
      const template =
        state.promptCard.value >= 5 ? fb.missHintBothGeneral : fb.missHintBothJump;
      hint = this.i18n.format(template, {
        promptRank: state.promptCard.rank,
      });
    }

    return {
      kind: 'miss',
      heading: this.i18n.format(fb.missHeading, {
        chosen: chosenName,
        prompt: promptName,
      }),
      detail: hint,
    };
  });

  private intervalId: ReturnType<typeof setInterval> | null = null;
  private runStartedAtMs = 0;
  private accumulatedMs = 0;

  protected readonly currentCard = computed<SspCard>(
    () => this.deck()[this.currentIndex()] ?? SSP_STACK[0],
  );

  protected readonly currentCardInkHex = computed<string>(() =>
    getCardDeckInkHex(this.currentCard().suit),
  );

  protected readonly cardStepNumber = computed<number>(() =>
    this.isCycleCompleted() ? DECK_SIZE : this.currentIndex() + 1,
  );

  protected readonly progressPercent = computed<number>(() =>
    Math.round((this.hits() / DECK_SIZE) * 100),
  );

  protected readonly formattedTime = computed<string>(() =>
    formatStopwatchTime(this.elapsedMs()),
  );

  protected readonly averageSecondsPerCard = computed<string>(() => {
    const seconds = this.elapsedMs() / 1000 / DECK_SIZE;
    const formatter =
      this.i18n.language() === 'en' ? averageSecondsFormatterEn : averageSecondsFormatterEs;
    return formatter.format(seconds);
  });

  protected readonly totalAttempts = computed<number>(() => this.hits() + this.misses());

  protected readonly accuracyPercent = computed<number | null>(() => {
    const total = this.totalAttempts();
    if (total === 0) {
      return null;
    }
    return Math.round((this.hits() / total) * 100);
  });

  protected readonly selectedRankMeta = computed<CardRankMeta | null>(() => {
    const val = this.selectedValue();
    return val !== null ? CARD_RANK_BY_VALUE[val] : null;
  });

  protected readonly selectedSuitOption = computed<SuitChoiceOption | null>(() => {
    const suit = this.selectedSuit();
    if (suit === null) {
      return null;
    }
    return SUIT_CHOICE_OPTIONS.find((opt) => opt.code === suit) ?? null;
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.clearTimerInterval();
    });
  }

  protected rankAriaLabel(item: CardRankMeta): string {
    const name = this.i18n.rankName(item.value);
    const t = this.i18n.t().lesson4.trainer;
    if (name !== item.rank) {
      return this.i18n.format(t.rankBtnAriaWithSymbol, { name, rank: item.rank });
    }
    return this.i18n.format(t.rankBtnAria, { name });
  }

  toggleTimer(): void {
    if (this.isCycleCompleted()) {
      return;
    }
    if (this.isTimerRunning()) {
      this.pauseTimer();
    } else {
      this.startTimer();
    }
  }

  startTimer(): void {
    if (this.isTimerRunning() || this.isCycleCompleted()) {
      return;
    }
    this.runStartedAtMs = Date.now();
    this.isTimerRunning.set(true);
    this.clearTimerInterval();
    this.intervalId = setInterval(() => {
      this.elapsedMs.set(this.accumulatedMs + (Date.now() - this.runStartedAtMs));
    }, 200);
  }

  pauseTimer(): void {
    if (!this.isTimerRunning()) {
      return;
    }
    const now = Date.now();
    this.accumulatedMs += Math.max(0, now - this.runStartedAtMs);
    this.elapsedMs.set(this.accumulatedMs);
    this.isTimerRunning.set(false);
    this.selectedValue.set(null);
    this.selectedSuit.set(null);
    this.clearTimerInterval();
  }

  selectRank(value: CardValue): void {
    if (!this.isTimerRunning() || this.isCycleCompleted()) {
      return;
    }
    this.selectedValue.set(value);
    this.evaluateIfComplete();
  }

  selectSuit(suit: SuitCode): void {
    if (!this.isTimerRunning() || this.isCycleCompleted()) {
      return;
    }
    this.selectedSuit.set(suit);
    this.evaluateIfComplete();
  }

  resetCycle(): void {
    this.clearTimerInterval();
    this.isTimerRunning.set(false);
    this.runStartedAtMs = 0;
    this.accumulatedMs = 0;
    this.elapsedMs.set(0);
    this.deck.set(shuffleSspDeck());
    this.currentIndex.set(0);
    this.isCycleCompleted.set(false);
    this.hits.set(0);
    this.misses.set(0);
    this.selectedValue.set(null);
    this.selectedSuit.set(null);
    this.feedbackState.set(null);
  }

  setDeckForTesting(cards: readonly SspCard[], initialElapsedMs = 0): void {
    this.clearTimerInterval();
    this.isTimerRunning.set(false);
    this.runStartedAtMs = 0;
    this.accumulatedMs = initialElapsedMs;
    this.elapsedMs.set(initialElapsedMs);
    this.deck.set([...cards]);
    this.currentIndex.set(0);
    this.isCycleCompleted.set(false);
    this.hits.set(0);
    this.misses.set(0);
    this.selectedValue.set(null);
    this.selectedSuit.set(null);
    this.feedbackState.set(null);
  }

  private evaluateIfComplete(): void {
    const chosenValue = this.selectedValue();
    const chosenSuit = this.selectedSuit();
    if (chosenValue === null || chosenSuit === null) {
      return;
    }

    const promptCard = this.currentCard();
    const expectedCard = getNextSspCard(promptCard);

    this.selectedValue.set(null);
    this.selectedSuit.set(null);

    if (chosenValue === expectedCard.value && chosenSuit === expectedCard.suit) {
      this.hits.update((count) => count + 1);

      if (this.currentIndex() >= this.deck().length - 1) {
        this.pauseTimer();
        this.isCycleCompleted.set(true);
        this.feedbackState.set({
          kind: 'hit',
          cycleCompleted: true,
          promptCard,
          expectedCard,
        });
      } else {
        this.currentIndex.update((idx) => idx + 1);
        this.feedbackState.set({
          kind: 'hit',
          cycleCompleted: false,
          promptCard,
          expectedCard,
        });
      }
      return;
    }

    this.misses.update((count) => count + 1);
    const chosenCard = getSspCardByValueAndSuit(chosenValue, chosenSuit);

    this.feedbackState.set({
      kind: 'miss',
      promptCard,
      expectedCard,
      chosenCard,
      valueMatches: chosenValue === expectedCard.value,
      suitMatches: chosenSuit === expectedCard.suit,
    });
  }

  private clearTimerInterval(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}
