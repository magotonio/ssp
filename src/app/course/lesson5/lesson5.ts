import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../i18n/i18n.service';
import { LanguageSwitcher } from '../../i18n/language-switcher';
import { Icon } from '../../icon';
import {
  CARD_RANKS,
  CardValue,
  getSspCardByValueAndSuit,
  SSP_STACK,
  SspCard,
  SuitCode,
} from '../../ssp/ssp-stack';
import { SuitIcon } from '../../ssp/suit-icon';
import { CourseProgressService } from '../course-progress.service';
import { SUIT_CHOICE_OPTIONS } from '../lesson3/suit-order-trainer';
import { getCardDeckInkHex } from '../lesson4/next-card-trainer';
import {
  describeLocalizedKingdomClassification,
  getCardCharacter,
  KINGDOM_BY_SUIT,
  KINGDOMS,
  KingdomCharacterMeta,
  KingdomMeta,
  KingdomTrainer,
  LocalizedKingdomClassification,
} from './kingdom-trainer';

interface KingdomExampleItem {
  readonly card: SspCard;
  readonly summary: string;
}

interface KingdomBlockCardView {
  readonly card: SspCard;
  readonly character: KingdomCharacterMeta;
  readonly characterSingular: string;
  readonly inkHex: string;
}

@Component({
  selector: 'app-lesson5',
  imports: [RouterLink, Icon, SuitIcon, KingdomTrainer, LanguageSwitcher],
  templateUrl: './lesson5.html',
  styleUrl: './lesson5.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Lesson5 {
  protected readonly progress = inject(CourseProgressService);
  protected readonly i18n = inject(I18nService);
  private readonly document = inject(DOCUMENT);

  protected readonly kingdoms = KINGDOMS;
  protected readonly ranks = CARD_RANKS;
  protected readonly suitOptions = SUIT_CHOICE_OPTIONS;

  protected readonly selectedBlockSuit = signal<SuitCode>('P');
  protected readonly inspectedValue = signal<CardValue>(10);
  protected readonly inspectedSuit = signal<SuitCode>('C');

  protected readonly isLessonCompleted = computed<boolean>(() =>
    this.progress.isLessonCompleted('leccion-5'),
  );

  protected readonly examples = computed<readonly KingdomExampleItem[]>(() => {
    const ex = this.i18n.t().lesson5.inspector.examples;
    return [
      { card: getSspCardByValueAndSuit(10, 'C'), summary: ex['10C'] },
      { card: getSspCardByValueAndSuit(13, 'T'), summary: ex['KT'] },
      { card: getSspCardByValueAndSuit(3, 'C'), summary: ex['3C'] },
      { card: getSspCardByValueAndSuit(2, 'T'), summary: ex['2T'] },
      { card: getSspCardByValueAndSuit(8, 'C'), summary: ex['8C'] },
      { card: getSspCardByValueAndSuit(5, 'T'), summary: ex['5T'] },
      { card: getSspCardByValueAndSuit(7, 'D'), summary: ex['7D'] },
      { card: getSspCardByValueAndSuit(6, 'P'), summary: ex['6P'] },
    ];
  });

  protected readonly selectedKingdomBlock = computed<KingdomMeta>(
    () => KINGDOM_BY_SUIT[this.selectedBlockSuit()],
  );

  protected readonly selectedBlockCards = computed<readonly KingdomBlockCardView[]>(() => {
    const block = this.selectedKingdomBlock();
    const characters = this.i18n.t().lesson5.characters;
    return SSP_STACK.slice(block.startPosition - 1, block.endPosition).map((card) => {
      const character = getCardCharacter(card.value);
      return {
        card,
        character,
        characterSingular: characters[character.id].singular,
        inkHex: getCardDeckInkHex(card.suit),
      };
    });
  });

  protected readonly inspectedCard = computed<SspCard>(() =>
    getSspCardByValueAndSuit(this.inspectedValue(), this.inspectedSuit()),
  );

  protected readonly inspectedDetail = computed<LocalizedKingdomClassification>(() =>
    describeLocalizedKingdomClassification(this.inspectedCard(), this.i18n),
  );

  constructor() {
    this.progress.recordLessonVisit('leccion-5');
  }

  protected cardInkHex(suit: SuitCode): string {
    return getCardDeckInkHex(suit);
  }

  protected selectKingdomBlock(suit: SuitCode): void {
    this.selectedBlockSuit.set(suit);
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
    this.progress.markLessonCompleted('leccion-5');
  }
}
