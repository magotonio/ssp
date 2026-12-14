import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CourseProgressService } from '../course/course-progress.service';
import { I18nService } from '../i18n/i18n.service';
import { LanguageSwitcher } from '../i18n/language-switcher';
import { Icon, IconName } from '../icon';

interface Benefit {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly icon: IconName;
  readonly tone: 'peach' | 'sage' | 'lavender';
}

@Component({
  selector: 'app-home',
  imports: [RouterLink, Icon, LanguageSwitcher],
  templateUrl: './home.html',
  styleUrl: './home.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  protected readonly progress = inject(CourseProgressService);
  protected readonly i18n = inject(I18nService);

  protected readonly hasSavedCourse = this.progress.hasSavedProgress;
  protected readonly courseRoute = this.progress.targetCourseRoute;
  protected readonly savedLesson = this.progress.savedLesson;

  protected readonly savedLessonCompleted = computed<boolean>(() => {
    const lesson = this.savedLesson();
    return lesson ? this.progress.isLessonCompleted(lesson.id) : false;
  });

  protected readonly benefits = computed<readonly Benefit[]>(() => {
    const b = this.i18n.t().home.benefits;
    return [
      {
        id: 'simpleCalculation',
        title: b.simpleCalculation.title,
        description: b.simpleCalculation.description,
        icon: 'cycle',
        tone: 'peach',
      },
      {
        id: 'instantLocation',
        title: b.instantLocation.title,
        description: b.instantLocation.description,
        icon: 'grid',
        tone: 'sage',
      },
      {
        id: 'highImpactMagic',
        title: b.highImpactMagic.title,
        description: b.highImpactMagic.description,
        icon: 'star',
        tone: 'lavender',
      },
    ];
  });

  constructor() {
    this.progress.syncFromCookies();
  }
}
