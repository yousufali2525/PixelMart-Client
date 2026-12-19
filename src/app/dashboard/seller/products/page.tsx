import { Suspense } from "react";
import SellerProductManager from "@/components/dashboard/SellerProductManager";
import { SellerLoadingState } from "@/components/seller/SellerStates";

export default function SellerProductsPage() {
  return (
    <Suspense
      fallback={<SellerLoadingState label="Loading products..." rows={5} />}
    >
      <SellerProductManager />
    </Suspense>
  );
}
