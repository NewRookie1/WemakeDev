import type { NextConfig } from "next";
import path from "path";
import { config as loadRootEnv } from "dotenv";

// Load the GLOBAL monorepo-root .env so every service shares one env file.
// Real process env vars still take precedence (override: false is default).
loadRootEnv({ path: path.resolve(__dirname, "..", "..", ".env") });

const nextConfig: NextConfig = {
  // Standalone server output (lean production build)
  // (apps/ai-chat/.next/standalone).
  output: "standalone",
  outputFileTracingRoot: path.resolve(__dirname, "..", ".."),
  transpilePackages: ["@swasthara/ui", "@swasthara/core", "@swasthara/ai-ui"],
  turbopack: {
    root: path.resolve(__dirname, "..", ".."),
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  // Phase C frontend performance: smaller responses + modern image formats.
  compress: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
