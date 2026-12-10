import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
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
  imports: [RouterLink, Icon, SuitIcon],
  templateUrl: './shuffled-deck.html',
  styleUrl: './shuffled-deck.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShuffledDeck {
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

  protected readonly cardAriaLabel = computed(() => {
    const card = this.currentCard();
    if (!card) {
      return '';
    }
    const position = this.currentIndex() + 1;
    if (position === DECK_SIZE) {
      return `${card.fullName}. Última carta (${position} de ${DECK_SIZE}). Pulsa para finalizar la baraja.`;
    }
    return `${card.fullName}. Carta ${position} de ${DECK_SIZE}. Pulsa para mostrar la siguiente carta.`;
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
