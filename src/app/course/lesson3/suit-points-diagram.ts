import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../i18n/i18n.service';
import { getNextSuit, SuitCode } from '../../ssp/ssp-stack';
import { SuitIcon } from '../../ssp/suit-icon';

export interface SuitPointMarker {
  readonly number: 1 | 2 | 3 | 4;
  readonly tipX: number;
  readonly tipY: number;
  readonly badgeX: number;
  readonly badgeY: number;
  readonly lineX1: number;
  readonly lineY1: number;
  readonly lineX2: number;
  readonly lineY2: number;
  readonly highlightArc?: string;
}

interface SuitAnatomyGeometry {
  readonly code: SuitCode;
  readonly order: 1 | 2 | 3 | 4;
  readonly isBlack: boolean;
  readonly isOdd: boolean;
  readonly inkHex: string;
  readonly cardTintBg: string;
  readonly cardTintBorder: string;
  readonly stemNote: boolean;
  readonly markers: readonly SuitPointMarker[];
}

export interface SuitAnatomyItem extends SuitAnatomyGeometry {
  readonly displayName: string;
  readonly shortHint: string;
  readonly countBadge: string;
  readonly deckColorLabel: string;
  readonly parityLabel: string;
  readonly featureKindLabel: string;
  readonly explanation: string;
}

const SUIT_ANATOMY_GEOMETRY: readonly SuitAnatomyGeometry[] = [
  {
    code: 'P',
    order: 1,
    isBlack: true,
    isOdd: true,
    inkHex: '#18181b',
    cardTintBg: '#f8fafc',
    cardTintBorder: '#cbd5e1',
    stemNote: true,
    markers: [
      {
        number: 1,
        tipX: 110,
        tipY: 44,
        badgeX: 110,
        badgeY: 16,
        lineX1: 110,
        lineY1: 27.5,
        lineX2: 110,
        lineY2: 40,
      },
    ],
  },
  {
    code: 'C',
    order: 2,
    isBlack: false,
    isOdd: false,
    inkHex: '#e11d48',
    cardTintBg: '#fff1f2',
    cardTintBorder: '#fecdd3',
    stemNote: false,
    markers: [
      {
        number: 1,
        tipX: 80,
        tipY: 39,
        badgeX: 68,
        badgeY: 15,
        lineX1: 72,
        lineY1: 25.5,
        lineX2: 78,
        lineY2: 35.5,
        highlightArc: 'M 49 58 C 54 41, 66 33, 80 33 C 92 33, 101 38, 106 47',
      },
      {
        number: 2,
        tipX: 140,
        tipY: 39,
        badgeX: 152,
        badgeY: 15,
        lineX1: 148,
        lineY1: 25.5,
        lineX2: 142,
        lineY2: 35.5,
        highlightArc: 'M 114 47 C 119 38, 128 33, 140 33 C 154 33, 166 41, 171 58',
      },
    ],
  },
  {
    code: 'T',
    order: 3,
    isBlack: true,
    isOdd: true,
    inkHex: '#18181b',
    cardTintBg: '#f8fafc',
    cardTintBorder: '#cbd5e1',
    stemNote: true,
    markers: [
      {
        number: 1,
        tipX: 110,
        tipY: 44.5,
        badgeX: 110,
        badgeY: 16,
        lineX1: 110,
        lineY1: 27.5,
        lineX2: 110,
        lineY2: 40.5,
        highlightArc: 'M 86.2 51.4 A 29 29 0 0 1 133.8 51.4',
      },
      {
        number: 2,
        tipX: 57.5,
        tipY: 107,
        badgeX: 25,
        badgeY: 107,
        lineX1: 36.5,
        lineY1: 107,
        lineX2: 53.5,
        lineY2: 107,
        highlightArc: 'M 64.4 83.2 A 29 29 0 0 0 64.4 130.8',
      },
      {
        number: 3,
        tipX: 162.5,
        tipY: 107,
        badgeX: 195,
        badgeY: 107,
        lineX1: 183.5,
        lineY1: 107,
        lineX2: 166.5,
        lineY2: 107,
        highlightArc: 'M 155.6 83.2 A 29 29 0 0 1 155.6 130.8',
      },
    ],
  },
  {
    code: 'D',
    order: 4,
    isBlack: false,
    isOdd: false,
    inkHex: '#e11d48',
    cardTintBg: '#fff1f2',
    cardTintBorder: '#fecdd3',
    stemNote: false,
    markers: [
      {
        number: 1,
        tipX: 110,
        tipY: 44,
        badgeX: 110,
        badgeY: 15,
        lineX1: 110,
        lineY1: 26.5,
        lineX2: 110,
        lineY2: 40,
      },
      {
        number: 2,
        tipX: 156,
        tipY: 100,
        badgeX: 192,
        badgeY: 100,
        lineX1: 180.5,
        lineY1: 100,
        lineX2: 160,
        lineY2: 100,
      },
      {
        number: 3,
        tipX: 110,
        tipY: 156,
        badgeX: 110,
        badgeY: 185,
        lineX1: 110,
        lineY1: 173.5,
        lineX2: 110,
        lineY2: 160,
      },
      {
        number: 4,
        tipX: 64,
        tipY: 100,
        badgeX: 28,
        badgeY: 100,
        lineX1: 39.5,
        lineY1: 100,
        lineX2: 60,
        lineY2: 100,
      },
    ],
  },
] as const;

@Component({
  selector: 'app-suit-points-diagram',
  imports: [SuitIcon],
  templateUrl: './suit-points-diagram.html',
  styleUrl: './suit-points-diagram.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuitPointsDiagram {
  protected readonly i18n = inject(I18nService);

  readonly selectedSuit = signal<SuitCode>('P');
  readonly showMarkers = signal<boolean>(true);

  protected readonly items = computed<readonly SuitAnatomyItem[]>(() => {
    const diagramT = this.i18n.t().lesson3.diagram;
    const sspT = this.i18n.t().common.ssp;
    return SUIT_ANATOMY_GEOMETRY.map((geom) => {
      const suitT = diagramT.suits[geom.code];
      return {
        ...geom,
        displayName: suitT.displayName,
        shortHint: suitT.shortHint,
        countBadge: suitT.countBadge,
        deckColorLabel: geom.isBlack ? sspT.deckColorBlack : sspT.deckColorRed,
        parityLabel: geom.isOdd ? diagramT.parityOdd : diagramT.parityEven,
        featureKindLabel: suitT.featureKindLabel,
        explanation: suitT.explanation,
      };
    });
  });

  protected readonly selectedItem = computed<SuitAnatomyItem>(() => {
    const list = this.items();
    return list.find((item) => item.code === this.selectedSuit()) ?? list[0];
  });

  protected readonly nextSuitCode = computed<SuitCode>(() =>
    getNextSuit(this.selectedSuit(), 1),
  );

  protected readonly twinSuitCode = computed<SuitCode>(() =>
    getNextSuit(this.selectedSuit(), 2),
  );

  selectSuit(code: SuitCode): void {
    this.selectedSuit.set(code);
  }

  toggleMarkers(): void {
    this.showMarkers.update((visible) => !visible);
  }

  protected cardAriaLabel(item: SuitAnatomyItem): string {
    return this.i18n.format(this.i18n.t().lesson3.diagram.cardAria, {
      order: item.order,
      name: item.displayName,
      count: item.countBadge,
    });
  }

  protected suitOrderBadge(order: number): string {
    return this.i18n.format(this.i18n.t().lesson3.diagram.suitOrderBadge, { order });
  }

  protected svgAriaLabel(item: SuitAnatomyItem): string {
    return this.i18n.format(this.i18n.t().lesson3.diagram.svgAria, {
      name: item.displayName,
      count: item.countBadge,
    });
  }

  protected deckColorInfo(item: SuitAnatomyItem): string {
    return this.i18n.format(this.i18n.t().lesson3.diagram.deckColorInfo, {
      color: item.deckColorLabel,
      parity: item.parityLabel,
    });
  }
}

