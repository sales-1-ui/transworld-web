import type { NextConfig } from "next";

// Cache Components is turned off for now: the catalog is a local JSON snapshot,
// so plain static generation + on-demand rendering is all we need. When the
// Supabase sync lands, revisit caching (see node_modules/next/dist/docs).
const nextConfig: NextConfig = {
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
