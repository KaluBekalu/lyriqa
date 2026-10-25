import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // This site is a live database-backed app; render pages on demand
  // instead of Next 16's cache-components prerender model.
  cacheComponents: false,
  // @lyriqa/core ships raw TypeScript (shared with the mobile app).
  transpilePackages: ["@lyriqa/core"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
