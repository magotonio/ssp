export type AppLanguage = 'es' | 'en';

export const SUPPORTED_LANGUAGES: readonly AppLanguage[] = ['es', 'en'] as const;

export const LANG_COOKIE = 'ssp_lang';

export type RouteTitleKey =
  | 'home'
  | 'introduction'
  | 'lesson1'
  | 'lesson2'
  | 'lesson3'
  | 'lesson4'
  | 'lesson5'
  | 'lesson6'
  | 'lesson7'
  | 'lesson8'
  | 'tools'
  | 'shuffledDeck';
