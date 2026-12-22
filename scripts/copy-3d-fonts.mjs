// 3D 버전(public/3d)은 빌드를 거치지 않는 정적 파일이라, 기본 버전과 같은 Pretendard 폰트를 빌드 직전에 복사해 둡니다.
// (package.json 의 prebuild / predev 에서 자동 실행. 복사본 public/3d/fonts 는 git 에 올리지 않음)
import { cpSync, mkdirSync } from 'node:fs';

const src = 'node_modules/pretendard/dist/web/variable';
const out = 'public/3d/fonts';
mkdirSync(out, { recursive: true });
cpSync(`${src}/pretendardvariable-dynamic-subset.css`, `${out}/pretendard.css`);
cpSync(`${src}/woff2-dynamic-subset`, `${out}/woff2-dynamic-subset`, { recursive: true });
