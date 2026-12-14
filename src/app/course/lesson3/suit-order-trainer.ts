import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../i18n/i18n.service';
import { Icon } from '../../icon';
import { getNextSuit, SUIT_BY_CODE, SUIT_CYCLE, SuitCode, SuitMeta } from '../../ssp/ssp-stack';
import { SuitIcon } from '../../ssp/suit-icon';

export type SuitTrainerMode = 'next' | 'points' | 'steps';

export interface SuitTrainerPrompt {
  readonly suit: SuitCode;
  readonly step: 1 | 2;
  readonly targetOrder: 1 | 2 | 3 | 4;
}

export interface SuitTrainerFeedback {
  readonly kind: 'hit' | 'miss';
  readonly heading: string;
  readonly detail: string;
}

export interface SuitChoiceOption {
  readonly code: SuitCode;
  readonly meta: SuitMeta;
  readonly displayLabel: string;
  readonly inkHex: string;
}

type SuitAttempt =
  | {
      readonly kind: 'hit';
      readonly mode: SuitTrainerMode;
      readonly prompt: SuitTrainerPrompt;
      readonly expected: SuitCode;
    }
  | {
      readonly kind: 'miss';
      readonly mode: SuitTrainerMode;
      readonly prompt: SuitTrainerPrompt;
      readonly selected: SuitCode;
    };

const SUIT_INK_BY_CODE: Readonly<Record<SuitCode, string>> = {
  P: '#18181b',
  C: '#e11d48',
  T: '#18181b',
  D: '#e11d48',
};

export const SUIT_CHOICE_OPTIONS: readonly SuitChoiceOption[] = SUIT_CYCLE.map((code) => ({
  code,
  meta: SUIT_BY_CODE[code],
  displayLabel: code === 'D' ? 'Diamantes / Rombos' : SUIT_BY_CODE[code].pluralName,
  inkHex: SUIT_INK_BY_CODE[code],
}));

const SUIT_BY_POINT_COUNT: Readonly<Record<1 | 2 | 3 | 4, SuitCode>> = {
  1: 'P',
  2: 'C',
  3: 'T',
  4: 'D',
};

function pickRandomPrompt(mode: SuitTrainerMode, previous?: SuitTrainerPrompt): SuitTrainerPrompt {
  if (mode === 'points') {
    const orders: readonly (1 | 2 | 3 | 4)[] = [1, 2, 3, 4];
    const candidates = previous
      ? orders.filter((order) => order !== previous.targetOrder)
      : orders;
    const chosenOrder = candidates[Math.floor(Math.random() * candidates.length)];
    return {
      suit: SUIT_BY_POINT_COUNT[chosenOrder],
      step: 1,
      targetOrder: chosenOrder,
    };
  }

  if (mode === 'steps') {
    const allPairs: SuitTrainerPrompt[] = [];
    for (const s of SUIT_CYCLE) {
      for (const st of [1, 2] as const) {
        allPairs.push({ suit: s, step: st, targetOrder: SUIT_BY_CODE[s].order });
      }
    }
    const candidates = previous
      ? allPairs.filter((p) => p.suit !== previous.suit || p.step !== previous.step)
      : allPairs;
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  const suitCandidates = previous
    ? SUIT_CYCLE.filter((s) => s !== previous.suit)
    : SUIT_CYCLE;
  const chosenSuit = suitCandidates[Math.floor(Math.random() * suitCandidates.length)];
  return {
    suit: chosenSuit,
    step: 1,
    targetOrder: SUIT_BY_CODE[chosenSuit].order,
  };
}

@Component({
  selector: 'app-suit-order-trainer',
  imports: [Icon, SuitIcon],
  templateUrl: './suit-order-trainer.html',
  styleUrl: './suit-order-trainer.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuitOrderTrainer {
  protected readonly i18n = inject(I18nService);

  readonly mode = signal<SuitTrainerMode>('next');
  readonly prompt = signal<SuitTrainerPrompt>(pickRandomPrompt('next'));
  readonly hits = signal<number>(0);
  readonly misses = signal<number>(0);
  readonly failedSuits = signal<readonly SuitCode[]>([]);
  private readonly lastAttempt = signal<SuitAttempt | null>(null);

  protected readonly options = computed<readonly SuitChoiceOption[]>(() => {
    const labels = this.i18n.t().lesson3.trainer.suitLabels;
    return SUIT_CYCLE.map((code) => ({
      code,
      meta: SUIT_BY_CODE[code],
      displayLabel: labels[code],
      inkHex: SUIT_INK_BY_CODE[code],
    }));
  });

  protected readonly promptOption = computed<SuitChoiceOption>(() => {
    const list = this.options();
    return list.find((item) => item.code === this.prompt().suit) ?? list[0];
  });

  protected readonly pointDescription = computed<string>(() => {
    const order = String(this.prompt().targetOrder) as '1' | '2' | '3' | '4';
    return this.i18n.t().lesson3.trainer.pointDescriptions[order];
  });

  protected readonly pointsPromptAria = computed<string>(() =>
    this.i18n.format(this.i18n.t().lesson3.trainer.pointsAria, {
      order: this.prompt().targetOrder,
      description: this.pointDescription(),
    }),
  );

  protected readonly currentSuitPromptAria = computed<string>(() =>
    this.i18n.format(this.i18n.t().lesson3.trainer.currentSuitAria, {
      name: this.promptOption().displayLabel,
    }),
  );

  protected readonly questionPointsAfter = computed<string>(() =>
    this.i18n.format(this.i18n.t().lesson3.trainer.questionPointsAfter, {
      description: this.pointDescription(),
    }),
  );

  protected readonly instructionPoints = computed<string>(() => {
    const t = this.i18n.t().lesson3.trainer;
    const order = this.prompt().targetOrder;
    if (order === 1) {
      return t.instructionPointsOne;
    }
    return this.i18n.format(t.instructionPointsMany, { order });
  });

  protected readonly totalAttempts = computed<number>(() => this.hits() + this.misses());

  protected readonly accuracyPercent = computed<number | null>(() => {
    const total = this.totalAttempts();
    if (total === 0) {
      return null;
    }
    return Math.round((this.hits() / total) * 100);
  });

  protected readonly expectedSuit = computed<SuitCode>(() => {
    const current = this.prompt();
    if (this.mode() === 'points') {
      return SUIT_BY_POINT_COUNT[current.targetOrder];
    }
    return getNextSuit(current.suit, current.step);
  });

  readonly feedback = computed<SuitTrainerFeedback | null>(() => {
    const attempt = this.lastAttempt();
    if (!attempt) {
      return null;
    }

    const t = this.i18n.t().lesson3.trainer;
    const orderKey = String(attempt.prompt.targetOrder) as '1' | '2' | '3' | '4';
    const description = t.pointDescriptions[orderKey];

    if (attempt.kind === 'hit') {
      const expectedName = this.i18n.suitName(attempt.expected);

      if (attempt.mode === 'points') {
        return {
          kind: 'hit',
          heading: this.i18n.format(t.hitPointsHeading, {
            order: attempt.prompt.targetOrder,
            suit: expectedName,
          }),
          detail: this.i18n.format(t.hitPointsDetail, { description }),
        };
      }

      const fromName = this.i18n.suitName(attempt.prompt.suit);
      if (attempt.prompt.step === 2) {
        return {
          kind: 'hit',
          heading: this.i18n.format(t.hitStepTwoHeading, {
            from: fromName,
            to: expectedName,
          }),
          detail: t.hitStepTwoDetail,
        };
      }

      return {
        kind: 'hit',
        heading: this.i18n.format(t.hitNextHeading, {
          from: fromName,
          to: expectedName,
        }),
        detail: t.hitNextDetail,
      };
    }

    const selectedName = this.i18n.suitName(attempt.selected);
    let detail: string;
    if (attempt.mode === 'points') {
      detail = this.i18n.format(t.missHintPoints, { description });
    } else if (attempt.prompt.step === 2) {
      detail = this.i18n.format(t.missHintStepTwo, {
        from: this.i18n.suitName(attempt.prompt.suit),
      });
    } else {
      const fromMeta = SUIT_BY_CODE[attempt.prompt.suit];
      const nextOrder = (fromMeta.order % 4) + 1;
      detail = this.i18n.format(t.missHintNext, {
        from: this.i18n.suitName(attempt.prompt.suit),
        order: fromMeta.order,
        nextOrder,
      });
    }

    return {
      kind: 'miss',
      heading: this.i18n.format(t.missHeading, { selected: selectedName }),
      detail,
    };
  });

  setMode(newMode: SuitTrainerMode): void {
    if (this.mode() === newMode) {
      return;
    }
    this.mode.set(newMode);
    this.failedSuits.set([]);
    this.lastAttempt.set(null);
    this.prompt.set(pickRandomPrompt(newMode));
  }

  selectAnswer(selectedSuit: SuitCode): void {
    const currentMode = this.mode();
    const currentPrompt = this.prompt();
    const expected = this.expectedSuit();

    if (selectedSuit === expected) {
      this.hits.update((count) => count + 1);
      this.failedSuits.set([]);
      this.lastAttempt.set({
        kind: 'hit',
        mode: currentMode,
        prompt: currentPrompt,
        expected,
      });
      this.prompt.set(pickRandomPrompt(currentMode, currentPrompt));
      return;
    }

    this.misses.update((count) => count + 1);
    this.failedSuits.update((prev) =>
      prev.includes(selectedSuit) ? prev : [...prev, selectedSuit],
    );
    this.lastAttempt.set({
      kind: 'miss',
      mode: currentMode,
      prompt: currentPrompt,
      selected: selectedSuit,
    });
  }

  resetCounters(): void {
    this.hits.set(0);
    this.misses.set(0);
    this.failedSuits.set([]);
    this.lastAttempt.set(null);
  }

  setPromptForTesting(mode: SuitTrainerMode, prompt: SuitTrainerPrompt): void {
    this.mode.set(mode);
    this.prompt.set(prompt);
    this.failedSuits.set([]);
    this.lastAttempt.set(null);
  }

  protected isFailedOption(code: SuitCode): boolean {
    return this.failedSuits().includes(code);
  }

  protected chooseAriaLabel(opt: SuitChoiceOption): string {
    return this.i18n.format(this.i18n.t().lesson3.trainer.chooseAria, {
      name: opt.displayLabel,
    });
  }
}

