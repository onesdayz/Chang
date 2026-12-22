/* 홈페이지 본문 문구 (출처: chang/src/i18n/content.ts + 'CHANG 홈페이지 수정 의견.pdf' 반영)
   문구를 바꾸려면 이 파일만 고치면 됩니다. */
(function () {
  'use strict';

  var EMAIL = 'kimch@changcorp.kr';

  var ko = {
    meta: { home: '처음으로', menu: '메뉴', prev: '이전 구간', next: '다음 구간', scroll: 'SCROLL', skip: '건너뛰기', basic: '기본 버전', v3d: '3D 버전' },
    nav: { about: '회사소개', affiliates: '계열사', business: '사업영역', process: '협업 프로세스', brands: '협업 브랜드', contact: '문의' },
    sections: ['출항', '회사 소개', '그룹 네트워크', '계열사', '사업 분야', '협업 프로세스', '협업 브랜드', '왜 창인가', '문의'],
    hud: { loc: '현재 위치', hdg: '침로', spd: '속력', boot: '항로를 준비하고 있습니다', hint: '스크롤 · 방향키 · 스와이프로 항해하세요' },
    zones: {
      incheon: 'INCHEON PORT', hq: 'SONGDO · CHANG HQ', group: 'SONGDO · GROUP AVENUE', biz: 'BUSINESS CENTER', office: 'HONG KONG · PROJECT OFFICE',
      mall: 'HONG KONG · BRAND MALL', sea: 'EN ROUTE · SHANGHAI', sh: 'SHANGHAI', map: 'ROUTE MAP'
    },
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
        { en: 'SHANGHAI', label: '상하이 지사' }
      ]
    },
    about: {
      eyebrow: 'ABOUT US',
      title: '회사 소개',
      headline: ['한국의 좋은 브랜드를', '중국 소비자에게, 가장 확실하게'],
      body: '주식회사 창은 한국과 중국을 잇는 종합 비즈니스 파트너입니다. B2B 총판·대리점, 중국 온라인 TP(공식몰 운영대행), 마케팅·홍보, 외국인 환자유치까지 원스톱으로 제공합니다.',
      points: [
        { icon: 'globe', title: '한국·홍콩·상하이 3개 거점' },
        { icon: 'layers', title: '원스톱 서비스' },
        { icon: 'handshake', title: '성과 중심 파트너십' }
      ],
      stats: [
        { n: 3, label: '한국 · 홍콩 · 상하이 거점' },
        { n: 4, label: '원스톱 사업 영역' },
        { n: 5, unit: '단계', label: '협업 프로세스' },
        { n: 11, label: '협업 브랜드' }
      ]
    },
    network: {
      eyebrow: 'OUR NETWORK',
      title: '그룹 네트워크',
      nodes: [
        { tag: 'KOREA HQ', place: '한국 본사 · 인천 송도', name: 'CHANG CO., LTD.', role: '브랜드 발굴·계약, 제품 소싱 및 수출' },
        { tag: 'HONG KONG', place: '홍콩 지사', name: 'KNB COMMERCIAL HK CO., LIMITED', role: '국제 무역 및 정산 거점' },
        { tag: 'SHANGHAI', place: '상하이 지사', name: '畅云智选(上海)贸易有限公司', role: '온·오프라인 채널 운영, 마케팅 및 유통' }
      ],
      caption: '한국 → 홍콩 → 상하이, 하나의 팀으로 연결된 밸류체인'
    },
    affiliates: {
      eyebrow: 'FAMILY COMPANIES',
      title: '계열사',
      items: [
        { logo: 'cyzx', name: '畅云智选(上海)贸易有限公司', sub: 'Changyun Zhixuan (Shanghai) Trading Co., Ltd.', desc: ['온·오프라인 채널 운영', '현지 마케팅'] },
        { logo: 'knb-hk', name: 'KNB COMMERCIAL HK CO., LIMITED', sub: '', desc: ['국제 무역 및 자금 정산 거점'] },
        { logo: 'hotel-regen', name: '호텔 리젠', sub: 'Hotel Regen', desc: ['호텔 운영', '숙박 서비스'] },
        { logo: 'vanterra', name: '(주)반테라', sub: '万拓国际', desc: ['쇼핑몰·백화점·기차역 보세 매장', '현장 즉시 수령', '매장 라이브 방송'] }
      ],
      caption: '무역·운영·보세 신유통·호텔 사업을 아우르는 CHANG 그룹'
    },
    business: {
      eyebrow: 'WHAT WE DO',
      title: '사업 분야',
      open: '자세히 보기',
      platformsLabel: '운영 플랫폼',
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
            { title: '가격 통합 관리', desc: '채널 간 가격 질서 유지' }
          ]
        },
        {
          no: '02', icon: 'store', title: '중국 온라인 TP',
          summary: '티몰·도우인 등 중국 공식몰의 개설부터 운영까지 전담합니다.',
          detailTitle: '중국 주요 플랫폼 공식몰 운영대행',
          detail: '',
          platforms: ['티몰', '도우인', '샤오홍슈', '위챗 미니프로그램', '자사몰·사적 채널'],
          features: [
            { title: '스토어 개설·입점', desc: '입점 심사부터 오픈까지' },
            { title: '상품·상세페이지 기획', desc: '현지 소비자 맞춤 콘텐츠' },
            { title: '광고·프로모션 운영', desc: '618·광군절(11.11) 시즌 캠페인' },
            { title: '고객 상담(CS)', desc: '판매 전·후 중국어 응대' },
            { title: '물류·재고 관리', desc: '입고부터 배송까지' },
            { title: '월간 성과 리포트', desc: '채널별 데이터 공유' }
          ]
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
            { title: '사적 채널 운영', desc: '위챗 커뮤니티와 웨이상 네트워크로 고객을 관리합니다' }
          ]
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
            { icon: 'heart', title: '사후 관리', desc: '귀국 후에도 위챗으로 경과를 확인합니다' }
          ],
          features: []
        }
      ]
    },
    process: {
      eyebrow: 'HOW WE WORK',
      title: '협업 프로세스',
      steps: [
        { icon: 'search', title: '시장·제품 분석', desc: '카테고리 경쟁 환경과 가격대 검토' },
        { icon: 'contract', title: '계약 체결', desc: '총판·대리·TP 중 최적의 협력 모델 설계' },
        { icon: 'store', title: '스토어 구축·입고', desc: '공식몰 오픈과 현지 재고 준비' },
        { icon: 'rocket', title: '마케팅 실행', desc: '콘텐츠·광고·라이브 브랜드별 맞춤 실행' },
        { icon: 'refresh', title: '리포트·최적화', desc: '월간 데이터로 전략 개선' }
      ],
      caption: '계약 이후에도 매월 성과를 함께 점검하고 전략을 조정합니다'
    },
    brands: {
      eyebrow: 'OUR PARTNERS',
      title: '협업 브랜드',
      caption: '많은 한국 브랜드가 창과 함께 중국 시장에서 성장하고 있습니다'
    },
    why: {
      eyebrow: 'WHY CHANG',
      title: '왜 창인가',
      items: [
        { icon: 'globe', title: '한국·홍콩·상하이 직영 거점', desc: '현지 지사가 직접 운영해 빠르고 정확합니다' },
        { icon: 'layers', title: '원스톱 서비스', desc: '총판·대리·TP·홍보·환자유치까지 한 팀이 책임집니다' },
        { icon: 'chart', title: '데이터 기반 운영', desc: '채널별 월간 리포트로 투명하게 공유합니다' },
        { icon: 'target', title: '성과 중심 파트너십', desc: '목표를 함께 세우고 결과까지 책임집니다' }
      ]
    },
    contact: {
      eyebrow: 'CONTACT',
      title: ['한국 브랜드의 중국 성장,', '창과 함께 시작하세요'],
      cta: '협업 문의하기',
      emailLabel: 'E-MAIL',
      qr: [
        { file: 'kakao', alt: '카카오톡 QR 코드 — 카카오톡으로 스캔해 주세요' },
        { file: 'wechat', alt: '위챗(微信) QR 코드 — 위챗으로 스캔해 주세요' }
      ],
      offices: [
        { region: 'KOREA HQ', name: 'CHANG CO., LTD.', role: '브랜드 발굴·계약, 제품 소싱 및 수출' },
        { region: 'HONG KONG', name: 'KNB COMMERCIAL HK CO., LIMITED', role: '국제 무역 및 정산 거점' },
        { region: 'SHANGHAI', name: '畅云智选(上海)贸易有限公司', role: '온·오프라인 채널 운영, 마케팅 및 유통' }
      ]
    },
    footer: { company: '주식회사 창 · CHANG CO., LTD.', addrLabel: '주소', addr: ['인천광역시 연수구 인천타워대로 323, 송도센트로드 A동 1901호 (22007)', 'Rm 1901, Songdo Centroad Bldg. A, 323, Incheon tower-daero, Yeonsu-gu, Incheon, 22007, Republic of Korea'] }
  };

  var zh = {
    meta: { home: '返回首页', menu: '菜单', prev: '上一站', next: '下一站', scroll: 'SCROLL', skip: '跳过', basic: '标准版', v3d: '3D 版' },
    nav: { about: '公司简介', affiliates: '集团成员', business: '业务领域', process: '合作流程', brands: '合作品牌', contact: '联系我们' },
    sections: ['启航', '公司简介', '三地联动', '集团成员', '业务领域', '合作流程', '合作品牌', '为什么选择 CHANG', '联系我们'],
    hud: { loc: '当前位置', hdg: '航向', spd: '航速', boot: '正在准备航线', hint: '滚动 · 方向键 · 滑动即可航行' },
    zones: ko.zones,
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
        { en: 'SHANGHAI', label: '上海分公司' }
      ]
    },
    about: {
      eyebrow: 'ABOUT US',
      title: '公司简介',
      headline: ['让优质韩国品牌，', '精准触达中国消费者'],
      body: 'CHANG 是连接韩中两国的综合商务合作伙伴，提供 B2B 总代理及经销、中国线上代运营（TP）、营销推广与赴韩医疗旅游等一站式服务。',
      points: [
        { icon: 'globe', title: '韩国 · 香港 · 上海 三地布局' },
        { icon: 'layers', title: '一站式服务' },
        { icon: 'handshake', title: '结果导向的长期合作' }
      ],
      stats: [
        { n: 3, label: '韩国 · 香港 · 上海' },
        { n: 4, label: '一站式业务领域' },
        { n: 5, unit: '步', label: '合作流程' },
        { n: 11, label: '合作品牌' }
      ]
    },
    network: {
      eyebrow: 'OUR NETWORK',
      title: '韩国 · 香港 · 上海 三地联动',
      nodes: [
        { tag: 'KOREA HQ', place: '韩国总部 · 仁川松岛', name: 'CHANG CO., LTD.', role: '品牌拓展签约、产品采购及出口' },
        { tag: 'HONG KONG', place: '香港分公司', name: 'KNB COMMERCIAL HK CO., LIMITED', role: '国际贸易与资金结算中心' },
        { tag: 'SHANGHAI', place: '上海分公司', name: '畅云智选（上海）贸易有限公司', role: '线上线下渠道运营、营销及分销' }
      ],
      caption: '韩国 → 香港 → 上海，一体化协同运营'
    },
    affiliates: {
      eyebrow: 'FAMILY COMPANIES',
      title: '集团成员',
      items: [
        { logo: 'cyzx', name: '畅云智选（上海）贸易有限公司', sub: 'Changyun Zhixuan (Shanghai) Trading Co., Ltd.', desc: ['中国线上线下渠道运营与营销'] },
        { logo: 'knb-hk', name: 'KNB COMMERCIAL HK CO., LIMITED', sub: '', desc: ['国际贸易与资金结算中心'] },
        { logo: 'hotel-regen', name: 'Hotel Regen', sub: '', desc: ['酒店运营与住宿服务'] },
        { logo: 'vanterra', name: '万拓国际', sub: 'VANTERRA', desc: ['购物中心、百货、高铁站保税门店', '即买即提', '门店直播'] }
      ],
      caption: '以 CHANG 为核心，涵盖贸易、运营、保税新零售与酒店'
    },
    business: {
      eyebrow: 'WHAT WE DO',
      title: '业务领域',
      open: '查看详情',
      platformsLabel: '运营平台',
      items: [
        {
          no: '01', icon: 'box', title: 'B2B 总代理 · 经销',
          summary: '供货至中国商超、百货、药店等线上线下渠道。',
          detailTitle: '从采购到分销，做品牌在中国的长期伙伴',
          detail: '产品铺货覆盖中国各大电商平台及商超、百货、药店、便利店等线下渠道；结合 TP 代运营，实现线上线下价格与渠道的统一管理。',
          features: [
            { title: '总代理 · 经销', desc: '独家总代理与区域经销合作' },
            { title: '采购', desc: '减轻品牌库存与资金压力' },
            { title: '全渠道铺货', desc: '商超 · 百货 · 药店 · 便利店' },
            { title: '价格体系管控', desc: '维护各渠道价格秩序' }
          ]
        },
        {
          no: '02', icon: 'store', title: '中国线上代运营（TP）',
          summary: '全程负责天猫、抖音等旗舰店的开设与运营。',
          detailTitle: '中国主流平台官方旗舰店全流程代运营',
          detail: '',
          platforms: ['天猫', '抖音', '小红书', '微信小程序', '私域商城'],
          features: [
            { title: '开店入驻', desc: '从入驻审核到店铺上线' },
            { title: '商品规划与详情页设计', desc: '贴合本地消费者的内容' },
            { title: '广告投放与促销活动', desc: '618、双十一（11.11）大促' },
            { title: '在线客服', desc: '售前 / 售后中文服务' },
            { title: '仓储物流与库存管理', desc: '从入仓到配送' },
            { title: '月度运营报告', desc: '分渠道数据共享' }
          ]
        },
        {
          no: '03', icon: 'megaphone', title: '营销推广',
          summary: '借助短视频与网红直播，推广品牌、企业与医院。',
          detailTitle: '为韩国品牌、企业及医院提供中国社媒推广与直播带货服务',
          detail: '',
          features: [
            { title: '社媒内容营销', desc: '通过小红书、抖音短视频与 KOC 种草内容扩大曝光' },
            { title: '平台广告投放', desc: '抖音、小红书、天猫等主流平台广告投放与管理' },
            { title: '网红直播带货', desc: '邀约网红达人，开展直播带货' },
            { title: '私域运营', desc: '依托微信社群与微商网络精细化运营客户' }
          ]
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
            { icon: 'heart', title: '术后回访', desc: '回国后通过微信持续跟进恢复情况' }
          ],
          features: []
        }
      ]
    },
    process: {
      eyebrow: 'HOW WE WORK',
      title: '合作流程',
      steps: [
        { icon: 'search', title: '市场与产品分析', desc: '研究品类竞争格局与价格区间' },
        { icon: 'contract', title: '签约合作', desc: '在总代理、经销与 TP 中设计适合的合作模式' },
        { icon: 'store', title: '开店与备货', desc: '旗舰店上线与本地库存准备' },
        { icon: 'rocket', title: '营销执行', desc: '内容、广告与直播，按品牌定制执行' },
        { icon: 'refresh', title: '报告与优化', desc: '以月度数据持续优化策略' }
      ],
      caption: '签约后每月共同复盘业绩、优化策略'
    },
    brands: {
      eyebrow: 'OUR PARTNERS',
      title: '合作品牌',
      caption: '众多韩国品牌正与 CHANG 携手在中国市场成长'
    },
    why: {
      eyebrow: 'WHY CHANG',
      title: '为什么选择 CHANG',
      items: [
        { icon: 'globe', title: '韩国 · 香港 · 上海自营网点', desc: '当地分公司直接运营，响应迅速、执行精准' },
        { icon: 'layers', title: '一站式服务', desc: '总代理、经销、TP、推广到医疗旅游，由一个团队负责' },
        { icon: 'chart', title: '数据驱动运营', desc: '分渠道月度报告，透明共享' },
        { icon: 'target', title: '结果导向的长期合作', desc: '共同制定目标，对结果负责' }
      ]
    },
    contact: {
      eyebrow: 'CONTACT',
      // 화면 폭이 달라져도 "的"가 줄 맨 앞에 오지 않도록 줄 단위로 고정
      title: ['携手 CHANG，', '开启韩国品牌的', '中国增长之路'],
      cta: '合作咨询',
      emailLabel: 'E-MAIL',
      qr: [
        { file: 'kakao', alt: 'KakaoTalk 二维码 — 请使用 KakaoTalk 扫码添加' },
        { file: 'wechat', alt: '微信二维码 — 请使用微信扫码添加' }
      ],
      offices: [
        { region: 'KOREA HQ', name: 'CHANG CO., LTD.', role: '品牌拓展签约、产品采购及出口' },
        { region: 'HONG KONG', name: 'KNB COMMERCIAL HK CO., LIMITED', role: '国际贸易与资金结算中心' },
        { region: 'SHANGHAI', name: '畅云智选（上海）贸易有限公司', role: '线上线下渠道运营、营销及分销' }
      ]
    },
    footer: { company: 'CHANG CO., LTD.', addrLabel: '地址', addr: ['韩国仁川广域市 延寿区仁川塔大路323号 松岛Centroad A栋1901室 邮编 22007', 'Rm 1901, Songdo Centroad Bldg. A, 323, Incheon tower-daero, Yeonsu-gu, Incheon, 22007, Republic of Korea'] }
  };

  // 협업 브랜드 로고 (images/brands/). group: true 는 회사소개서에서 한 상자로 묶여 있던 브랜드
  var brands = [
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
    { file: 'kiklaeo', ko: '키클래오', en: 'Kiklaeo', group: false }
  ];

  var icons = {
    layout: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>',
    handshake: '<path d="m11 17 2 2a1 1 0 0 0 1.4-1.4"/><path d="m14 14 2.5 2.5a1 1 0 0 0 1.4-1.4l-3.9-3.9a2 2 0 0 0-2.8 0l-.9.9a1 1 0 0 1-1.4-1.4l2.8-2.8a3 3 0 0 1 3.5-.6l.7.4a2 2 0 0 0 1.4.2L21 7"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 0 0 1.4-1.4"/><path d="M3 4h8"/>',
    chart: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    box: '<path d="M21 8 12 3 3 8v8l9 5 9-5V8Z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
    store: '<path d="M4 10v10h16V10"/><path d="M2 10 4 4h16l2 6a3 3 0 0 1-5 2 3 3 0 0 1-5 0 3 3 0 0 1-5 0 3 3 0 0 1-5-2Z"/><path d="M10 20v-5h4v5"/>',
    megaphone: '<path d="m3 11 15-6v14L3 13v-2Z"/><path d="M7 13v5a2 2 0 0 0 4 0v-3.5"/><path d="M21 9v4"/>',
    hospital: '<path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"/><path d="M3 21h18M12 7v6M9 10h6M10 21v-4h4v4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    contract: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    rocket: '<path d="M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2"/><path d="M9 15 7 13c1-4 4-9 13-10-1 9-6 12-10 13Z"/><circle cx="14.5" cy="9.5" r="1.5"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.8-4M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.8 4M20 20v-4h-4"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    heart: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 12 5.5 5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    up: '<path d="m6 15 6-6 6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    anchor: '<circle cx="12" cy="5" r="2"/><path d="M12 7v14M5 12H3a9 9 0 0 0 18 0h-2M8 11h8"/>'
  };

  window.CHANG = { ko: ko, zh: zh, brands: brands, icons: icons, email: EMAIL };
})();
