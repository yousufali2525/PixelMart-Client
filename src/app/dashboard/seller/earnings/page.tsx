import ResourcePage from "@/components/dashboard/ResourcePage";

export default function SellerEarningsPage() {
  return <ResourcePage title="Earnings" endpoint="/api/sellers/earnings" description="Your marketplace earnings and payout information." />;
}
