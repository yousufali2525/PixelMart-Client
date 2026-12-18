const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/\/$/, "");
const apiUrl = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
const betterAuthUrl = (process.env.NEXT_PUBLIC_BETTER_AUTH_URL ?? "").replace(/\/$/, "");
const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "support@pixelmart.com";

export const env = {
  apiUrl,
  appUrl,
  betterAuthUrl,
  imgbbApiKey: process.env.NEXT_PUBLIC_IMGBB_API_KEY ?? "",
  supportEmail,
} as const;