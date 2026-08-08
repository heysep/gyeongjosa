import { defineConfig } from '@apps-in-toss/web-framework/config';

export default defineConfig({
  // src/config.ts APP_NAME과 문자 단위 동일. 딥링크 intoss://chukuigum.
  appName: 'chukuigum',
  brand: {
    displayName: '축의금 얼마',
    primaryColor: '#C2255C',
    icon: 'https://static.toss.im/appsintoss/61245/d84bd6ff-73e1-4b8c-8621-ffeaa9334b0c.png',
  },
  web: { host: 'localhost', port: 5173, commands: { dev: 'vite', build: 'vite build' } },
  permissions: [],
  outdir: 'dist',
});
