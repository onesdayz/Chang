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
    'version.basic': '기본 버전',
    'version.3d': '3D 버전',
    'hero.tagline': '한·중 종합 비즈니스 파트너',
    'site.description': '주식회사 창은 B2B 총판·대리점, 중국 온라인 TP, 마케팅·홍보, 외국인 환자유치까지 원스톱으로 제공하는 한·중 종합 비즈니스 파트너입니다.',
  },
  zh: {
    'site.title': 'CHANG',
    'nav.about': '公司简介',
    'nav.affiliates': '集团成员',
    'nav.business': '业务领域',
    'nav.process': '合作流程',
    'nav.brands': '合作品牌',
    'nav.contact': '联系我们',
    'version.basic': '标准版',
    'version.3d': '3D 版',
    'hero.tagline': '韩中综合商务合作伙伴',
    'site.description': 'CHANG 是连接韩中两国的综合商务合作伙伴，提供 B2B 总代理及经销、中国线上代运营、营销推广与赴韩医疗旅游等一站式服务。',
  },
} as const;

export function useTranslations(lang: Lang) {
  return (key: keyof (typeof ui)['ko']) => ui[lang][key] ?? ui[defaultLang][key];
}
