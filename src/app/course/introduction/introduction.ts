import { ChangeDetectionStrategy, Component, computed, inject, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../i18n/i18n.service';
import { LanguageSwitcher } from '../../i18n/language-switcher';
import { Icon, IconName } from '../../icon';
import { SUITS, SuitCode, SuitMeta } from '../../ssp/ssp-stack';
import { SuitIcon } from '../../ssp/suit-icon';
import { CourseProgressService } from '../course-progress.service';
import { SspCircle } from './ssp-circle';

interface ConstructionRuleItem {
  readonly suit: SuitCode;
  readonly suitMeta: SuitMeta;
  readonly heading: string;
  readonly description: string;
}

interface SspPropertyItem {
  readonly id: 'cyclic' | 'mnemonicLook' | 'directLookup';
  readonly title: string;
  readonly description: string;
  readonly icon: IconName;
  readonly tone: 'peach' | 'sage' | 'lavender';
}

@Component({
  selector: 'app-introduction',
  imports: [RouterLink, Icon, SuitIcon, SspCircle, LanguageSwitcher],
  templateUrl: './introduction.html',
  styleUrl: './introduction.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Introduction {
  protected readonly progress = inject(CourseProgressService);
  protected readonly i18n = inject(I18nService);
  private readonly circleRef = viewChild(SspCircle);

  protected readonly isCompleted = computed<boolean>(() =>
    this.progress.isLessonCompleted('introduccion'),
  );

  protected readonly constructionRules = computed<readonly ConstructionRuleItem[]>(() => {
    const rules = this.i18n.t().introduction.circleSection.rules;
    return [
      {
        suit: 'P',
        suitMeta: SUITS[0],
        heading: rules.P.heading,
        description: rules.P.description,
      },
      {
        suit: 'C',
        suitMeta: SUITS[1],
        heading: rules.C.heading,
        description: rules.C.description,
      },
      {
        suit: 'T',
        suitMeta: SUITS[2],
        heading: rules.T.heading,
        description: rules.T.description,
      },
      {
        suit: 'D',
        suitMeta: SUITS[3],
        heading: rules.D.heading,
        description: rules.D.description,
      },
    ];
  });

  protected readonly properties = computed<readonly SspPropertyItem[]>(() => {
    const props = this.i18n.t().introduction.properties;
    return [
      {
        id: 'cyclic',
        title: props.cyclic.title,
        description: props.cyclic.description,
        icon: 'cycle',
        tone: 'peach',
      },
      {
        id: 'mnemonicLook',
        title: props.mnemonicLook.title,
        description: props.mnemonicLook.description,
        icon: 'cards',
        tone: 'sage',
      },
      {
        id: 'directLookup',
        title: props.directLookup.title,
        description: props.directLookup.description,
        icon: 'grid',
        tone: 'lavender',
      },
    ];
  });

  constructor() {
    this.progress.recordLessonVisit('introduccion');
  }

  protected showSuitOnCircle(suit: SuitCode): void {
    this.circleRef()?.jumpToSuitStage(suit);
  }

  protected focusBoundaryCard(boundary: 'start' | 'end'): void {
    this.circleRef()?.inspectSspBoundary(boundary);
  }

  protected completeIntroduction(): void {
    this.progress.markLessonCompleted('introduccion');
  }
}
