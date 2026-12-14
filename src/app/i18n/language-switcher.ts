import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18nService } from './i18n.service';

@Component({
  selector: 'app-language-switcher',
  template: `
    <div
      class="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-[12px] font-semibold"
      role="group"
      [attr.aria-label]="i18n.t().common.language.switcherAria"
    >
      <button
        type="button"
        class="px-2 py-1 rounded-[6px] transition-colors cursor-pointer min-h-[28px] min-w-[32px]"
        [class.bg-white]="i18n.language() === 'es'"
        [class.text-slate-900]="i18n.language() === 'es'"
        [class.shadow-xs]="i18n.language() === 'es'"
        [class.text-slate-600]="i18n.language() !== 'es'"
        [class.hover:text-slate-900]="i18n.language() !== 'es'"
        [attr.aria-pressed]="i18n.language() === 'es'"
        [attr.aria-label]="i18n.t().common.language.esLabel"
        (click)="i18n.setLanguage('es')"
      >
        {{ i18n.t().common.language.esShort }}
      </button>
      <button
        type="button"
        class="px-2 py-1 rounded-[6px] transition-colors cursor-pointer min-h-[28px] min-w-[32px]"
        [class.bg-white]="i18n.language() === 'en'"
        [class.text-slate-900]="i18n.language() === 'en'"
        [class.shadow-xs]="i18n.language() === 'en'"
        [class.text-slate-600]="i18n.language() !== 'en'"
        [class.hover:text-slate-900]="i18n.language() !== 'en'"
        [attr.aria-pressed]="i18n.language() === 'en'"
        [attr.aria-label]="i18n.t().common.language.enLabel"
        (click)="i18n.setLanguage('en')"
      >
        {{ i18n.t().common.language.enShort }}
      </button>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguageSwitcher {
  protected readonly i18n = inject(I18nService);
}
