import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // This site is a live database-backed app; render pages on demand
  // instead of Next 16's cache-components prerender model.
  cacheComponents: false,
  // @lyriqa/core ships raw TypeScript (shared with the mobile app).
  transpilePackages: ["@lyriqa/core"],
  // PostHog ingest proxy: events go to our own origin, then on to PostHog EU.
  async rewrites() {
    return [
      { source: "/ingest/static/:path*", destination: "https://eu-assets.i.posthog.com/static/:path*" },
      { source: "/ingest/:path*", destination: "https://eu.i.posthog.com/:path*" },
    ];
  },
  // PostHog's API paths end in a slash; don't let Next redirect them.
  skipTrailingSlashRedirect: true,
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
