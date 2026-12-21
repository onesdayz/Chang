// 홈페이지 본문 문구 (출처: CHANG_회사소개서 2027.pdf)
// 소개서에 없는 정보(연락처, 협업 브랜드 로고 등)는 TODO 로 표시해 두었습니다.
import type { Lang } from './ui';

export type IconName =
  | 'globe' | 'layers' | 'handshake' | 'chart' | 'target'
  | 'box' | 'store' | 'megaphone' | 'hospital'
  | 'search' | 'contract' | 'rocket' | 'refresh'
  | 'phone' | 'chat' | 'user' | 'heart';

const ko = {
  hero: {
    eyebrow: 'KOREA–CHINA BUSINESS PARTNER',
    title: ['한국 브랜드와', '중국 소비자를 잇다'],
    lead: '주식회사 창은 B2B 총판·대리점, 중국 온라인 TP, 마케팅·홍보, 외국인 환자유치까지 원스톱으로 제공하는 한·중 종합 비즈니스 파트너입니다.',
    chips: ['B2B 총판·대리점', '중국 온라인 TP', '마케팅·홍보', '외국인 환자유치'],
    ctaPrimary: '사업 영역 보기',
    ctaSecondary: '협업 문의',
    locations: [
      { en: 'INCHEON SONGDO', label: '인천 송도 본사' },
      { en: 'HONG KONG', label: '홍콩 지사' },
      { en: 'SHANGHAI', label: '상하이 지사' },
    ],
    scroll: 'SCROLL',
  },
  about: {
    eyebrow: 'ABOUT US',
    title: '회사 소개',
    headline: ['한국의 좋은 브랜드를', '중국 소비자에게, /가장 확실하게'],
    body: '주식회사 창은 한국과 중국을 잇는 종합 비즈니스 파트너입니다. B2B 총판·대리점, 중국 온라인 TP(공식몰 운영대행), 마케팅·홍보, 외국인 환자유치까지 원스톱으로 제공합니다.',
    points: [
      { icon: 'globe', title: '한국·홍콩·상하이 3개 거점' },
      { icon: 'layers', title: '원스톱 서비스' },
      { icon: 'handshake', title: '성과 중심 파트너십' },
    ],
    // 숫자는 회사소개서에 있는 사실만 사용 (거점·사업·프로세스 단계·협업 브랜드 수)
    stats: [
      { value: 3, suffix: '', label: '한국·홍콩·상하이 거점' },
      { value: 4, suffix: '', label: '원스톱 사업 분야' },
      { value: 5, suffix: '단계', label: '협업 프로세스' },
      { value: 11, suffix: '+', label: '협업 브랜드' },
    ],
    more: '사업 분야 보기',
  },
  network: {
    display: ['세 개의 거점,', '하나의 팀으로 /움직입니다'],
    eyebrow: 'OUR NETWORK',
    title: '그룹 네트워크',
    nodes: [
      { place: '한국 본사 · 인천 송도', name: 'CHANG CO., LTD.', role: '브랜드 발굴·계약, 제품 소싱 및 수출' },
      { place: '홍콩 지사', name: 'KNB COMMERCIAL HK CO., LIMITED', role: '국제 무역 및 정산 거점' },
      { place: '상하이 지사', name: '畅云智选(上海)贸易有限公司', role: '온·오프라인 채널 운영, 마케팅 및 유통' },
    ],
    caption: '한국 → 홍콩 → 상하이, 하나의 팀으로 연결된 밸류체인',
  },
  affiliates: {
    display: ['함께 성장하는', '계열사'],
    eyebrow: 'FAMILY COMPANIES',
    title: '계열사',
    items: [
      { logo: 'cyzx', name: '畅云智选(上海)贸易有限公司', sub: 'Changyun Zhixuan (Shanghai) Trading Co., Ltd.', desc: ['온·오프라인 채널 운영', '현지 마케팅'] },
      { logo: 'knb-hk', name: 'KNB COMMERCIAL HK CO., LIMITED', sub: '', desc: ['국제 무역 및 자금 정산 거점'] },
      { logo: 'hotel-regen', name: '호텔 리젠', sub: 'Hotel Regen', desc: ['호텔 운영', '숙박 서비스'] },
      { logo: 'vanterra', name: '(주)반테라', sub: '万拓国际', desc: ['쇼핑몰·백화점·기차역 보세 매장', '현장 즉시 수령', '매장 라이브 방송'] },
    ],
    caption: '무역·운영·보세 신유통·호텔 사업을 아우르는 CHANG 그룹',
  },
  business: {
    display: ['네 가지 사업을', '한 번에 맡기세요'],
    eyebrow: 'WHAT WE DO',
    title: '사업 분야',
    items: [
      {
        no: '01', icon: 'box', title: 'B2B 총판·대리점',
        summary: '마트·백화점·약국 등 중국 온·오프라인 유통망에 공급합니다.',
        detailTitle: '매입부터 유통까지, 브랜드의 중국 파트너',
        detail: '중국 온라인 플랫폼은 물론 마트·백화점·약국·편의점 등 오프라인 매장까지 제품을 공급합니다. TP 운영과 함께하면 가격과 채널을 하나로 관리할 수 있습니다.',
        features: [
          { title: '총판·대리점 계약', desc: '독점 총판·지역 대리점 계약' },
          { title: '매입', desc: '재고·자금 부담 완화' },
          { title: '유통 채널 연계', desc: '마트·백화점·약국·편의점' },
          { title: '가격 통합 관리', desc: '채널 간 가격 질서 유지' },
        ],
      },
      {
        no: '02', icon: 'store', title: '중국 온라인 TP',
        summary: '티몰·도우인 등 중국 공식몰의 개설부터 운영까지 전담합니다.',
        detailTitle: '중국 주요 플랫폼 공식몰 운영대행',
        detail: '운영 플랫폼: 티몰, 도우인, 샤오홍슈, 위챗 미니프로그램, 자사몰·사적 채널',
        features: [
          { title: '스토어 개설·입점', desc: '입점 심사부터 오픈까지' },
          { title: '상품·상세페이지 기획', desc: '현지 소비자 맞춤 콘텐츠' },
          { title: '광고·프로모션 운영', desc: '618·광군절(11.11) 시즌 캠페인' },
          { title: '고객 상담(CS)', desc: '판매 전·후 중국어 응대' },
          { title: '물류·재고 관리', desc: '입고부터 배송까지' },
          { title: '월간 성과 리포트', desc: '채널별 데이터 공유' },
        ],
      },
      {
        no: '03', icon: 'megaphone', title: '마케팅·홍보',
        summary: '샤오홍슈·도우인 숏츠와 왕홍 라이브로 브랜드·기업·병원을 홍보합니다.',
        detailTitle: '한국 브랜드·기업·병원을 위한 중국 SNS 홍보와 라이브커머스',
        detail: '',
        features: [
          { title: 'SNS 콘텐츠 마케팅', desc: '샤오홍슈·도우인 숏츠와 KOC 후기 콘텐츠로 노출을 넓힙니다' },
          { title: '플랫폼 광고', desc: '도우인·샤오홍슈·티몰 등 중국 주요 플랫폼 광고를 집행·관리합니다' },
          { title: '왕홍 라이브커머스', desc: '왕홍을 섭외해 라이브 방송으로 판매를 이끕니다' },
          { title: '사적 채널 운영', desc: '위챗 커뮤니티와 웨이상 네트워크로 고객을 관리합니다' },
        ],
      },
      {
        no: '04', icon: 'hospital', title: '외국인 환자유치',
        summary: '중국 고객과 한국 피부과·성형외과 등 협력 병원을 연결합니다.',
        detailTitle: '등록된 외국인 환자유치기관 · 한국 피부과·성형외과 등 협력 병원 연결',
        detail: '',
        steps: [
          { icon: 'phone', title: '중국 SNS 홍보', desc: '샤오홍슈·도우인 숏츠와 후기 콘텐츠로 병원을 알립니다' },
          { icon: 'chat', title: '상담·예약', desc: '위챗 중국어 상담으로 시술 문의와 예약을 돕습니다' },
          { icon: 'user', title: '내원 지원', desc: '통역·동행으로 한국 병원 방문을 지원합니다' },
          { icon: 'heart', title: '사후 관리', desc: '귀국 후에도 위챗으로 경과를 확인합니다' },
        ],
        features: [],
      },
    ],
  },
  process: {
    display: ['시작부터 /성과까지,', '다섯 단계로'],
    eyebrow: 'HOW WE WORK',
    title: '협업 프로세스',
    steps: [
      { icon: 'search', title: '시장·제품 분석', desc: '카테고리 경쟁 환경과 가격대 검토' },
      { icon: 'contract', title: '계약 체결', desc: '총판·대리·TP 중 최적의 협력 모델 설계' },
      { icon: 'store', title: '스토어 구축·입고', desc: '공식몰 오픈과 현지 재고 준비' },
      { icon: 'rocket', title: '마케팅 실행', desc: '콘텐츠·광고·라이브 브랜드별 맞춤 실행' },
      { icon: 'refresh', title: '리포트·최적화', desc: '월간 데이터로 전략 개선' },
    ],
    caption: '계약 이후에도 매월 성과를 함께 점검하고 전략을 조정합니다',
  },
  brands: {
    display: ['창과 함께하는', '협업 브랜드'],
    eyebrow: 'OUR PARTNERS',
    title: '협업 브랜드',
    caption: '많은 한국 브랜드가 창과 함께 중국 시장에서 성장하고 있습니다',
  },
  stages: ['발굴', '계약', '입점', '마케팅', '판매'],
  statement: '발굴부터 계약, 입점, 마케팅, 판매까지. 한국 브랜드가 중국에 자리 잡는 모든 과정을 한 팀이 책임집니다.',
  why: {
    display: ['왜 창이어야', '할까요'],
    eyebrow: 'WHY CHANG',
    title: '왜 창인가',
    items: [
      { icon: 'globe', title: '한국·홍콩·상하이 직영 거점', desc: '현지 지사가 직접 운영해 빠르고 정확합니다' },
      { icon: 'layers', title: '원스톱 서비스', desc: '총판·대리·TP·홍보·환자유치까지 한 팀이 책임집니다' },
      { icon: 'chart', title: '데이터 기반 운영', desc: '채널별 월간 리포트로 투명하게 공유합니다' },
      { icon: 'target', title: '성과 중심 파트너십', desc: '목표를 함께 세우고 결과까지 책임집니다' },
    ],
  },
  contact: {
    eyebrow: 'CONTACT',
    title: '한국 브랜드의 /중국 성장, 창과 함께 /시작하세요',
    cta: '협업 문의하기',
    channelsLabel: '연락 방법',
    officesLabel: '업무 거점',
    mailLabel: '이메일 문의',
    mailDesc: '협업 제안이나 문의 내용을 메일로 보내 주세요. 확인 후 담당자가 회신드립니다.',
    copy: '주소 복사',
    copied: '복사됨',
    openMail: '메일 앱으로 열기',
    offices: [
      { region: 'KOREA HQ', name: 'CHANG CO., LTD.' },
      { region: 'HONG KONG', name: 'KNB COMMERCIAL HK CO., LIMITED' },
      { region: 'SHANGHAI', name: '畅云智选(上海)贸易有限公司' },
    ],
    qr: [
      { file: 'kakaotalk-qr', alt: '카카오톡 QR 코드. 카카오톡으로 스캔해 주세요' },
      { file: 'wechat-qr', alt: '위챗 QR 코드. 위챗으로 스캔해 주세요' },
    ],
  },
  footer: {
    company: '주식회사 창 · CHANG CO., LTD.',
    addressLabel: '주소',
  },
};

const zh: typeof ko = {
  hero: {
    eyebrow: '韩中综合商务合作伙伴',
    title: ['连接韩国品牌', '与中国消费者'],
    lead: 'CHANG 是连接韩中两国的综合商务合作伙伴，提供 B2B 总代理及经销、中国线上代运营（TP）、营销推广与赴韩医疗旅游等一站式服务。',
    chips: ['B2B 总代理 · 经销', '中国线上代运营', '营销推广', '赴韩医疗旅游'],
    ctaPrimary: '查看业务领域',
    ctaSecondary: '合作咨询',
    locations: [
      { en: 'INCHEON SONGDO', label: '仁川松岛总部' },
      { en: 'HONG KONG', label: '香港分公司' },
      { en: 'SHANGHAI', label: '上海分公司' },
    ],
    scroll: 'SCROLL',
  },
  about: {
    eyebrow: 'ABOUT US',
    title: '公司简介',
    headline: ['让优质韩国品牌，', '精准触达/中国消费者'],
    body: 'CHANG 是连接韩中两国的综合商务合作伙伴，提供 B2B 总代理及经销、中国线上代运营（TP）、营销推广与赴韩医疗旅游等一站式服务。',
    points: [
      { icon: 'globe', title: '韩国 · 香港 · 上海 三地布局' },
      { icon: 'layers', title: '一站式服务' },
      { icon: 'handshake', title: '结果导向的长期合作' },
    ],
    stats: [
      { value: 3, suffix: '', label: '韩国 · 香港 · 上海' },
      { value: 4, suffix: '', label: '一站式业务领域' },
      { value: 5, suffix: '步', label: '合作流程' },
      { value: 11, suffix: '+', label: '合作品牌' },
    ],
    more: '查看业务领域',
  },
  network: {
    display: ['三地联动，', '一个团队/协同运营'],
    eyebrow: 'OUR NETWORK',
    title: '韩国 · 香港 · 上海 三地联动',
    nodes: [
      { place: '韩国总部 · 仁川松岛', name: 'CHANG CO., LTD.', role: '品牌拓展签约、产品采购及出口' },
      { place: '香港分公司', name: 'KNB COMMERCIAL HK CO., LIMITED', role: '国际贸易与资金结算中心' },
      { place: '上海分公司', name: '畅云智选（上海）贸易有限公司', role: '线上线下渠道运营、营销及分销' },
    ],
    caption: '韩国 → 香港 → 上海，一体化协同运营',
  },
  affiliates: {
    display: ['共同成长的', '关联公司'],
    eyebrow: 'FAMILY COMPANIES',
    title: '集团成员',
    items: [
      { logo: 'cyzx', name: '畅云智选（上海）贸易有限公司', sub: 'Changyun Zhixuan (Shanghai) Trading Co., Ltd.', desc: ['中国线上线下渠道运营与营销'] },
      { logo: 'knb-hk', name: 'KNB COMMERCIAL HK CO., LIMITED', sub: '', desc: ['国际贸易与资金结算中心'] },
      { logo: 'hotel-regen', name: 'Hotel Regen', sub: '', desc: ['酒店运营与住宿服务'] },
      { logo: 'vanterra', name: '万拓国际', sub: 'VANTERRA', desc: ['购物中心、百货、高铁站保税门店', '即买即提', '门店直播'] },
    ],
    caption: '以 CHANG 为核心，涵盖贸易、运营、保税新零售与酒店',
  },
  business: {
    display: ['四大业务，', '一站式托付'],
    eyebrow: 'WHAT WE DO',
    title: '业务领域',
    items: [
      {
        no: '01', icon: 'box', title: 'B2B 总代理·经销',
        summary: '供货至中国商超、百货、药店等线上线下渠道。',
        detailTitle: '从采购到分销，做品牌在中国的长期伙伴',
        detail: '产品铺货覆盖中国各大电商平台及商超、百货、药店、便利店等线下渠道；结合 TP 代运营，实现线上线下价格与渠道的统一管理。',
        features: [
          { title: '总代理·经销', desc: '独家总代理与区域经销合作' },
          { title: '采购', desc: '减轻品牌库存与资金压力' },
          { title: '全渠道铺货', desc: '商超 · 百货 · 药店 · 便利店' },
          { title: '价格体系管控', desc: '维护各渠道价格秩序' },
        ],
      },
      {
        no: '02', icon: 'store', title: '中国线上代运营（TP）',
        summary: '全程负责天猫、抖音等旗舰店的开设与运营。',
        detailTitle: '中国主流平台官方旗舰店全流程代运营',
        detail: '运营平台：天猫、抖音、小红书、微信小程序、私域商城',
        features: [
          { title: '开店入驻', desc: '从入驻审核到店铺上线' },
          { title: '商品规划与详情页设计', desc: '贴合本地消费者的内容' },
          { title: '广告投放与促销活动', desc: '618、双十一（11.11）大促' },
          { title: '在线客服', desc: '售前 / 售后中文服务' },
          { title: '仓储物流与库存管理', desc: '从入仓到配送' },
          { title: '月度运营报告', desc: '分渠道数据共享' },
        ],
      },
      {
        no: '03', icon: 'megaphone', title: '营销推广',
        summary: '借助短视频与网红直播，推广品牌、企业与医院。',
        detailTitle: '为韩国品牌、企业及医院提供中国社媒推广与直播带货服务',
        detail: '',
        features: [
          { title: '社媒内容营销', desc: '通过小红书、抖音短视频与 KOC 种\u2060草内容扩大曝光' },
          { title: '平台广告投放', desc: '抖音、小红书、天猫等主流平台广告投放与管理' },
          { title: '网红直播带货', desc: '邀约网红达人，开展直播带货' },
          { title: '私域运营', desc: '依托微信社群与微商网络精细化运营客户' },
        ],
      },
      {
        no: '04', icon: 'hospital', title: '赴韩医疗旅游',
        summary: '为中国顾客对接韩国皮肤科、整形外科医院。',
        detailTitle: '依法注册的国际患者服务机构 · 对接韩国皮肤科、整形外科等合作医院',
        detail: '',
        steps: [
          { icon: 'phone', title: '中国社媒推广', desc: '小红书、抖音短视频与真实案例推广合作医院' },
          { icon: 'chat', title: '咨询与预约', desc: '微信中文咨询，协助项目咨询与预约' },
          { icon: 'user', title: '就诊陪同', desc: '提供翻译与全程陪同，协助赴韩就诊' },
          { icon: 'heart', title: '术后回访', desc: '回国后通过微信持续跟进恢复情况' },
        ],
        features: [],
      },
    ],
  },
  process: {
    display: ['从起步/到成果，', '五个步骤'],
    eyebrow: 'HOW WE WORK',
    title: '合作流程',
    steps: [
      { icon: 'search', title: '市场与产品分析', desc: '研究品类竞争格局与价格区间' },
      { icon: 'contract', title: '签约合作', desc: '在总代理、经销与 TP 中设计适合的合作模式' },
      { icon: 'store', title: '开店与备货', desc: '旗舰店上线与本地库存准备' },
      { icon: 'rocket', title: '营销执行', desc: '内容、广告与直播，按品牌定制执行' },
      { icon: 'refresh', title: '报告与优化', desc: '以月度数据持续优化策略' },
    ],
    caption: '签约后每月共同复盘业绩、优化策略',
  },
  brands: {
    display: ['与 CHANG /合作的', '品牌伙伴'],
    eyebrow: 'OUR PARTNERS',
    title: '合作品牌',
    caption: '众多韩国品牌正与 CHANG 携手在中国市场成长',
  },
  stages: ['发掘', '签约', '入驻', '营销', '销售'],
  statement: '从品牌发掘、签约、入驻、营销到销售，韩国品牌在中国落地的每一步，都由一个团队全程负责。',
  // 줄바꿈이 단어 중간에서 일어나지 않도록 단어 단위로 미리 나눔 (구두점은 앞 단어에 붙임)
  statementWords: ['从', '品牌', '发掘、', '签约、', '入驻、', '营销', '到', '销售，', '韩国', '品牌', '在', '中国', '落地', '的', '每一步，', '都由', '一个', '团队', '全程', '负责。'],
  why: {
    display: ['为什么', '选择 CHANG'],
    eyebrow: 'WHY CHANG',
    title: '为什么选择 CHANG',
    items: [
      { icon: 'globe', title: '韩国·香港·上海 自营网点', desc: '当地分公司直接运营，响应迅速、执行精准' },
      { icon: 'layers', title: '一站式服务', desc: '总代理、经销、TP、推广到医疗旅游，由一个团队负责' },
      { icon: 'chart', title: '数据驱动运营', desc: '分渠道月度报告，透明共享' },
      { icon: 'target', title: '结果导向的长期合作', desc: '共同制定目标，对结果负责' },
    ],
  },
  contact: {
    eyebrow: 'CONTACT',
    title: '携手 CHANG，开启/韩国品牌的/中国增长之路',
    cta: '合作咨询',
    channelsLabel: '联系方式',
    officesLabel: '业务网络',
    mailLabel: '邮件咨询',
    mailDesc: '欢迎通过邮件发送合作提案或咨询内容，我们将尽快回复。',
    copy: '复制邮箱',
    copied: '已复制',
    openMail: '用邮件应用打开',
    offices: [
      { region: 'KOREA HQ', name: 'CHANG CO., LTD.' },
      { region: 'HONG KONG', name: 'KNB COMMERCIAL HK CO., LIMITED' },
      { region: 'SHANGHAI', name: '畅云智选（上海）贸易有限公司' },
    ],
    qr: [
      { file: 'kakaotalk-qr', alt: 'KakaoTalk 二维码，请使用 KakaoTalk 扫码添加' },
      { file: 'wechat-qr', alt: '微信二维码，请使用微信扫码添加' },
    ],
  },
  footer: {
    company: 'CHANG CO., LTD.',
    addressLabel: '地址',
  },
};

// 본사 주소. 한국어 페이지는 국문+영문, 중국어 페이지는 중문+영문. 배열 한 칸은 줄바꿈 없이 묶이는 단위
export const officeAddress = {
  ko: ['인천광역시 연수구', '인천타워대로 323,', '송도센트로드 A동 1901호', '(22007)'],
  zh: ['韩国仁川广域市', '延寿区仁川塔大路323号', '松岛Centroad A栋1901室', '邮编 22007'],
  en: ['Rm 1901,', 'Songdo Centroad Bldg. A,', '323, Incheon tower-daero,', 'Yeonsu-gu, Incheon, 22007,', 'Republic of Korea'],
};

// 협업 브랜드 로고 (출처: 회사소개서 2027 '협업 브랜드' 페이지). 파일: public/images/brands/
// group: true 는 소개서에서 위쪽 상자에 따로 묶여 있던 브랜드
export const brands = [
  { file: 'ckd-healthcare', ko: '종근당건강', en: 'Chong Kun Dang Healthcare', group: true },
  { file: 'lactofit', ko: '락토핏', en: 'LACTO-FIT', group: true },
  { file: 'lactojoy', ko: '락토조이', en: 'LACTO Joy', group: true },
  { file: 'imvita', ko: '아임비타', en: "I'mVita", group: true },
  { file: 'iclear', ko: '아이클리어', en: 'iClear', group: true },
  { file: 'promega', ko: '프로메가', en: 'Promega', group: true },
  { file: 'dayson', ko: '데이즈온', en: 'days on', group: false },
  { file: 'extreme', ko: '익스트림', en: 'EXTREME', group: false },
  { file: 'bnr17', ko: 'BNR17', en: 'BNR17', group: false },
  { file: 'ever-collagen', ko: '에버콜라겐', en: 'Ever Collagen', group: false },
  { file: 'kiklaeo', ko: '키클래오', en: 'Kiklaeo', group: false },
];

export const content: Record<Lang, typeof ko> = { ko, zh };

// TODO: 문의용 이메일이 정해지면 바꿔 주세요. 정해지기 전에는 문의 버튼이 문의 섹션으로만 이동합니다.
export const CONTACT_EMAIL = 'kimch@changcorp.kr';
