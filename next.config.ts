import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/keys-tour-prototype",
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
