import { ChangeDetectionStrategy, Component, computed, inject, input, model } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';

let nextSliderId = 0;

/** Control deslizante para elegir una posición (1–52) de la ordenación SSP. */
@Component({
  selector: 'app-position-slider',
  template: `
    <div class="flex flex-col gap-1.5">
      <label class="text-xs font-bold uppercase tracking-wide text-slate-500" [for]="inputId">
        {{ resolvedLabel() }}: <span class="text-slate-900 tabular-nums">{{ position() }}</span>
      </label>
      <input
        type="range"
        class="w-full accent-slate-800"
        [id]="inputId"
        [min]="min()"
        [max]="max()"
        step="1"
        [value]="position()"
        (input)="onInput($event)"
      />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PositionSlider {
  protected readonly i18n = inject(I18nService);

  readonly label = input<string | null>(null);
  readonly min = input<number>(1);
  readonly max = input<number>(52);
  readonly position = model.required<number>();

  protected readonly inputId = `position-slider-${nextSliderId++}`;
  protected readonly resolvedLabel = computed<string>(
    () => this.label() ?? this.i18n.t().lesson8.slider.defaultLabel,
  );

  protected onInput(event: Event): void {
    this.position.set(Number((event.target as HTMLInputElement).value));
  }
}

