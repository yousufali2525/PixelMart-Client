export function StaticPage({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12 text-foreground sm:px-6 sm:py-16 lg:px-8">
      <h1 className="page-heading">{title}</h1>
      <div className="mt-6 max-w-2xl space-y-4 text-base leading-7 text-muted-foreground">{children}</div>
    </div>
  );
}