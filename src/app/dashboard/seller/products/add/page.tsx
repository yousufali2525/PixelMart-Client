import { Suspense } from "react";
import SellerProductForm from "@/components/seller/SellerProductForm";
import { SellerLoadingState } from "@/components/seller/SellerStates";

export default function AddSellerProductPage() {
  return (
    <div className="mx-auto w-full max-w-6xl">
      <Suspense
        fallback={
          <SellerLoadingState label="Loading product form..." rows={6} />
        }
      >
        <SellerProductForm />
      </Suspense>
    </div>
  );
}
