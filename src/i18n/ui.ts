export const languages = { ko: '한국어', zh: '中文' } as const;
export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'ko';

export const ui = {
  ko: {
    'site.title': '주식회사 창',
    'nav.about': '회사소개',
    'nav.affiliates': '계열사',
    'nav.business': '사업영역',
    'nav.process': '협업 프로세스',
    'nav.brands': '협업 브랜드',
    'nav.contact': '문의',
    'hero.tagline': '한·중 종합 비즈니스 파트너',
  },
  zh: {
    'site.title': '株式会社 畅',
    'nav.about': '公司介绍',
    'nav.affiliates': '关联公司',
    'nav.business': '业务领域',
    'nav.process': '合作流程',
    'nav.brands': '合作品牌',
    'nav.contact': '联系我们',
    'hero.tagline': '韩中综合商务合作伙伴',
  },
} as const;

export function useTranslations(lang: Lang) {
  return (key: keyof (typeof ui)['ko']) => ui[lang][key] ?? ui[defaultLang][key];
}
