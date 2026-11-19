// 表单初始值工厂（服务端可安全导入）。
// 注意：表单组件为 'use client' 模块，服务端页面不能直接调用其导出的普通函数，
// 因此初始值工厂集中放在此非 client 模块中。
import type { ArticleFormInitial, ArticleLocaleFormState } from './article-form';
import type { LocaleFormState, ProductFormInitial } from './product-form';
import type { SolutionFormInitial, SolutionLocaleFormState } from './solution-form';

const EMPTY_PRODUCT: LocaleFormState = { name: '', power: '', output: '', desc: '', features: '' };
const EMPTY_SOLUTION: SolutionLocaleFormState = { name: '', scenario: '', body: '' };
const EMPTY_ARTICLE: ArticleLocaleFormState = { title: '', category: '', excerpt: '', body: '' };

export function emptyInitial(): ProductFormInitial {
  return {
    slug: '',
    category_id: 'feed-pellet-machines',
    image: '',
    sort_order: 0,
    content: {
      zh: { ...EMPTY_PRODUCT },
      en: { ...EMPTY_PRODUCT },
      es: { ...EMPTY_PRODUCT },
      ru: { ...EMPTY_PRODUCT },
    },
  };
}

export function emptySolutionInitial(): SolutionFormInitial {
  return {
    slug: '',
    category_id: 'animal-feed',
    image: '',
    sort_order: 0,
    content: {
      zh: { ...EMPTY_SOLUTION },
      en: { ...EMPTY_SOLUTION },
      es: { ...EMPTY_SOLUTION },
      ru: { ...EMPTY_SOLUTION },
    },
  };
}

export function emptyArticleInitial(): ArticleFormInitial {
  return {
    slug: '',
    image: '',
    date: '',
    sort_order: 0,
    content: {
      zh: { ...EMPTY_ARTICLE },
      en: { ...EMPTY_ARTICLE },
      es: { ...EMPTY_ARTICLE },
      ru: { ...EMPTY_ARTICLE },
    },
  };
}
