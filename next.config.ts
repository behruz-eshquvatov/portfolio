import type { NextConfig } from "next";

const basePath = process.env.GITHUB_PAGES === "true" ? "/portfolio" : "";

const config: NextConfig = {
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  sassOptions: { additionalData: `$base-path: "${basePath}";` },
  ...(process.env.GITHUB_PAGES === "true" && {
    output: "export",
    trailingSlash: true,
    images: { unoptimized: true },
  }),
  turbopack: { root: process.cwd() },
  outputFileTracingRoot: process.cwd(),
};

export default config;
