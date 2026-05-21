import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@broadly/domain"],
};

export default nextConfig;
