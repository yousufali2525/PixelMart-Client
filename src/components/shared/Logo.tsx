import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  iconOnly?: boolean;
  asLink?: boolean;
}

function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm",
        className
      )}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M5 7.5C5 6.11929 6.11929 5 7.5 5H16.5C17.8807 5 19 6.11929 19 7.5V16.5C19 17.8807 17.8807 19 16.5 19H7.5C6.11929 19 5 17.8807 5 16.5V7.5Z"
          fill="currentColor"
          fillOpacity="0.22"
        />
        <path
          d="M8 8H11V11H8V8ZM13 8H16V11H13V8ZM8 13H11V16H8V13ZM13.25 13H16V15.75H13.25V13Z"
          fill="currentColor"
        />
      </svg>
    </span>
  );
}

export function Logo({ className, iconOnly = false, asLink = true }: LogoProps) {
  const content = (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      {!iconOnly ? (
        <span className="font-heading text-xl font-bold tracking-tight text-foreground">
          Pixel<span className="text-primary">Mart</span>
        </span>
      ) : null}
    </span>
  );

  if (!asLink) return content;

  return (
    <Link
      href="/"
      aria-label="PixelMart home"
      className="inline-flex w-fit shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      {content}
    </Link>
  );
}
