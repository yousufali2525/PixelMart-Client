import ResourcePage from "@/components/dashboard/ResourcePage";

export default function SellerSalesPage() {
  return <ResourcePage title="Sales" endpoint="/api/sellers/sales" description="Your product sales and order activity." />;
}
