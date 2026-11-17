import type { Locale } from './config';
import { en, type Dictionary } from './dictionaries/en';
import { zh } from './dictionaries/zh';
import { es } from './dictionaries/es';
import { ru } from './dictionaries/ru';

const dictionaries: Record<Locale, Dictionary> = { en, zh, es, ru };

export type { Dictionary };
export { type Locale };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? en;
}
