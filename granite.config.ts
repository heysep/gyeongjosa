import { defineConfig } from '@apps-in-toss/web-framework/config';

export default defineConfig({
  // src/config.ts APP_NAME과 문자 단위 동일. 딥링크 intoss://gyeongjosa.
  appName: 'gyeongjosa',
  brand: {
    displayName: '경조사비 계산기',
    primaryColor: '#C2255C',
    icon: '',
  },
  web: { host: 'localhost', port: 5173, commands: { dev: 'vite', build: 'vite build' } },
  permissions: [],
  outdir: 'dist',
});
