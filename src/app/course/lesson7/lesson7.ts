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
  SSP_STACK,
  SspCard,
  SuitCode,
} from '../../ssp/ssp-stack';
import { SuitIcon } from '../../ssp/suit-icon';
import { CourseProgressService } from '../course-progress.service';
import { SUIT_CHOICE_OPTIONS } from '../lesson3/suit-order-trainer';
import { getCardDeckInkHex } from '../lesson4/next-card-trainer';
import {
  AbsolutePositionBreakdown,
  describeAbsolutePosition,
  InternalPositionNumber,
} from '../lesson6/internal-position-trainer';
import { PHYSICAL_TOLERANCE_CARDS, RiffleCutTrainer } from './riffle-cut-trainer';

export type KingdomZoneId = 'start' | 'middle' | 'end';

export interface KingdomZoneMeta {
  readonly id: KingdomZoneId;
  readonly label: string;
  readonly rangeText: string;
  readonly indicesText: string;
  readonly tactileTip: string;
  readonly badgeBg: string;
  readonly badgeText: string;
}

export interface LandmarkKingView {
  readonly position: 13 | 26 | 39 | 52;
  readonly fractionLabel: string;
  readonly card: SspCard;
  readonly note: string;
}

type TactileExampleKey = '7D' | 'KC' | 'AT' | '8P';

export interface TactileExampleItem {
  readonly key: TactileExampleKey;
  readonly card: SspCard;
  readonly summary: string;
}

export const KINGDOM_ZONES: readonly KingdomZoneMeta[] = [
  {
    id: 'start',
    label: 'Principio del reino',
    rangeText: 'Posiciones 1.ª a 4.ª',
    indicesText: 'Índices 9 (1.ª), 5 (2.ª), A (3.ª) y 10 (4.ª)',
    tactileTip: 'Corta al Rey del bloque anterior y riflea apenas 1 a 4 cartas hacia abajo.',
    badgeBg: '#edf2eb',
    badgeText: '#397153',
  },
  {
    id: 'middle',
    label: 'Centro del reino',
    rangeText: 'Posiciones 5.ª a 9.ª',
    indicesText: 'Índices 6 (5.ª), 2 (6.ª), J (7.ª), 7 (8.ª) y 3 (9.ª)',
    tactileTip: 'Apunta a la mitad del cuarto de 13 cartas y ajusta con un rifleado corto.',
    badgeBg: '#fdf0e5',
    badgeText: '#9c4c1f',
  },
  {
    id: 'end',
    label: 'Final del reino',
    rangeText: 'Posiciones 10.ª a 13.ª',
    indicesText: 'Índices Q (10.ª), 8 (11.ª), 4 (12.ª) y K (13.ª)',
    tactileTip: 'Apunta casi al Rey que cierra ese bloque y retrocede de 0 a 3 cartas.',
    badgeBg: '#f0eef9',
    badgeText: '#5b4b8a',
  },
] as const;

const ZONE_BY_ID: Readonly<Record<KingdomZoneId, KingdomZoneMeta>> = {
  start: KINGDOM_ZONES[0],
  middle: KINGDOM_ZONES[1],
  end: KINGDOM_ZONES[2],
};

export function getRelativeKingdomZone(internalPos: InternalPositionNumber): KingdomZoneMeta {
  if (internalPos <= 4) {
    return ZONE_BY_ID.start;
  }
  if (internalPos <= 9) {
    return ZONE_BY_ID.middle;
  }
  return ZONE_BY_ID.end;
}

const LANDMARK_KING_SLOTS: readonly {
  readonly position: 13 | 26 | 39 | 52;
  readonly card: SspCard;
}[] = [
  { position: 13, card: SSP_STACK[12] },
  { position: 26, card: SSP_STACK[25] },
  { position: 39, card: SSP_STACK[38] },
  { position: 52, card: SSP_STACK[51] },
] as const;

const TACTILE_EXAMPLE_SLOTS: readonly {
  readonly key: TactileExampleKey;
  readonly card: SspCard;
}[] = [
  { key: '7D', card: getSspCardByValueAndSuit(7, 'D') },
  { key: 'KC', card: getSspCardByValueAndSuit(13, 'C') },
  { key: 'AT', card: getSspCardByValueAndSuit(1, 'T') },
  { key: '8P', card: getSspCardByValueAndSuit(8, 'P') },
] as const;

@Component({
  selector: 'app-lesson7',
  imports: [RouterLink, Icon, SuitIcon, LanguageSwitcher, RiffleCutTrainer],
  templateUrl: './lesson7.html',
  styleUrl: './lesson7.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Lesson7 {
  protected readonly progress = inject(CourseProgressService);
  protected readonly i18n = inject(I18nService);
  private readonly document = inject(DOCUMENT);

  protected readonly ranks = CARD_RANKS;
  protected readonly suitOptions = SUIT_CHOICE_OPTIONS;
  protected readonly toleranceLimit = PHYSICAL_TOLERANCE_CARDS;

  protected readonly landmarkKings = computed<readonly LandmarkKingView[]>(() => {
    const landmarks = this.i18n.t().lesson7.landmarks;
    return LANDMARK_KING_SLOTS.map(({ position, card }) => {
      const copy = landmarks[`${position}`];
      return {
        position,
        card,
        fractionLabel: copy.fractionLabel,
        note: this.i18n.format(copy.note, { tolerance: PHYSICAL_TOLERANCE_CARDS }),
      };
    });
  });

  protected readonly kingdomZones = computed<readonly KingdomZoneMeta[]>(() => {
    const zones = this.i18n.t().lesson7.tactile.zones;
    return KINGDOM_ZONES.map((zone) => ({
      ...zone,
      ...zones[zone.id],
    }));
  });

  protected readonly tactileExamples = computed<readonly TactileExampleItem[]>(() => {
    const examples = this.i18n.t().lesson7.tactile.examples;
    return TACTILE_EXAMPLE_SLOTS.map(({ key, card }) => ({
      key,
      card,
      summary: examples[key],
    }));
  });

  protected readonly inspectedValue = signal<CardValue>(7);
  protected readonly inspectedSuit = signal<SuitCode>('D');

  protected readonly isLessonCompleted = computed<boolean>(() =>
    this.progress.isLessonCompleted('leccion-7'),
  );

  protected readonly inspectedCard = computed<SspCard>(() =>
    getSspCardByValueAndSuit(this.inspectedValue(), this.inspectedSuit()),
  );

  protected readonly inspectedBreakdown = computed<AbsolutePositionBreakdown>(() =>
    describeAbsolutePosition(this.inspectedCard()),
  );

  protected readonly inspectedZone = computed<KingdomZoneMeta>(() => {
    const base = getRelativeKingdomZone(this.inspectedBreakdown().internalPosition);
    const localized = this.i18n.t().lesson7.tactile.zones[base.id];
    return {
      ...base,
      ...localized,
    };
  });

  constructor() {
    this.progress.recordLessonVisit('leccion-7');
  }

  protected cardInkHex(suit: SuitCode): string {
    return getCardDeckInkHex(suit);
  }

  protected kingdomName(suit: SuitCode): string {
    return this.i18n.t().lesson6.kingdoms[suit].name;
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
    this.progress.markLessonCompleted('leccion-7');
  }
}
