import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@broadly/domain", "@broadly/db", "@broadly/workflows"],
  webpack(config) {
    config.resolve.extensionAlias = {
      ...config.resolve.extensionAlias,
      ".js": [".ts", ".tsx", ".js"],
    };
    return config;
  },
};

export default nextConfig;
