import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  workers: 1,
  timeout: 60000,
  use: {
    baseURL: "http://127.0.0.1:3198",
    channel: "msedge",
    headless: true,
    launchOptions: {
      args: [
        "--use-fake-device-for-media-stream",
        "--use-fake-ui-for-media-stream",
      ],
    },
  },
  webServer: {
    command: "npm run start -- --port 3198 --hostname 127.0.0.1",
    url: "http://127.0.0.1:3198",
    reuseExistingServer: true,
    timeout: 90000,
  },
});
