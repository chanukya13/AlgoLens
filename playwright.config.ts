import { defineConfig,devices } from "@playwright/test";
export default defineConfig({
 testDir:"./tests/e2e",
 fullyParallel:false,
 use:{baseURL:"http://127.0.0.1:3000",trace:"retain-on-failure"},
 projects:[{name:"desktop",use:{...devices["Desktop Chrome"]}},{name:"phone",use:{...devices["Pixel 7"],defaultBrowserType:"chromium"}}],
 webServer:{command:"npm run dev -- --hostname 127.0.0.1 --port 3000",url:"http://127.0.0.1:3000",reuseExistingServer:false,env:{NEXT_PUBLIC_FIREBASE_API_KEY:"demo-algolens-key",NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN:"localhost",NEXT_PUBLIC_FIREBASE_PROJECT_ID:"demo-algolens",NEXT_PUBLIC_FIREBASE_APP_ID:"demo-algolens-app"},timeout:120000}
});
