import { Suspense } from "react";
import SellerProductManager from "@/components/dashboard/SellerProductManager";

export default function SellerProductsPage() {
  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <h1 className="text-3xl font-bold">Product Management</h1>
      <Suspense fallback={<p className="text-muted-foreground">Loading products...</p>}>
        <SellerProductManager />
      </Suspense>
    </main>
  );
}
