import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex min-h-[60vh] w-full items-center justify-center px-6 py-16">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
          <Loader2 className="h-7 w-7 animate-spin" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <p className="text-base font-semibold font-heading text-foreground">Loading PixelMart</p>
          <p className="text-sm text-muted-foreground">Preparing your experience...</p>
        </div>
      </div>
    </div>
  );
}
