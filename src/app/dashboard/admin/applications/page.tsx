import { Suspense } from "react";
import AdminManager from "@/components/dashboard/AdminManager";

export default function AdminPage() {
  return (
    <main className="mx-auto max-w-7xl py-8">
      <Suspense fallback={<p className="text-muted-foreground">Loading applications...</p>}>
        <AdminManager type="applications" />
      </Suspense>
    </main>
  );
}
