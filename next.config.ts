import type { NextConfig } from "next";

const config: NextConfig = {
  ...(process.env.GITHUB_PAGES === "true" && {
    output: "export",
    trailingSlash: true,
    images: { unoptimized: true },
  }),
  turbopack: { root: process.cwd() },
  outputFileTracingRoot: process.cwd(),
};

export default config;
