import ResourcePage from "@/components/dashboard/ResourcePage";
import { endpoints } from "@/lib/api";

export default function SellerSalesPage() {
  return <ResourcePage title="Sales" endpoint={endpoints.seller.sales} description="Your product sales and order activity." />;
}
