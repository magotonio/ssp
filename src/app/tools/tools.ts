import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CourseProgressService } from '../course/course-progress.service';
import { I18nService } from '../i18n/i18n.service';
import { LanguageSwitcher } from '../i18n/language-switcher';
import { Icon, IconName } from '../icon';

export interface ToolCatalogItem {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly route: string;
  readonly badge: string;
  readonly icon: IconName;
  readonly tone: 'peach' | 'sage' | 'lavender';
}

export const TOOLS_CATALOG: readonly ToolCatalogItem[] = [
  {
    id: 'baraja-mezclada',
    title: 'Baraja mezclada',
    description:
      'Baraja las 52 cartas al azar y muéstralas en grande de una en una. Haz clic sobre cada carta para avanzar a la siguiente hasta completar el mazo.',
    route: '/herramientas/baraja',
    badge: '52 cartas',
    icon: 'cards',
    tone: 'peach',
  },
];

@Component({
  selector: 'app-tools',
  imports: [RouterLink, Icon, LanguageSwitcher],
  templateUrl: './tools.html',
  styleUrl: './tools.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Tools {
  private readonly progress = inject(CourseProgressService);
  protected readonly i18n = inject(I18nService);

  protected readonly courseRoute = this.progress.targetCourseRoute;

  protected readonly tools = computed<readonly ToolCatalogItem[]>(() => {
    const shuffled = this.i18n.t().tools.catalog.shuffledDeck;
    return [
      {
        id: 'baraja-mezclada',
        title: shuffled.title,
        description: shuffled.description,
        route: '/herramientas/baraja',
        badge: shuffled.badge,
        icon: 'cards',
        tone: 'peach',
      },
    ];
  });
}
