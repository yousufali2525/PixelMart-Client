import { StaticPage } from "@/components/shared/StaticPage";

export default function AboutPage() {
  return (
    <StaticPage title="About PixelMart">
      <p>
        PixelMart is a multi-vendor marketplace where independent creators publish and sell
        digital products such as templates, UI kits, source code, graphics and e-books.
      </p>
      <p>
        Every product is reviewed by our team before it goes live, and every payment is verified
        on our server, so buyers and creators can trust each purchase.
      </p>
      <p>Creators keep 90% of every sale. We keep 10% to run the platform.</p>
    </StaticPage>
  );
}