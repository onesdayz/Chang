// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // 도메인이 정해지면 바꿔 주세요.
  site: 'https://example.com',
  i18n: {
    defaultLocale: 'ko',
    locales: ['ko', 'zh'],
    routing: { prefixDefaultLocale: false },
  },
  vite: { plugins: [tailwindcss()] },
});
