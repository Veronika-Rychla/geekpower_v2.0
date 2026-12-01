import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The /docs pages read docs/*.md at request time, so ship them with those routes
  outputFileTracingIncludes: {
    "/docs": ["./docs/**/*.md"],
    "/docs/*": ["./docs/**/*.md"],
  },
};

export default nextConfig;
