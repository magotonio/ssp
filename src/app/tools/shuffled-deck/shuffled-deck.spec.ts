import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { DECK_SIZE, SSP_STACK } from '../../ssp/ssp-stack';
import { isRedSuit, ShuffledDeck, shuffleDeck } from './shuffled-deck';

describe('Herramienta Baraja mezclada', () => {
  beforeEach(() => {
    document.cookie = 'ssp_lang=es; path=/';
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  });

  it('shuffleDeck mantiene exactamente las 52 cartas únicas sin mutar la secuencia original', () => {
    const shuffled = shuffleDeck(SSP_STACK);
    expect(shuffled).toHaveLength(DECK_SIZE);
    expect(new Set(shuffled.map((card) => card.code)).size).toBe(DECK_SIZE);
    expect(SSP_STACK[0].code).toBe('9P');
  });

  it('isRedSuit aplica colores tradicionales de baraja (rojo para Corazones y Diamantes)', () => {
    expect(isRedSuit('C')).toBe(true);
    expect(isRedSuit('D')).toBe(true);
    expect(isRedSuit('P')).toBe(false);
    expect(isRedSuit('T')).toBe(false);
  });

  it('empieza ya mezclada mostrando la carta 1 / 52, avanza al hacer clic y muestra pantalla de cierre tras la 52', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/herramientas/baraja', ShuffledDeck);
    const page = harness.routeNativeElement as HTMLElement;

    expect(TestBed.inject(Title).getTitle()).toBe('Baraja mezclada · Herramientas | StackSSP');
    expect(page.textContent).toContain('1 / 52');

    const cardButton = page.querySelector<HTMLButtonElement>('button.playing-card');
    expect(cardButton).toBeTruthy();

    // Recorrer las 52 cartas haciendo clic sobre la carta
    const seenLabels = new Set<string>();
    for (let i = 1; i <= DECK_SIZE; i++) {
      expect(page.textContent).toContain(`${i} / 52`);
      const currentBtn = page.querySelector<HTMLButtonElement>('button.playing-card');
      expect(currentBtn).toBeTruthy();
      const label = currentBtn?.getAttribute('aria-label') ?? '';
      seenLabels.add(label.split('.')[0]);
      currentBtn?.click();
      harness.detectChanges();
    }

    expect(seenLabels.size).toBe(DECK_SIZE);
    expect(page.querySelector('button.playing-card')).toBeNull();
    expect(page.querySelector('.completion-title')?.textContent?.trim()).toBe(
      '52 / 52 · Baraja completada',
    );

    // Volver a mezclar reinicia a 1 / 52 y vuelve a mostrar la carta
    const reshuffleBtn = page.querySelector<HTMLButtonElement>('.completion-card button');
    expect(reshuffleBtn?.textContent).toContain('Volver a mezclar');
    reshuffleBtn?.click();
    harness.detectChanges();

    expect(page.textContent).toContain('1 / 52');
    expect(page.querySelector('button.playing-card')).toBeTruthy();
  });

  it('permite volver a la carta anterior con el botón Anterior, incluso desde la pantalla final', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/herramientas/baraja', ShuffledDeck);
    const page = harness.routeNativeElement as HTMLElement;

    const prevBtn = page.querySelector<HTMLButtonElement>('button.previous-btn');
    expect(prevBtn?.disabled).toBe(true);

    const firstCardLabel = page.querySelector('button.playing-card')?.getAttribute('aria-label');
    page.querySelector<HTMLButtonElement>('button.playing-card')?.click();
    harness.detectChanges();

    expect(page.textContent).toContain('2 / 52');
    expect(prevBtn?.disabled).toBe(false);

    prevBtn?.click();
    harness.detectChanges();

    expect(page.textContent).toContain('1 / 52');
    expect(page.querySelector('button.playing-card')?.getAttribute('aria-label')).toBe(
      firstCardLabel,
    );
    expect(prevBtn?.disabled).toBe(true);

    // Avanzar hasta completar y volver a la carta 52
    for (let i = 0; i < DECK_SIZE; i++) {
      page.querySelector<HTMLButtonElement>('button.playing-card')?.click();
      harness.detectChanges();
    }
    expect(page.querySelector('button.playing-card')).toBeNull();
    expect(prevBtn?.disabled).toBe(false);

    prevBtn?.click();
    harness.detectChanges();

    expect(page.textContent).toContain('52 / 52');
    expect(page.querySelector('button.playing-card')).toBeTruthy();
  });

  it('permite mezclar de nuevo en cualquier momento con el botón Mezclar', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/herramientas/baraja', ShuffledDeck);
    const page = harness.routeNativeElement as HTMLElement;

    const cardButton = page.querySelector<HTMLButtonElement>('button.playing-card');
    cardButton?.click();
    harness.detectChanges();
    cardButton?.click();
    harness.detectChanges();
    expect(page.textContent).toContain('3 / 52');

    const shuffleBtn = page.querySelector<HTMLButtonElement>('button.shuffle-btn');
    shuffleBtn?.click();
    harness.detectChanges();

    expect(page.textContent).toContain('1 / 52');
    expect(page.querySelector('button.playing-card')).toBeTruthy();
  });
});
