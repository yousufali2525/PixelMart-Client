"use client";

import ProfileForm from "@/components/profile/ProfileForm";

export default function ProfilePage() {
  return (
    <main className="mx-auto w-full max-w-4xl space-y-8 py-2 sm:py-4">
      <div>
        <h1 className="page-heading">My Profile</h1>
        <p className="mt-2 max-w-2xl text-base leading-7 text-muted-foreground">
          View and update your PixelMart account information.
        </p>
      </div>
      <ProfileForm />
    </main>
  );
}
