import type { NextConfig } from "next";

const config: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com" }],
  },
  // The generated-HTML fallback (#247) runs Chromium in the untangle route's after(). Its binaries are read
  // at runtime, not imported, so tracing misses them. Bun links the package from the root's node_modules/.bun,
  // so both paths are listed. The key is a route glob: brackets would be a character class, hence `*`.
  outputFileTracingIncludes: {
    "/api/untangles/*": [
      "./node_modules/@sparticuz/chromium/bin/**",
      "../../node_modules/.bun/@sparticuz+chromium@*/node_modules/@sparticuz/chromium/bin/**",
    ],
  },
};

export default config;
