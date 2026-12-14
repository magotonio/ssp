import { DOCUMENT } from '@angular/common';
import { computed, inject, Injectable, signal } from '@angular/core';
import type { LessonId } from '../course/course-progress.service';
import type { CardValue, SspCard, SuitCode } from '../ssp/ssp-stack';
import { AppLanguage, LANG_COOKIE, RouteTitleKey, SUPPORTED_LANGUAGES } from './i18n.types';
import { en } from './locales/en';
import { es, Translations } from './locales/es';

const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

const DICTIONARIES: Readonly<Record<AppLanguage, Translations>> = {
  es,
  en,
};

function normalizeLanguage(value: string | null | undefined): AppLanguage | null {
  if (!value) {
    return null;
  }
  const normalized = value.trim().toLowerCase();
  if (normalized === 'es' || normalized.startsWith('es-')) {
    return 'es';
  }
  if (normalized === 'en' || normalized.startsWith('en-')) {
    return 'en';
  }
  return null;
}

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly document = inject(DOCUMENT);

  private readonly languageState = signal<AppLanguage>(this.resolveInitialLanguage());

  readonly language = this.languageState.asReadonly();
  readonly supportedLanguages = SUPPORTED_LANGUAGES;
  readonly t = computed<Translations>(() => DICTIONARIES[this.languageState()]);

  constructor() {
    this.applyDocumentLanguage(this.languageState());
  }

  setLanguage(lang: AppLanguage): void {
    if (this.languageState() === lang) {
      this.writeCookie(LANG_COOKIE, lang);
      this.applyDocumentLanguage(lang);
      return;
    }
    this.languageState.set(lang);
    this.writeCookie(LANG_COOKIE, lang);
    this.applyDocumentLanguage(lang);
  }

  syncLanguage(): void {
    const resolved = this.resolveInitialLanguage();
    this.languageState.set(resolved);
    this.applyDocumentLanguage(resolved);
  }

  format(template: string, params: Readonly<Record<string, string | number>>): string {
    return template.replace(/\{(\w+)\}/g, (match, key: string) => {
      const value = params[key];
      return value !== undefined ? String(value) : match;
    });
  }

  routeTitle(key: RouteTitleKey): string {
    return this.t().common.titles[key];
  }

  lessonLabel(id: LessonId): string {
    return this.t().common.lessons[id].label;
  }

  lessonTitle(id: LessonId): string {
    return this.t().common.lessons[id].title;
  }

  suitCode(suit: SuitCode): string {
    return this.t().common.ssp.suits[suit].code;
  }

  suitName(suit: SuitCode): string {
    return this.t().common.ssp.suits[suit].plural;
  }

  suitSingular(suit: SuitCode): string {
    return this.t().common.ssp.suits[suit].singular;
  }

  suitColorName(suit: SuitCode): string {
    return this.t().common.ssp.suits[suit].color;
  }

  rankName(value: CardValue): string {
    return this.t().common.ssp.ranks[String(value) as keyof Translations['common']['ssp']['ranks']];
  }

  cardCode(card: Pick<SspCard, 'rank' | 'suit'>): string {
    return `${card.rank}${this.suitCode(card.suit)}`;
  }

  cardFullName(card: Pick<SspCard, 'value' | 'suit'>): string {
    return this.cardFullNameFrom(card.value, card.suit);
  }

  cardFullNameFrom(value: CardValue, suit: SuitCode): string {
    return this.format(this.t().common.ssp.cardFullNameTemplate, {
      value: this.rankName(value),
      suit: this.suitName(suit),
    });
  }

  ordinal(position: number): string {
    if (this.languageState() === 'es') {
      return `${position}.ª`;
    }
    const mod100 = position % 100;
    if (mod100 >= 11 && mod100 <= 13) {
      return `${position}th`;
    }
    switch (position % 10) {
      case 1:
        return `${position}st`;
      case 2:
        return `${position}nd`;
      case 3:
        return `${position}rd`;
      default:
        return `${position}th`;
    }
  }

  private resolveInitialLanguage(): AppLanguage {
    const cookieLang = normalizeLanguage(this.readCookie(LANG_COOKIE));
    if (cookieLang) {
      return cookieLang;
    }

    const nav = this.document.defaultView?.navigator;
    const browserLang = nav?.languages?.[0] ?? nav?.language;
    if (browserLang && browserLang.trim().toLowerCase().startsWith('en')) {
      return 'en';
    }
    return 'es';
  }

  private applyDocumentLanguage(lang: AppLanguage): void {
    const root = this.document.documentElement;
    if (root) {
      root.lang = lang;
    }
  }

  private readCookie(name: string): string | null {
    try {
      const cookieSource = this.document.cookie ?? '';
      if (!cookieSource) {
        return null;
      }
      for (const part of cookieSource.split(';')) {
        const trimmed = part.trim();
        const separatorIndex = trimmed.indexOf('=');
        if (separatorIndex === -1) {
          continue;
        }
        const key = trimmed.slice(0, separatorIndex).trim();
        if (key === name) {
          return decodeURIComponent(trimmed.slice(separatorIndex + 1));
        }
      }
      return null;
    } catch {
      return null;
    }
  }

  private writeCookie(name: string, value: string): void {
    try {
      this.document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${COOKIE_MAX_AGE_SECONDS}; SameSite=Lax`;
    } catch {
      // Cookies disabled: keep language in memory during the session.
    }
  }
}
