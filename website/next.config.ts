import type { NextConfig } from "next";

const apiProxyTarget =
  process.env.API_PROXY_TARGET ?? "http://localhost:8840";

// Dev only: review comments (prototypes/comments) via `npm run comments` on port 4322. See website/README.md.
const COMMENTS_TARGET = "http://127.0.0.1:4322";
const devCommentRewrites =
  process.env.NODE_ENV === "development"
    ? [
        { source: "/api/comments", destination: `${COMMENTS_TARGET}/api/comments` },
        { source: "/__comments/:file", destination: `${COMMENTS_TARGET}/comments/:file` },
      ]
    : [];

const nextConfig: NextConfig = {
  output: "export",
  // Bottom-left belongs to the review comments toolbar.
  devIndicators: { position: "bottom-right" },
  turbopack: { root: process.cwd() },
  // CSS goes into each page's HTML, so text paints without waiting for a dozen stylesheet requests.
  experimental: { inlineCss: true },
  async rewrites() {
    return [
      ...devCommentRewrites,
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
