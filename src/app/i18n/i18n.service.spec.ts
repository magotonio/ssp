import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { I18nService } from './i18n.service';
import { LANG_COOKIE } from './i18n.types';

function clearLangCookie(): void {
  document.cookie = `${LANG_COOKIE}=; path=/; max-age=0`;
}

describe('I18nService', () => {
  beforeEach(() => {
    clearLangCookie();
  });

  it('respeta la cookie ssp_lang por encima del idioma del navegador', () => {
    document.cookie = `${LANG_COOKIE}=es; path=/`;
    TestBed.configureTestingModule({});
    const service = TestBed.inject(I18nService);

    expect(service.language()).toBe('es');
    expect(document.documentElement.lang).toBe('es');
    expect(service.cardFullNameFrom(9, 'P')).toBe('9 de Picas');
    expect(service.cardCode({ rank: '9', suit: 'P' })).toBe('9P');
  });

  it('cambia de idioma al instante, actualiza <html lang>, persiste la cookie y localiza cartas y ordinales', () => {
    document.cookie = `${LANG_COOKIE}=es; path=/`;
    TestBed.configureTestingModule({});
    const service = TestBed.inject(I18nService);

    service.setLanguage('en');

    expect(service.language()).toBe('en');
    expect(document.documentElement.lang).toBe('en');
    expect(document.cookie).toContain(`${LANG_COOKIE}=en`);
    expect(service.cardFullNameFrom(9, 'P')).toBe('9 of Spades');
    expect(service.cardFullNameFrom(1, 'C')).toBe('Ace of Hearts');
    expect(service.cardFullNameFrom(13, 'D')).toBe('King of Diamonds');
    expect(service.cardCode({ rank: '9', suit: 'P' })).toBe('9S');
    expect(service.cardCode({ rank: 'A', suit: 'T' })).toBe('AC');
    expect(service.ordinal(1)).toBe('1st');
    expect(service.ordinal(2)).toBe('2nd');
    expect(service.ordinal(3)).toBe('3rd');
    expect(service.ordinal(4)).toBe('4th');
    expect(service.ordinal(11)).toBe('11th');
    expect(service.ordinal(13)).toBe('13th');

    service.setLanguage('es');
    expect(service.ordinal(1)).toBe('1.ª');
    expect(service.ordinal(13)).toBe('13.ª');
  });

  it('detecta inglés cuando el navegador empieza por en y español en caso contrario', () => {
    const fakeDocEn = {
      cookie: '',
      documentElement: { lang: '' },
      defaultView: { navigator: { language: 'en-GB', languages: ['en-GB'] } },
    };
    TestBed.configureTestingModule({
      providers: [{ provide: DOCUMENT, useValue: fakeDocEn }],
    });
    expect(TestBed.inject(I18nService).language()).toBe('en');

    TestBed.resetTestingModule();
    const fakeDocFr = {
      cookie: '',
      documentElement: { lang: '' },
      defaultView: { navigator: { language: 'fr-FR', languages: ['fr-FR'] } },
    };
    TestBed.configureTestingModule({
      providers: [{ provide: DOCUMENT, useValue: fakeDocFr }],
    });
    expect(TestBed.inject(I18nService).language()).toBe('es');
  });
});
