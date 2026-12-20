import { defineConfig } from "astro/config";
import react from "@astrojs/react";
export default defineConfig({
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  integrations: [react()],
  base: process.env.SITE_BASE || "/",
  trailingSlash: "always",
  devToolbar: { enabled: false },
});
