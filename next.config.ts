import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Vercel manages build output; no `output: standalone` needed (that was for Docker/Railway) */
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
};

export default nextConfig;
