import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../i18n/i18n.service';
import { LanguageSwitcher } from '../../i18n/language-switcher';
import { Icon } from '../../icon';
import {
  CARD_RANKS,
  CardValue,
  SspCard,
  SUIT_BY_CODE,
  SUITS,
  SuitCode,
  SuitMeta,
} from '../../ssp/ssp-stack';
import { SuitIcon } from '../../ssp/suit-icon';
import { CourseProgressService } from '../course-progress.service';
import {
  ASSEMBLY_PILES_BY_SEPARATION,
  getFollowingSspCards,
  getSspCardBySuitAndValue,
  PickupBeat,
  PREPARATION_PACKETS_TOP_TO_BOTTOM,
  TABLE_PILES_LEFT_TO_RIGHT,
} from './lesson1-assembly';
import { PickupTrainer } from './pickup-trainer';

type StepNumber = 1 | 2 | 3 | 4;

interface GuidedStepSummary {
  readonly number: StepNumber;
  readonly sectionId: string;
  readonly shortLabel: string;
}

interface RankOption {
  readonly value: CardValue;
  readonly rank: string;
  readonly label: string;
}

@Component({
  selector: 'app-lesson1',
  imports: [RouterLink, Icon, SuitIcon, PickupTrainer, LanguageSwitcher],
  templateUrl: './lesson1.html',
  styleUrl: './lesson1.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Lesson1 {
  protected readonly progress = inject(CourseProgressService);
  protected readonly i18n = inject(I18nService);
  private readonly document = inject(DOCUMENT);

  protected readonly suits = SUITS;
  protected readonly suitByCode = SUIT_BY_CODE;
  protected readonly preparationPackets = PREPARATION_PACKETS_TOP_TO_BOTTOM;
  protected readonly separationPiles = ASSEMBLY_PILES_BY_SEPARATION;
  protected readonly tablePilesLeftToRight = TABLE_PILES_LEFT_TO_RIGHT;

  protected readonly rankOptions = computed<readonly RankOption[]>(() =>
    CARD_RANKS.map((item) => ({
      value: item.value,
      rank: item.rank,
      label: this.i18n.rankName(item.value),
    })),
  );

  protected readonly valueSequencePreview = computed<readonly string[]>(
    () => this.i18n.t().lesson1.step3.valueSequence,
  );

  protected readonly guidedSteps = computed<readonly GuidedStepSummary[]>(() => {
    const steps = this.i18n.t().lesson1.hero.steps;
    return [
      { number: 1, sectionId: 'paso-1', shortLabel: steps['1'] },
      { number: 2, sectionId: 'paso-2', shortLabel: steps['2'] },
      { number: 3, sectionId: 'paso-3', shortLabel: steps['3'] },
      { number: 4, sectionId: 'paso-4', shortLabel: steps['4'] },
    ];
  });

  protected readonly completedSteps = signal<Readonly<Record<StepNumber, boolean>>>({
    1: false,
    2: false,
    3: false,
    4: false,
  });

  protected readonly checkerSuit = signal<SuitCode>('D');
  protected readonly checkerValue = signal<CardValue>(13);

  protected readonly isLessonCompleted = computed<boolean>(() =>
    this.progress.isLessonCompleted('leccion-1'),
  );

  protected readonly completedStepCount = computed<number>(() => {
    const state = this.completedSteps();
    return ([1, 2, 3, 4] as const).filter((step) => state[step]).length;
  });

  protected readonly selectedCheckerCard = computed<SspCard>(() =>
    getSspCardBySuitAndValue(this.checkerSuit(), this.checkerValue()),
  );

  protected readonly selectedCheckerSuitMeta = computed<SuitMeta>(
    () => SUIT_BY_CODE[this.checkerSuit()],
  );

  protected readonly followingCards = computed<readonly SspCard[]>(() =>
    getFollowingSspCards(this.selectedCheckerCard(), 6),
  );

  constructor() {
    this.progress.recordLessonVisit('leccion-1');
  }

  protected packetCopy(suit: SuitCode): {
    readonly suitDisplayName: string;
    readonly stackLayerLabel: string;
    readonly instruction: string;
  } {
    return this.i18n.t().lesson1.step1.packets[suit];
  }

  protected pileCopy(order: 1 | 2 | 3): {
    readonly tablePositionLabel: string;
    readonly cutLandmarkHint: string;
  } {
    return this.i18n.t().lesson1.step2.piles[String(order) as '1' | '2' | '3'];
  }

  protected beatWord(beat: PickupBeat): string {
    return this.i18n.t().lesson1.beats[String(beat) as '1' | '2' | '3'];
  }

  protected isStepDone(step: StepNumber): boolean {
    return this.completedSteps()[step];
  }

  protected toggleStepDone(step: StepNumber): void {
    this.completedSteps.update((prev) => ({
      ...prev,
      [step]: !prev[step],
    }));
  }

  protected markStepAndGoNext(step: StepNumber, nextSectionId: string): void {
    this.completedSteps.update((prev) => ({
      ...prev,
      [step]: true,
    }));
    this.scrollToSection(nextSectionId);
  }

  protected onTrainerCompleted(): void {
    this.completedSteps.update((prev) => ({
      ...prev,
      3: true,
    }));
  }

  protected scrollToSection(sectionId: string): void {
    const target = this.document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      target.focus({ preventScroll: true });
    }
  }

  protected selectCheckerSuit(suit: SuitCode): void {
    this.checkerSuit.set(suit);
  }

  protected selectCheckerValue(value: CardValue): void {
    this.checkerValue.set(value);
  }

  protected setCheckerPreset(preset: 'freshFlip' | 'canonicalStart'): void {
    if (preset === 'freshFlip') {
      // Recién volteada tras recoger: KP quedó en la cara inferior -> arriba empieza en 9C, 5T, AD...
      this.checkerSuit.set('P');
      this.checkerValue.set(13);
    } else {
      // Posición canónica inicial: KD en la cara inferior -> arriba empieza en 9P, 5C, AT...
      this.checkerSuit.set('D');
      this.checkerValue.set(13);
    }
  }

  protected completeLesson(): void {
    this.completedSteps.set({ 1: true, 2: true, 3: true, 4: true });
    this.progress.markLessonCompleted('leccion-1');
  }
}

