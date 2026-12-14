import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../i18n/i18n.service';
import { LanguageSwitcher } from '../../i18n/language-switcher';
import { Icon } from '../../icon';
import { SUIT_CYCLE, SuitCode } from '../../ssp/ssp-stack';
import { SuitIcon } from '../../ssp/suit-icon';
import { CourseProgressService } from '../course-progress.service';
import { SuitOrderTrainer } from './suit-order-trainer';
import { SuitPointsDiagram } from './suit-points-diagram';

interface CanonicalSuitStep {
  readonly order: 1 | 2 | 3 | 4;
  readonly code: SuitCode;
  readonly name: string;
  readonly altName: string;
  readonly metaLine: string;
  readonly inkHex: string;
}

interface MnemonicPart {
  readonly fragment: string;
  readonly suitLabel: string;
  readonly suit: SuitCode;
  readonly inkHex: string;
}

const SUIT_VISUALS: readonly {
  readonly order: 1 | 2 | 3 | 4;
  readonly code: SuitCode;
  readonly isBlack: boolean;
  readonly inkHex: string;
}[] = [
  { order: 1, code: 'P', isBlack: true, inkHex: '#18181b' },
  { order: 2, code: 'C', isBlack: false, inkHex: '#e11d48' },
  { order: 3, code: 'T', isBlack: true, inkHex: '#18181b' },
  { order: 4, code: 'D', isBlack: false, inkHex: '#e11d48' },
] as const;

const SUIT_INK_BY_CODE: Readonly<Record<SuitCode, string>> = {
  P: '#18181b',
  C: '#e11d48',
  T: '#18181b',
  D: '#e11d48',
};

@Component({
  selector: 'app-lesson3',
  imports: [RouterLink, Icon, LanguageSwitcher, SuitIcon, SuitPointsDiagram, SuitOrderTrainer],
  templateUrl: './lesson3.html',
  styleUrl: './lesson3.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Lesson3 {
  protected readonly i18n = inject(I18nService);
  protected readonly progress = inject(CourseProgressService);
  private readonly document = inject(DOCUMENT);

  protected readonly canonicalSteps = computed<readonly CanonicalSuitStep[]>(() => {
    const introT = this.i18n.t().lesson3.intro;
    const sspT = this.i18n.t().common.ssp;
    return SUIT_VISUALS.map((spec) => {
      const suitT = introT.suits[spec.code];
      const deckColor = spec.isBlack ? sspT.deckColorBlack : sspT.deckColorRed;
      return {
        order: spec.order,
        code: spec.code,
        name: this.i18n.suitName(spec.code),
        altName: suitT.altName,
        metaLine: this.i18n.format(introT.suitMetaLine, {
          color: this.i18n.language() === 'es' ? deckColor.toLowerCase() : deckColor,
          points: suitT.pointsSummary,
        }),
        inkHex: spec.inkHex,
      };
    });
  });

  protected readonly primaryMnemonicParts = computed<readonly MnemonicPart[]>(() => {
    const parts = this.i18n.t().lesson3.mnemonics.verbal.primary.parts;
    return SUIT_CYCLE.map((suit) => ({
      fragment: parts[suit].fragment,
      suitLabel: parts[suit].suitLabel,
      suit,
      inkHex: SUIT_INK_BY_CODE[suit],
    }));
  });

  protected readonly secondaryMnemonicParts = computed<readonly MnemonicPart[]>(() => {
    const parts = this.i18n.t().lesson3.mnemonics.verbal.secondary.parts;
    return SUIT_CYCLE.map((suit) => ({
      fragment: parts[suit].fragment,
      suitLabel: parts[suit].suitLabel,
      suit,
      inkHex: SUIT_INK_BY_CODE[suit],
    }));
  });

  protected readonly isLessonCompleted = computed<boolean>(() =>
    this.progress.isLessonCompleted('leccion-3'),
  );

  constructor() {
    this.progress.recordLessonVisit('leccion-3');
  }

  protected scrollToSection(sectionId: string): void {
    const target = this.document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      target.focus({ preventScroll: true });
    }
  }

  protected completeLesson(): void {
    this.progress.markLessonCompleted('leccion-3');
  }
}
