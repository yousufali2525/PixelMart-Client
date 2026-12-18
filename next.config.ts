
import type { NextConfig } from "next";

const apiUrl = process.env.NEXT_PUBLIC_API_URL;
const appUrl = process.env.NEXT_PUBLIC_APP_URL;

if (!apiUrl) {
  throw new Error("NEXT_PUBLIC_API_URL is not set");
}

type RemotePattern = NonNullable<NonNullable<NextConfig["images"]>["remotePatterns"]>[number];

function hostPattern(value: string | undefined): RemotePattern | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return {
      protocol: url.protocol === "http:" ? "http" : "https",
      hostname: url.hostname,
      ...(url.port ? { port: url.port } : {}),
      pathname: "/**",
    };
  } catch {
    return null;
  }
}

const remotePatterns: RemotePattern[] = [
  { protocol: "https", hostname: "i.ibb.co", pathname: "/**" },
  { protocol: "https", hostname: "ibb.co", pathname: "/**" },
  { protocol: "https", hostname: "picsum.photos", pathname: "/**" },
  { protocol: "https", hostname: "fastly.picsum.photos", pathname: "/**" },
  { protocol: "https", hostname: "lh3.googleusercontent.com", pathname: "/**" },
  ...([hostPattern(apiUrl), hostPattern(appUrl)].filter(Boolean) as RemotePattern[]),
];

const nextConfig: NextConfig = {
  images: {
    remotePatterns,
  },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${apiUrl}/api/:path*` }];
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
