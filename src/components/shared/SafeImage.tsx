"use client";

import { useEffect, useState, type ImgHTMLAttributes, type ReactNode } from "react";
import { ImageOff } from "lucide-react";
import { env } from "@/lib/env";
import { cn } from "@/lib/utils";

export function resolveMediaUrl(source?: string | null): string {
  if (!source) return "";
  const value = source.trim();
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;
  if (value.startsWith("//")) return `https:${value}`;
  if (!env.apiUrl) return value;
  return `${env.apiUrl}/${value.replace(/^\/+/, "")}`;
}

interface SafeImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt"> {
  src?: string | null;
  alt: string;
  fallback?: ReactNode;
  fallbackClassName?: string;
}

export function SafeImage({
  src,
  alt,
  fallback,
  fallbackClassName,
  className,
  loading = "lazy",
  ...props
}: SafeImageProps) {
  const resolved = resolveMediaUrl(src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [resolved]);

  if (!resolved || failed) {
    return (
      <>
        {fallback ?? (
          <div
            className={cn(
              "flex h-full w-full flex-col items-center justify-center gap-1 bg-muted p-2 text-center text-muted-foreground",
              fallbackClassName
            )}
            role="img"
            aria-label={alt ? `${alt} placeholder` : "Image placeholder"}
          >
            <ImageOff className="size-5" aria-hidden="true" />
            <span className="text-[10px] font-medium">No image</span>
          </div>
        )}
      </>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      className={className}
      onError={() => setFailed(true)}
      {...props}
    />
  );
}
