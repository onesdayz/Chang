// 사이트가 하위 경로(예: GitHub Pages의 /Chang/)에 올라가도 링크가 맞도록 base 경로를 붙여 줍니다.
const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const url = (path: string) => `${base}${path}`;
