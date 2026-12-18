import type { NextConfig } from "next";

const apiProxyTarget =
  process.env.API_PROXY_TARGET ?? "http://localhost:8840";

const nextConfig: NextConfig = {
  output: "export",
  turbopack: { root: process.cwd() },
  // CSS goes into each page's HTML, so text paints without waiting for a dozen stylesheet requests.
  experimental: { inlineCss: true },
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${apiProxyTarget}/api/:path*` },
      { source: "/oauth/:path*", destination: `${apiProxyTarget}/oauth/:path*` },
    ];
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "miro.medium.com", pathname: "/**" },
      { protocol: "https", hostname: "picsum.photos", pathname: "/**" },
    ],
  },
};

export default nextConfig;
