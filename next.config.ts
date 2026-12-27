import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Stops Next.js from adding its own notes to the project
  agentRules: false,
  experimental: { agentUpgrade: false },
  // Short link that jumps to Rubato
  async redirects() {
    return [{ source: "/rubato", destination: "/#rubato", permanent: false }];
  },
};

export default nextConfig;
