import { effect, inject, Injectable, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { I18nService } from './i18n.service';
import { RouteTitleKey } from './i18n.types';

@Injectable({ providedIn: 'root' })
export class I18nTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly i18n = inject(I18nService);
  private readonly currentTitleKey = signal<RouteTitleKey | null>(null);

  constructor() {
    super();
    effect(() => {
      const key = this.currentTitleKey();
      if (key) {
        this.title.setTitle(this.i18n.routeTitle(key));
      }
    });
  }

  override updateTitle(routerState: RouterStateSnapshot): void {
    let route = routerState.root;
    let titleKey: RouteTitleKey | undefined;
    while (route.firstChild) {
      route = route.firstChild;
      const candidate = route.data['titleKey'] as RouteTitleKey | undefined;
      if (candidate) {
        titleKey = candidate;
      }
    }

    if (titleKey) {
      this.currentTitleKey.set(titleKey);
      this.title.setTitle(this.i18n.routeTitle(titleKey));
      return;
    }

    this.currentTitleKey.set(null);
    const built = this.buildTitle(routerState);
    if (built !== undefined) {
      this.title.setTitle(built);
    }
  }
}
