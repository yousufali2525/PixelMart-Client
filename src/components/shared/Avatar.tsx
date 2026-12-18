"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { resolveMediaUrl } from "./SafeImage";

type AvatarSize = "sm" | "md" | "lg" | "xl";

const sizeClasses: Record<AvatarSize, string> = {
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-16 text-base",
  xl: "size-20 text-xl",
};

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
}

interface AvatarProps {
  src?: string | null;
  name?: string | null;
  size?: AvatarSize;
  className?: string;
}

export function Avatar({ src, name, size = "md", className }: AvatarProps) {
  const resolved = resolveMediaUrl(src);
  const [failed, setFailed] = useState(false);
  const label = (name ?? "").trim();

  useEffect(() => {
    setFailed(false);
  }, [resolved]);

  if (!resolved || failed) {
    return (
      <div
        role="img"
        aria-label={label ? `${label} avatar` : "User avatar"}
        className={cn(
          "flex shrink-0 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary",
          sizeClasses[size],
          className
        )}
      >
        {initials(label)}
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={label ? `${label} avatar` : "User avatar"}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={cn("shrink-0 rounded-full object-cover", sizeClasses[size], className)}
    />
  );
}
