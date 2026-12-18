import { Suspense } from "react";
import AdminManager from "@/components/dashboard/AdminManager";

export default function AdminPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <Suspense fallback={<p className="text-muted-foreground">Loading applications...</p>}>
        <AdminManager type="applications" />
      </Suspense>
    </main>
  );
}
