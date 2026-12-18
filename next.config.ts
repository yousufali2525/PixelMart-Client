
import type { NextConfig } from "next";

const apiProxyTarget = process.env.API_PROXY_TARGET?.replace(/\/$/, "");

if (!apiProxyTarget) {
  throw new Error("API_PROXY_TARGET is not set");
}

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  async rewrites() {
    return [
      {
        source: "/api/auth/:path*",
        destination: "https://pixelmart-server.onrender.com/api/auth/:path*",
      },
      { source: "/api/:path*", destination: `${apiProxyTarget}/api/:path*` },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
