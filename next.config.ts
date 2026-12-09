import type { NextConfig } from "next";

// Built as plain files (HTML, CSS, JS, JSON, photos) so any static host can
// serve it, e.g. GitHub Pages at https://<user>.github.io/transworld-web/.
// NEXT_PUBLIC_BASE_PATH is that sub-folder ("/transworld-web"); leave it unset
// when the site sits at the root of a domain.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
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
