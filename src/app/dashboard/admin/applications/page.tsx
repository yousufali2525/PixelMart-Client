import AdminManager from "@/components/dashboard/AdminManager";

export default function AdminPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <AdminManager type="applications" />
    </main>
  );
}
