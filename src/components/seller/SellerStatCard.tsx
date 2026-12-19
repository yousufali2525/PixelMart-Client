import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type SellerStatCardProps = {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  loading?: boolean;
  className?: string;
};

export function SellerStatCard({
  label,
  value,
  hint,
  icon: Icon,
  loading = false,
  className,
}: SellerStatCardProps) {
  return (
    <Card className={cn("h-full min-h-[8.75rem] rounded-2xl py-0", className)}>
      <CardContent className="flex h-full items-start justify-between gap-3 p-5">
        {loading ? (
          <div className="w-full space-y-3">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-8 w-32 max-w-full" />
            <Skeleton className="h-3 w-28" />
          </div>
        ) : (
          <>
            <div className="min-w-0 space-y-1.5">
              <p className="text-sm font-medium text-muted-foreground">{label}</p>
              <p className="break-words font-heading text-2xl font-bold tracking-tight text-foreground">
                {value}
              </p>
              {hint ? <p className="text-xs leading-5 text-muted-foreground">{hint}</p> : null}
            </div>
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Icon className="size-5" aria-hidden="true" />
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
