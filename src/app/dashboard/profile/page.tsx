import ResourcePage from "@/components/dashboard/ResourcePage";

export default function ProfilePage() {
  return <ResourcePage title="My Profile" endpoint="/api/users/me" description="Your account profile information." />;
}
