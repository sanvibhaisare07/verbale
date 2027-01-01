import { defineConfig } from "@playwright/test";
const port = Number(process.env.VERBALE_TEST_PORT || 3198);
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  workers: 1,
  timeout: 60000,
  use: {
    baseURL: "http://127.0.0.1:" + port,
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
    command: "npm run start -- --port " + port + " --hostname 127.0.0.1",
    url: "http://127.0.0.1:" + port,
    reuseExistingServer: true,
    timeout: 90000,
  },
});
