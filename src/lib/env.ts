const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/\/$/, "");
const apiUrl = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");

export const env = {
  apiUrl,
  appUrl,
  imgbbApiKey: process.env.NEXT_PUBLIC_IMGBB_API_KEY ?? "",
} as const;