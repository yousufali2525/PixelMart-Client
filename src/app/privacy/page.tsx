import { StaticPage } from "@/components/shared/StaticPage";

export default function PrivacyPage() {
  return (
    <StaticPage title="Privacy Policy">
      <p>We collect your name, email and profile photo to create and manage your account.</p>
      <p>Payments are processed by Stripe. We never store your card details.</p>
      <p>We do not sell your personal data. You can ask us to delete your account at any time.</p>
    </StaticPage>
  );
}