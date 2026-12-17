export function StaticPage({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-heading text-3xl font-bold">{title}</h1>
      <div className="mt-6 space-y-4 leading-relaxed text-muted-foreground">{children}</div>
    </div>
  );
}