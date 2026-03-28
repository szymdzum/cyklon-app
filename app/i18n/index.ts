import enMessages from './en.json';
import plMessages from './pl.json';

export type Locale = 'pl' | 'en';

export const DEFAULT_LOCALE: Locale = 'pl';

export const MESSAGES: Record<Locale, Record<string, string>> = {
  pl: plMessages,
  en: enMessages,
};
