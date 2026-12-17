import ResourcePage from "@/components/dashboard/ResourcePage";
import { endpoints } from "@/lib/api";

export default function SellerEarningsPage() {
  return <ResourcePage title="Earnings" endpoint={endpoints.seller.earnings} description="Your marketplace earnings and payout information." />;
}
