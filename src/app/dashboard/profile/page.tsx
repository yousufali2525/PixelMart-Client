"use client";

import { FormEvent, useEffect, useState } from "react";
import { Save, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthContext } from "@/components/providers/AuthProvider";
import { authClient } from "@/lib/auth-client";

export default function ProfilePage() {
  const { user, refetch } = useAuthContext();
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setName(user?.name ?? "");
    setImage(user?.image ?? "");
  }, [user?.name, user?.image]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error("Name must be at least 2 characters");
      return;
    }
    setBusy(true);
    try {
      const { error } = await authClient.updateUser({
        name: name.trim(),
        image: image.trim() || undefined,
      });
      if (error) {
        toast.error(error.message ?? "Unable to update profile");
        return;
      }
      await refetch();
      toast.success("Profile updated successfully");
    } catch {
      toast.error("Cannot reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-4 py-10">
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold">My Profile</h1>
        <p className="mt-2 text-muted-foreground">View and update your PixelMart account information.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Account details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-6 flex items-center gap-4 rounded-xl bg-muted/40 p-4">
            {user?.image ? (
              <img src={user.image} alt={user.name ?? "Profile"} className="size-16 rounded-full object-cover" />
            ) : (
              <div className="flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                <UserRound className="size-7" />
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate font-semibold">{user?.name ?? "PixelMart user"}</p>
              <p className="truncate text-sm text-muted-foreground">{user?.email}</p>
              <p className="mt-1 text-xs capitalize text-muted-foreground">Role: {user?.role ?? "buyer"}</p>
            </div>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} minLength={2} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" value={user?.email ?? ""} disabled readOnly />
            </div>
            <div className="space-y-2">
              <Label htmlFor="image">Profile photo URL</Label>
              <Input id="image" type="url" value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://..." />
            </div>
            <Button type="submit" disabled={busy}>
              <Save className="mr-2 size-4" />
              {busy ? "Saving..." : "Save changes"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
