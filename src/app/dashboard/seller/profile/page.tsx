"use client";

import ProfileForm from "@/components/profile/ProfileForm";

export default function SellerProfilePage() {
  return (
    <main className="mx-auto min-h-screen max-w-4xl px-4 py-10">
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold">My Profile</h1>
        <p className="mt-2 text-muted-foreground">View and update your PixelMart account information.</p>
      </div>
      <ProfileForm />
    </main>
  );
}
