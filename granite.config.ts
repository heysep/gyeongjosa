import { defineConfig } from '@apps-in-toss/web-framework/config';

export default defineConfig({
  // src/config.ts APP_NAME과 문자 단위 동일. 딥링크 intoss://chukuigum.
  appName: 'chukuigum',
  brand: {
    displayName: '경조사비 계산기',
    primaryColor: '#C2255C',
    icon: 'https://static.toss.im/appsintoss/61245/00ec586a-da98-4863-b753-b40be75a1e04.png',
  },
  web: { host: 'localhost', port: 5173, commands: { dev: 'vite', build: 'vite build' } },
  permissions: [],
  outdir: 'dist',
});
