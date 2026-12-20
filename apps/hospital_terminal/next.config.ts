import type { NextConfig } from "next";
import path from "path";
import { config as loadRootEnv } from "dotenv";

// Load the GLOBAL monorepo-root .env so every service shares one env file.
// Real process env vars still take precedence (override: false is default).
loadRootEnv({ path: path.resolve(__dirname, "..", "..", ".env") });

// Customer / AI panel lives in the separate ai-chat app (zone on :3003).
// The terminal owns the public route names (/customer, /customer/chat, ...)
// and redirects them to that zone — see docs/ROUTING.md.
const AI_CHAT_URL = (
  process.env.AI_CHAT_URL ||
  process.env.NEXT_PUBLIC_AI_CHAT_URL ||
  "http://localhost:3003"
).replace(/\/$/, "")

const nextConfig: NextConfig = {
  // Standalone server output (lean production build)
  // (apps/hospital_terminal/.next/standalone).
  output: "standalone",
  outputFileTracingRoot: path.resolve(__dirname, "..", ".."),
  async redirects() {
    return [
      // Legacy entry points. These used to be app-router pages calling
      // redirect() — but as static-prerendered pages they compiled down to a
      // blank HTML with <meta http-equiv="refresh">, not a real HTTP 307.
      // Declared here instead: next.config redirects are checked BEFORE the
      // filesystem, so they answer at the edge with a real status and never
      // render at all (see docs/01-app/02-guides/redirecting.md).
      { source: "/hub", destination: "/", permanent: false },
      { source: "/ai", destination: "/ai/chat", permanent: false },
      { source: "/customer", destination: `${AI_CHAT_URL}/`, permanent: false },
      { source: "/customer/chat", destination: `${AI_CHAT_URL}/chat`, permanent: false },
      { source: "/customer/map", destination: `${AI_CHAT_URL}/map`, permanent: false },
      { source: "/customer/nearby", destination: `${AI_CHAT_URL}/nearby`, permanent: false },
    ]
  },
  transpilePackages: ["@swasthara/ui", "@swasthara/core", "@swasthara/ai-ui"],
  turbopack: {
    // NOTE(Phase A2): was `__dirname`. Widened to the monorepo root so the
    // Turbopack project boundary includes ../../packages/* (@swasthara/ai-ui
    // etc., npm-linked under node_modules). With root: __dirname, Turbopack
    // refuses to resolve anything outside apps/hospital_terminal — even an
    // explicit relative import — so `npm run build` failed with
    // "Can't resolve '@swasthara/ai-ui'".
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
