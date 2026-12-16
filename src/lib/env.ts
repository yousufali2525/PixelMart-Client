/**
 * Centralized environment access. Never hardcode URLs elsewhere.
 * NEXT_PUBLIC_* vars are inlined at build time by Next.js.
 */
export const env = {
  apiUrl: (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, ""),
  appUrl: (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, ""),
  imgbbApiKey: process.env.NEXT_PUBLIC_IMGBB_API_KEY || "",
} as const;
