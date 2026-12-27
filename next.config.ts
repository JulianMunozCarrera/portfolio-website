import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Stops Next.js from adding its own notes to the project
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
