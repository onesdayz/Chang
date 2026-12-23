# 주식회사 창 홈페이지

주식회사 창(CHANG CO., LTD.)의 기업 소개용 홈페이지입니다. 한국어와 중국어(간체)를 지원합니다.

## 기술 스택

- [Astro](https://astro.build) 7 (정적 사이트)
- [Tailwind CSS](https://tailwindcss.com) v4
- [GSAP](https://gsap.com) + [Lenis](https://lenis.darkroom.engineering) (스크롤 애니메이션)

## 시작하기

Node.js 22.12 이상이 필요합니다.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # dist/ 에 정적 파일 생성
npm run preview  # 빌드 결과 미리보기
```

## 폴더 구조

```
src/
  pages/         index.astro (한국어 /), zh/index.astro (중국어 /zh/), 404.astro (없는 주소 안내)
  layouts/       공통 레이아웃
  components/    Header, Home 등 화면 조각
  i18n/ui.ts     한국어·중국어 문구
  scripts/       GSAP·Lenis 애니메이션
  styles/        Tailwind 전역 스타일
public/          이미지, 파비콘 등 정적 파일
redirect/        www 없는 주소를 정식 주소로 보내는 페이지
```

## 다국어

- 한국어가 기본이며 `/`, 중국어는 `/zh/` 경로입니다.
- 메뉴 등 짧은 문구는 `src/i18n/ui.ts`, 본문은 `src/i18n/content.ts`에서 관리합니다 (출처: 회사소개서 2027).

## 아직 채워야 할 내용 (TODO)

- 문의 이메일: `src/i18n/content.ts`의 `CONTACT_EMAIL`
- 본사·지사 주소와 연락처: `src/components/Home.astro` 문의 섹션

## 배포

- 정식 주소는 https://www.changcorp.kr 입니다. `main`에 올리면 Cloudflare Pages가 자동으로 빌드·배포합니다 (빌드 명령 `npm run build`, 출력 폴더 `dist`, 환경변수 없음).
- `changcorp.kr`(www 없는 주소)은 GitHub Pages에 올린 `redirect/` 페이지가 정식 주소로 보냅니다 (`.github/workflows/deploy-pages.yml`).
- 다른 주소에 올릴 때는 `SITE_URL`(도메인), `BASE_PATH`(하위 경로) 환경변수로 바꿉니다.

## 참고

- 중국 본토 접속을 고려해 Google Fonts 등 구글 서비스는 쓰지 않고, 폰트(Pretendard)는 npm 패키지로 함께 배포해 셀프호스팅합니다.
