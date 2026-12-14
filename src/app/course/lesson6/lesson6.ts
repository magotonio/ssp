import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../../icon';
import { I18nService } from '../../i18n/i18n.service';
import { LanguageSwitcher } from '../../i18n/language-switcher';
import {
  CARD_RANKS,
  CardValue,
  getSspCardByValueAndSuit,
  SspCard,
  SuitCode,
} from '../../ssp/ssp-stack';
import { SuitIcon } from '../../ssp/suit-icon';
import { CourseProgressService } from '../course-progress.service';
import { SUIT_CHOICE_OPTIONS } from '../lesson3/suit-order-trainer';
import { getCardDeckInkHex } from '../lesson4/next-card-trainer';
import { KINGDOMS, KingdomMeta } from '../lesson5/kingdom-trainer';
import {
  AbsolutePositionBreakdown,
  describeAbsolutePosition,
  getKingdomOffset,
  INTERNAL_POSITION_RULES,
  InternalPositionRuleMeta,
  InternalPositionTrainer,
  KingdomOffsetValue,
} from './internal-position-trainer';
import { StudyFlashcards } from './study-flashcards';

interface KingdomOffsetView {
  readonly kingdom: KingdomMeta;
  readonly offset: KingdomOffsetValue;
  readonly offsetLabel: string;
}

type MnemonicCardKey = '5' | '6_7' | '8' | '10' | '11' | '12';

interface MnemonicAssociationCard {
  readonly key: MnemonicCardKey;
  readonly badgeRank: string;
  readonly positionLabel: string;
  readonly title: string;
  readonly description: string;
  readonly inspectValue: CardValue;
}

type AbsoluteExampleKey = '9P' | '10C' | '7D' | 'AC';

interface AbsoluteExampleItem {
  readonly key: AbsoluteExampleKey;
  readonly card: SspCard;
  readonly summary: string;
}

const MNEMONIC_CARD_SLOTS: readonly { readonly key: MnemonicCardKey; readonly inspectValue: CardValue }[] = [
  { key: '5', inspectValue: 5 },
  { key: '6_7', inspectValue: 6 },
  { key: '8', inspectValue: 8 },
  { key: '10', inspectValue: 10 },
  { key: '11', inspectValue: 11 },
  { key: '12', inspectValue: 12 },
] as const;

const ABSOLUTE_EXAMPLE_SLOTS: readonly { readonly key: AbsoluteExampleKey; readonly card: SspCard }[] = [
  { key: '9P', card: getSspCardByValueAndSuit(9, 'P') },
  { key: '10C', card: getSspCardByValueAndSuit(10, 'C') },
  { key: '7D', card: getSspCardByValueAndSuit(7, 'D') },
  { key: 'AC', card: getSspCardByValueAndSuit(1, 'C') },
] as const;

@Component({
  selector: 'app-lesson6',
  imports: [RouterLink, Icon, SuitIcon, LanguageSwitcher, InternalPositionTrainer, StudyFlashcards],
  templateUrl: './lesson6.html',
  styleUrl: './lesson6.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Lesson6 {
  protected readonly progress = inject(CourseProgressService);
  protected readonly i18n = inject(I18nService);
  private readonly document = inject(DOCUMENT);

  protected readonly ranks = CARD_RANKS;
  protected readonly suitOptions = SUIT_CHOICE_OPTIONS;

  protected readonly directMathRules: readonly InternalPositionRuleMeta[] =
    INTERNAL_POSITION_RULES.filter((r) => r.mathAdjustment === 'direct');
  protected readonly minus13MathRules: readonly InternalPositionRuleMeta[] =
    INTERNAL_POSITION_RULES.filter((r) => r.mathAdjustment === 'minus13');
  protected readonly minus26MathRules: readonly InternalPositionRuleMeta[] =
    INTERNAL_POSITION_RULES.filter((r) => r.mathAdjustment === 'minus26');

  protected readonly mnemonicAssociations = computed<readonly MnemonicAssociationCard[]>(() => {
    const cards = this.i18n.t().lesson6.mnemonic.cards;
    return MNEMONIC_CARD_SLOTS.map(({ key, inspectValue }) => ({
      key,
      inspectValue,
      ...cards[key],
    }));
  });

  protected readonly absoluteExamples = computed<readonly AbsoluteExampleItem[]>(() => {
    const examples = this.i18n.t().lesson6.inspector.examples;
    return ABSOLUTE_EXAMPLE_SLOTS.map(({ key, card }) => ({
      key,
      card,
      summary: examples[key],
    }));
  });

  protected readonly kingdomOffsets: readonly KingdomOffsetView[] = KINGDOMS.map((kingdom) => {
    const offset = getKingdomOffset(kingdom.suit);
    return {
      kingdom,
      offset,
      offsetLabel: `+${offset}`,
    };
  });

  protected readonly inspectedValue = signal<CardValue>(10);
  protected readonly inspectedSuit = signal<SuitCode>('C');

  protected readonly isLessonCompleted = computed<boolean>(() =>
    this.progress.isLessonCompleted('leccion-6'),
  );

  protected readonly inspectedCard = computed<SspCard>(() =>
    getSspCardByValueAndSuit(this.inspectedValue(), this.inspectedSuit()),
  );

  protected readonly inspectedBreakdown = computed<AbsolutePositionBreakdown>(() =>
    describeAbsolutePosition(this.inspectedCard()),
  );

  protected readonly inspectedRuleCopy = computed(
    () => this.i18n.t().lesson6.rules[`${this.inspectedValue()}`],
  );

  constructor() {
    this.progress.recordLessonVisit('leccion-6');
  }

  protected cardInkHex(suit: SuitCode): string {
    return getCardDeckInkHex(suit);
  }

  protected kingdomCopy(suit: SuitCode) {
    return this.i18n.t().lesson6.kingdoms[suit];
  }

  protected selectInspectorValue(value: CardValue): void {
    this.inspectedValue.set(value);
  }

  protected selectInspectorSuit(suit: SuitCode): void {
    this.inspectedSuit.set(suit);
  }

  protected inspectCard(card: SspCard): void {
    this.inspectedValue.set(card.value);
    this.inspectedSuit.set(card.suit);
  }

  protected scrollToSection(sectionId: string): void {
    const target = this.document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      target.focus({ preventScroll: true });
    }
  }

  protected completeLesson(): void {
    this.progress.markLessonCompleted('leccion-6');
  }
}
