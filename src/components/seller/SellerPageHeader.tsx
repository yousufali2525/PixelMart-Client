import type { ReactNode } from "react";

type SellerPageHeaderProps = {
  title: string;
  subtitle: string;
  action?: ReactNode;
  badge?: ReactNode;
};

export function SellerPageHeader({
  title,
  subtitle,
  action,
  badge,
}: SellerPageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 space-y-2">
        {badge ? <div className="flex flex-wrap items-center gap-2">{badge}</div> : null}
        <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {title}
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">{subtitle}</p>
      </div>
      {action ? <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div> : null}
    </header>
  );
}
