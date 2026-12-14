import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../i18n/i18n.service';
import { LanguageSwitcher } from '../../i18n/language-switcher';
import { Icon } from '../../icon';
import {
  CARD_RANKS,
  CardValue,
  getNextSspCard,
  getSspCardByValueAndSuit,
  SSP_STACK,
  SspCard,
  SuitCode,
} from '../../ssp/ssp-stack';
import { SuitIcon } from '../../ssp/suit-icon';
import { CourseProgressService } from '../course-progress.service';
import { describeIndexTransition } from '../lesson2/next-index-trainer';
import { SUIT_CHOICE_OPTIONS } from '../lesson3/suit-order-trainer';
import { getCardDeckInkHex, NextCardTrainer } from './next-card-trainer';

interface SequenceExampleStep {
  readonly from: SspCard;
  readonly to: SspCard;
  readonly isSuitJump: boolean;
  readonly summary: string;
}

@Component({
  selector: 'app-lesson4',
  imports: [RouterLink, Icon, SuitIcon, NextCardTrainer, LanguageSwitcher],
  templateUrl: './lesson4.html',
  styleUrl: './lesson4.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Lesson4 {
  protected readonly progress = inject(CourseProgressService);
  protected readonly i18n = inject(I18nService);
  private readonly document = inject(DOCUMENT);

  protected readonly ranks = CARD_RANKS;
  protected readonly suitOptions = SUIT_CHOICE_OPTIONS;

  protected readonly inspectedValue = signal<CardValue>(9);
  protected readonly inspectedSuit = signal<SuitCode>('P');

  protected readonly isLessonCompleted = computed<boolean>(() =>
    this.progress.isLessonCompleted('leccion-4'),
  );

  protected readonly openingSteps = computed<readonly SequenceExampleStep[]>(() => {
    const steps = this.i18n.t().lesson4.sequence.steps;
    return [
      {
        from: SSP_STACK[0], // 9P
        to: SSP_STACK[1], // 5C
        isSuitJump: false,
        summary: steps.step1,
      },
      {
        from: SSP_STACK[1], // 5C
        to: SSP_STACK[2], // AT
        isSuitJump: false,
        summary: steps.step2,
      },
      {
        from: SSP_STACK[2], // AT
        to: SSP_STACK[3], // 10P
        isSuitJump: true,
        summary: steps.step3,
      },
      {
        from: SSP_STACK[3], // 10P
        to: SSP_STACK[4], // 6C
        isSuitJump: false,
        summary: steps.step4,
      },
    ];
  });

  protected readonly inspectedFromCard = computed<SspCard>(() =>
    getSspCardByValueAndSuit(this.inspectedValue(), this.inspectedSuit()),
  );

  protected readonly inspectedToCard = computed<SspCard>(() =>
    getNextSspCard(this.inspectedFromCard()),
  );

  protected readonly inspectedIsLowValue = computed<boolean>(
    () => this.inspectedFromCard().value <= 4,
  );

  protected readonly inspectedIndexDetail = computed(() =>
    describeIndexTransition(this.inspectedFromCard().value),
  );

  protected readonly inspectedSuitDetail = computed<string>(() => {
    const fromCard = this.inspectedFromCard();
    const toCard = this.inspectedToCard();
    const fromSuitName = this.i18n.suitName(fromCard.suit);
    const toSuitName = this.i18n.suitName(toCard.suit);
    const t = this.i18n.t().lesson4.inspector;

    if (fromCard.value <= 4) {
      const colorWord =
        fromCard.suit === 'P' || fromCard.suit === 'T' ? t.colorBlack : t.colorRed;
      return this.i18n.format(t.suitDetailJump, {
        from: fromSuitName,
        to: toSuitName,
        color: colorWord,
      });
    }
    return this.i18n.format(t.suitDetailGeneral, {
      from: fromSuitName,
      to: toSuitName,
    });
  });

  constructor() {
    this.progress.recordLessonVisit('leccion-4');
  }

  protected cardInkHex(suit: SuitCode): string {
    return getCardDeckInkHex(suit);
  }

  protected inspectCard(card: SspCard): void {
    this.inspectedValue.set(card.value);
    this.inspectedSuit.set(card.suit);
  }

  protected selectInspectorValue(value: CardValue): void {
    this.inspectedValue.set(value);
  }

  protected selectInspectorSuit(suit: SuitCode): void {
    this.inspectedSuit.set(suit);
  }

  protected scrollToSection(sectionId: string): void {
    const target = this.document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      target.focus({ preventScroll: true });
    }
  }

  protected completeLesson(): void {
    this.progress.markLessonCompleted('leccion-4');
  }
}
