import { defineConfig } from '@apps-in-toss/web-framework/config';

export default defineConfig({
  // src/config.ts APP_NAME과 문자 단위 동일. 딥링크 intoss://chukuigum.
  appName: 'chukuigum',
  brand: {
    displayName: '축의금 얼마',
    primaryColor: '#C2255C',
    // 콘솔(미니앱 59829) iconUri 가 정본이다. 이전 값 d84bd6ff… 도 200 으로 열리지만
    // 콘솔 등록본과 다른 그림이었다(md5 eb9fe15e / 실물: 채운 봉투+그라데이션).
    icon: 'https://static.toss.im/appsintoss/61245/00ec586a-da98-4863-b753-b40be75a1e04.png',
  },
  web: { host: 'localhost', port: 5173, commands: { dev: 'vite', build: 'vite build' } },
  permissions: [],
  outdir: 'dist',
});
