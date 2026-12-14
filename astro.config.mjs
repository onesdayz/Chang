// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// 배포 주소: SITE_URL(도메인)과 BASE_PATH(하위 경로)는 배포 환경에서 넘겨줍니다.
// GitHub Pages: SITE_URL=https://onesdayz.github.io, BASE_PATH=/Chang
// 자체 도메인/홍콩 서버 등: 둘 다 비워 두면 루트(/)에 배포됩니다.
export default defineConfig({
  site: process.env.SITE_URL || 'https://example.com',
  base: process.env.BASE_PATH || '/',
  i18n: {
    defaultLocale: 'ko',
    locales: ['ko', 'zh'],
    routing: { prefixDefaultLocale: false },
  },
  vite: { plugins: [tailwindcss()] },
});
