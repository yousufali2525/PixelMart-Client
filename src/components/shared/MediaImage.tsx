"use client";

import { useEffect, useState, type ImgHTMLAttributes, type ReactNode } from "react";
import { env } from "@/lib/env";

function resolveMediaUrl(source?: string | null): string {
  if (!source) return "";
  const value = source.trim();
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;
  if (value.startsWith("//")) return `https:${value}`;
  if (!env.apiUrl) return value;
  return `${env.apiUrl}/${value.replace(/^\/+/, "")}`;
}

interface MediaImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> {
  src?: string | null;
  fallback: ReactNode;
}

export function MediaImage({ src, alt, fallback, className, ...props }: MediaImageProps) {
  const resolved = resolveMediaUrl(src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [resolved]);

  if (!resolved || failed) {
    return <>{fallback}</>;
  }

  return (
    <img
      src={resolved}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
      decoding="async"
      {...props}
    />
  );
}
