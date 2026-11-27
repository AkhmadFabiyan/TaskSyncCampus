import { defineConfig } from "@playwright/test";

// Runs against the static export (npm run build first), in phone and desktop widths.
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  reporter: "list",
  use: { baseURL: "http://localhost:4100", channel: "msedge", locale: "id-ID" },
  webServer: { command: "node scripts/serve.mjs", env: { PORT: "4100" }, url: "http://localhost:4100", reuseExistingServer: false },
  projects: [
    { name: "hp", use: { viewport: { width: 360, height: 740 }, hasTouch: true } },
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
  ],
});
