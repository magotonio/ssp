import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  output,
  signal,
} from '@angular/core';
import { I18nService } from '../../i18n/i18n.service';
import { Icon } from '../../icon';
import { DECK_SIZE, SspCard, SUIT_BY_CODE, SuitMeta } from '../../ssp/ssp-stack';
import { SuitIcon } from '../../ssp/suit-icon';
import {
  AssemblyPile,
  PICKUP_STEPS,
  PickupBeat,
  PickupStep,
  TABLE_PILES_LEFT_TO_RIGHT,
} from './lesson1-assembly';

export type CadenceSpeed = 'comfortable' | 'fluid' | 'demo';

interface CadenceOption {
  readonly id: CadenceSpeed;
  readonly label: string;
  readonly intervalMs: number;
}

interface PileLiveState {
  readonly pile: AssemblyPile;
  readonly remainingCount: number;
  readonly visibleTopCard: SspCard | null;
  readonly topSuitMeta: SuitMeta | null;
  readonly isJustPickedFrom: boolean;
  readonly isNextToPick: boolean;
}

interface SequenceChip {
  readonly stepNumber: number;
  readonly pickupBeat: PickupBeat;
  readonly card: SspCard;
  readonly suitMeta: SuitMeta;
  readonly isLatest: boolean;
}

const CADENCE_INTERVALS: Readonly<Record<CadenceSpeed, number>> = {
  comfortable: 2200,
  fluid: 1300,
  demo: 380,
};

@Component({
  selector: 'app-pickup-trainer',
  imports: [Icon, SuitIcon],
  templateUrl: './pickup-trainer.html',
  styleUrl: './pickup-trainer.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PickupTrainer {
  private readonly destroyRef = inject(DestroyRef);
  protected readonly i18n = inject(I18nService);
  private timerId: ReturnType<typeof setInterval> | null = null;

  readonly completedDeck = output<void>();

  protected readonly deckSize = DECK_SIZE;
  protected readonly suitByCode = SUIT_BY_CODE;

  readonly currentStep = signal<number>(0);
  readonly isPlaying = signal<boolean>(false);
  readonly cadence = signal<CadenceSpeed>('comfortable');

  protected readonly cadenceOptions = computed<readonly CadenceOption[]>(() => {
    const cadences = this.i18n.t().lesson1.trainer.controls.cadences;
    return [
      { id: 'comfortable', label: cadences.comfortable, intervalMs: CADENCE_INTERVALS.comfortable },
      { id: 'fluid', label: cadences.fluid, intervalMs: CADENCE_INTERVALS.fluid },
      { id: 'demo', label: cadences.demo, intervalMs: CADENCE_INTERVALS.demo },
    ];
  });

  protected readonly latestPickedStep = computed<PickupStep | null>(() => {
    const step = this.currentStep();
    if (step <= 0) {
      return null;
    }
    return PICKUP_STEPS[step - 1] ?? null;
  });

  protected readonly nextPickupStep = computed<PickupStep | null>(() => {
    const step = this.currentStep();
    if (step >= DECK_SIZE) {
      return null;
    }
    return PICKUP_STEPS[step] ?? null;
  });

  protected readonly handTopSuitMeta = computed<SuitMeta | null>(() => {
    const latest = this.latestPickedStep();
    return latest ? SUIT_BY_CODE[latest.card.suit] : null;
  });

  protected readonly livePiles = computed<readonly PileLiveState[]>(() => {
    const stepCount = this.currentStep();
    const latestBeat: PickupBeat | null = this.latestPickedStep()?.pickupBeat ?? null;
    const nextBeat: PickupBeat | null = this.nextPickupStep()?.pickupBeat ?? null;

    // Cuántas cartas se han retirado de cada montón hasta currentStep
    const takenByBeat: Record<PickupBeat, number> = { 1: 0, 2: 0, 3: 0 };
    for (let i = 0; i < stepCount; i++) {
      takenByBeat[PICKUP_STEPS[i].pickupBeat]++;
    }

    return TABLE_PILES_LEFT_TO_RIGHT.map((pile) => {
      const taken = takenByBeat[pile.pickupBeat];
      const remainingCount = Math.max(0, pile.cardCount - taken);
      const visibleTopCard =
        remainingCount > 0 ? (pile.cardsTopToBottom[taken] ?? null) : null;
      const topSuitMeta = visibleTopCard ? SUIT_BY_CODE[visibleTopCard.suit] : null;

      return {
        pile,
        remainingCount,
        visibleTopCard,
        topSuitMeta,
        isJustPickedFrom: latestBeat === pile.pickupBeat,
        isNextToPick: nextBeat === pile.pickupBeat,
      };
    });
  });

  protected readonly recentPickedChips = computed<readonly SequenceChip[]>(() => {
    const count = this.currentStep();
    if (count === 0) {
      return [];
    }
    const startIdx = Math.max(0, count - 13);
    const items: SequenceChip[] = [];
    for (let i = startIdx; i < count; i++) {
      const step = PICKUP_STEPS[i];
      items.push({
        stepNumber: step.stepNumber,
        pickupBeat: step.pickupBeat,
        card: step.card,
        suitMeta: SUIT_BY_CODE[step.card.suit],
        isLatest: i === count - 1,
      });
    }
    return items;
  });

  protected readonly promptMessage = computed<{
    readonly badge: string;
    readonly title: string;
    readonly detail: string;
    readonly isDone: boolean;
  }>(() => {
    const prompts = this.i18n.t().lesson1.trainer.prompts;
    const count = this.currentStep();
    const latest = this.latestPickedStep();
    const next = this.nextPickupStep();

    if (count === 0 && next) {
      return {
        badge: prompts.readyBadge,
        title: this.i18n.format(prompts.readyTitle, {
          beat: this.beatWord(next.pickupBeat),
          card: this.i18n.cardFullName(next.card),
          position: this.positionLower(next.pickupBeat),
        }),
        detail: prompts.readyDetail,
        isDone: false,
      };
    }

    if (count >= DECK_SIZE && latest) {
      return {
        badge: prompts.doneBadge,
        title: this.i18n.format(prompts.doneTitle, {
          card: this.i18n.cardFullName(latest.card),
        }),
        detail: prompts.doneDetail,
        isDone: true,
      };
    }

    if (latest && next) {
      return {
        badge: this.i18n.format(prompts.activeBadge, {
          beat: this.beatWord(latest.pickupBeat),
          round: latest.roundNumber,
          count,
        }),
        title: this.i18n.format(prompts.activeTitle, {
          card: this.i18n.cardFullName(latest.card),
        }),
        detail: this.i18n.format(prompts.activeDetail, {
          beat: this.beatWord(next.pickupBeat),
          position: this.positionLower(next.pickupBeat),
          card: this.i18n.cardFullName(next.card),
        }),
        isDone: false,
      };
    }

    return {
      badge: prompts.fallbackBadge,
      title: prompts.fallbackTitle,
      detail: '',
      isDone: false,
    };
  });

  constructor() {
    this.destroyRef.onDestroy(() => this.stopPlayback());
  }

  protected beatWord(beat: PickupBeat): string {
    return this.i18n.t().lesson1.beats[String(beat) as '1' | '2' | '3'];
  }

  protected positionLabel(beat: PickupBeat): string {
    return this.i18n.t().lesson1.positions[String(beat) as '1' | '2' | '3'];
  }

  protected positionLower(beat: PickupBeat): string {
    return this.i18n.t().lesson1.positionsLower[String(beat) as '1' | '2' | '3'];
  }

  togglePlayback(): void {
    if (this.isPlaying()) {
      this.stopPlayback();
      return;
    }

    if (this.currentStep() >= DECK_SIZE) {
      this.currentStep.set(0);
    }

    this.startPlayback();
  }

  stepForward(): void {
    this.stopPlayback();
    this.advanceTo(Math.min(DECK_SIZE, this.currentStep() + 1));
  }

  stepForwardTrio(): void {
    this.stopPlayback();
    const current = this.currentStep();
    if (current >= DECK_SIZE) {
      return;
    }
    // Completa el trío actual («UNO, DOS, TRES») o avanza las 3 siguientes
    const remainder = current % 3;
    const delta = remainder === 0 ? 3 : 3 - remainder;
    this.advanceTo(Math.min(DECK_SIZE, current + delta));
  }

  stepBackward(): void {
    this.stopPlayback();
    this.currentStep.set(Math.max(0, this.currentStep() - 1));
  }

  resetTrainer(): void {
    this.stopPlayback();
    this.currentStep.set(0);
  }

  jumpToStep(step: number): void {
    this.stopPlayback();
    const clamped = Math.max(0, Math.min(DECK_SIZE, step));
    this.advanceTo(clamped);
  }

  setCadence(newCadence: CadenceSpeed): void {
    this.cadence.set(newCadence);
    if (this.isPlaying()) {
      this.stopPlayback();
      this.startPlayback();
    }
  }

  private advanceTo(targetStep: number): void {
    this.currentStep.set(targetStep);
    if (targetStep === DECK_SIZE) {
      this.completedDeck.emit();
    }
  }

  private startPlayback(): void {
    this.isPlaying.set(true);
    const intervalMs = CADENCE_INTERVALS[this.cadence()] ?? 2200;

    if (this.currentStep() === 0) {
      this.advanceTo(1);
    }

    this.timerId = setInterval(() => {
      const next = this.currentStep() + 1;
      if (next >= DECK_SIZE) {
        this.advanceTo(DECK_SIZE);
        this.stopPlayback();
        return;
      }
      this.advanceTo(next);
    }, intervalMs);
  }

  private stopPlayback(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    this.isPlaying.set(false);
  }
}

