import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../i18n/i18n.service';
import { LanguageSwitcher } from '../../i18n/language-switcher';
import { Icon } from '../../icon';
import { DECK_SIZE, SSP_STACK, SspCard, SuitCode } from '../../ssp/ssp-stack';
import { SuitIcon } from '../../ssp/suit-icon';

/**
 * Devuelve una nueva copia de las cartas mezcladas mediante Fisher-Yates.
 */
export function shuffleDeck(
  cards: readonly SspCard[],
  randomFn: () => number = Math.random,
): readonly SspCard[] {
  const result = [...cards];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(randomFn() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function isRedSuit(suit: SuitCode): boolean {
  return suit === 'C' || suit === 'D';
}

@Component({
  selector: 'app-shuffled-deck',
  imports: [RouterLink, Icon, SuitIcon, LanguageSwitcher],
  templateUrl: './shuffled-deck.html',
  styleUrl: './shuffled-deck.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShuffledDeck {
  protected readonly i18n = inject(I18nService);

  protected readonly deckSize = DECK_SIZE;
  protected readonly deck = signal<readonly SspCard[]>(shuffleDeck(SSP_STACK));
  protected readonly currentIndex = signal(0);

  protected readonly isCompleted = computed(() => this.currentIndex() >= DECK_SIZE);

  protected readonly canGoPrevious = computed(() => this.currentIndex() > 0);

  protected readonly currentCard = computed<SspCard | null>(() => {
    const index = this.currentIndex();
    return index < DECK_SIZE ? this.deck()[index] : null;
  });

  protected readonly shownCount = computed(() =>
    Math.min(this.currentIndex() + 1, DECK_SIZE),
  );

  protected readonly progressPercent = computed(() =>
    Math.round((this.currentIndex() / DECK_SIZE) * 100),
  );

  protected readonly completedStatusText = computed(() =>
    this.i18n.format(this.i18n.t().tools.shuffledDeck.completedStatus, { total: DECK_SIZE }),
  );

  protected readonly completionDescriptionText = computed(() =>
    this.i18n.format(this.i18n.t().tools.shuffledDeck.completionText, { total: DECK_SIZE }),
  );

  protected readonly cardAriaLabel = computed(() => {
    const card = this.currentCard();
    if (!card) {
      return '';
    }
    const position = this.currentIndex() + 1;
    const cardName = this.i18n.cardFullName(card);
    const strings = this.i18n.t().tools.shuffledDeck;
    const template = position === DECK_SIZE ? strings.lastCardAria : strings.nextCardAria;
    return this.i18n.format(template, {
      card: cardName,
      position,
      total: DECK_SIZE,
    });
  });

  protected isRed(suit: SuitCode): boolean {
    return isRedSuit(suit);
  }

  protected nextCard(): void {
    if (this.currentIndex() < DECK_SIZE) {
      this.currentIndex.update((index) => index + 1);
    }
  }

  protected previousCard(): void {
    if (this.currentIndex() > 0) {
      this.currentIndex.update((index) => index - 1);
    }
  }

  protected shuffle(): void {
    this.deck.set(shuffleDeck(SSP_STACK));
    this.currentIndex.set(0);
  }
}
