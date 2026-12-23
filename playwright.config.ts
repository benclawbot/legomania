import {defineConfig,devices} from '@playwright/test';
export default defineConfig({
 testDir:'tests/browser',testMatch:'**/*.spec.ts',timeout:90_000,workers:1,
 use:{baseURL:'http://127.0.0.1:4173',...devices['Desktop Chrome'],launchOptions:{args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']},viewport:{width:1280,height:720},headless:true,screenshot:'only-on-failure',trace:'retain-on-failure'},
 webServer:{command:'npm run dev -- --port 4173 --strictPort',url:'http://127.0.0.1:4173',reuseExistingServer:!process.env.CI,timeout:45_000},
});
