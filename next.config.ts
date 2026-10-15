import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // This site is a live database-backed app; render pages on demand
  // instead of Next 16's cache-components prerender model.
  cacheComponents: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
