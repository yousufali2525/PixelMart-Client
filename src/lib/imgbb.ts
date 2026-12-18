import { toast } from "sonner";
import { env } from "./env";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 2 * 1024 * 1024;

export async function uploadImageToImgbb(file: File): Promise<string> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    const message = "Only JPG, PNG, or WEBP images are allowed.";
    toast.error(message);
    throw new Error(message);
  }

  if (file.size > MAX_SIZE) {
    const message = "Image must be 2MB or smaller.";
    toast.error(message);
    throw new Error(message);
  }

  if (!env.imgbbApiKey) {
    const message = "Image upload is not configured.";
    toast.error(message);
    throw new Error(message);
  }

  const body = new FormData();
  body.append("image", file);

  try {
    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(env.imgbbApiKey)}`,
      { method: "POST", body }
    );

    const payload = (await response.json().catch(() => null)) as {
      success?: boolean;
      data?: { url?: string; display_url?: string };
      error?: { message?: string };
    } | null;

    const url = payload?.data?.display_url ?? payload?.data?.url;

    if (!response.ok || !payload?.success || !url) {
      throw new Error(payload?.error?.message ?? "Image upload failed. Please try again.");
    }

    toast.success("Image uploaded successfully");
    return url;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Image upload failed. Please try again.";
    toast.error(message);
    throw error instanceof Error ? error : new Error(message);
  }
}
