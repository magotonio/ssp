import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import { Tools } from './tools';

describe('Sección Herramientas', () => {
  beforeEach(() => {
    document.cookie = 'ssp_lang=es; path=/';
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  });

  it('muestra la portada de Herramientas con acceso al visor de baraja mezclada', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/herramientas', Tools);
    const page = harness.routeNativeElement;

    expect(TestBed.inject(Title).getTitle()).toBe('Herramientas | StackSSP');
    expect(page?.querySelector('h1')?.textContent?.trim()).toBe('Herramientas');

    const toolLink = page?.querySelector<HTMLAnchorElement>('a.tool-card');
    expect(toolLink).toBeTruthy();
    expect(toolLink?.getAttribute('href')).toBe('/herramientas/baraja');
    expect(toolLink?.textContent).toContain('Baraja mezclada');
  });
});
