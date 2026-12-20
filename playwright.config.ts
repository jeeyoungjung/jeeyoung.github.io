import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  timeout: 60000,
  use: {
    baseURL: "http://127.0.0.1:4317" + (process.env.SITE_BASE || "") + "/",
    reducedMotion: "reduce",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: "npm run preview -- --port 4317 --host 127.0.0.1 --ignore-lock",
    port: 4317,
    stdout: "pipe",
  },
});
