import type { NextConfig } from "next";

const pollIntervalMs = Number(process.env.DEV_POLL_INTERVAL_MS) || undefined;

const nextConfig: NextConfig = {
  /* config options here */
  output: "standalone",
  watchOptions: { pollIntervalMs },
  cacheComponents: true,
  partialPrefetching: true,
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
