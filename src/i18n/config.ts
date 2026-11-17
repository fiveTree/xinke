export const locales = ['en', 'zh', 'es', 'ru'] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'en';

export const localeNames: Record<Locale, string> = {
  en: 'English',
  zh: '中文',
  es: 'Español',
  ru: 'Русский',
};

export const localeHtmlLang: Record<Locale, string> = {
  en: 'en',
  zh: 'zh-CN',
  es: 'es',
  ru: 'ru',
};

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}
