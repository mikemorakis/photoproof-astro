import node from "@astrojs/node";
import { defineConfig } from "astro/config";

// Pages are prerendered by default. src/pages/clients/[code].astro opts out (prerender = false) to show on-demand rendering.
export default defineConfig({
  output: "static",
  adapter: node({ mode: "standalone" }),
});
