"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signUp } from "@/lib/auth-client";

const fields = [
  { name: "name", label: "Name", type: "text" },
  { name: "email", label: "Email", type: "email" },
  { name: "image", label: "Profile photo link", type: "url" },
  { name: "password", label: "Password", type: "password" },
];

export default function RegisterPage() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password"));

    if (!/^(?=.*[a-z])(?=.*[A-Z]).{6,}$/.test(password)) {
      toast.error("Password needs 6+ characters, one uppercase and one lowercase letter");
      return;
    }

    setBusy(true);
    try {
      const { error } = await signUp.email({
        name: String(form.get("name")),
        email: String(form.get("email")),
        image: String(form.get("image")),
        password,
      });
      if (error) {
        toast.error(error.message ?? "Registration failed");
        return;
      }
      toast.success("Account created successfully");
      router.push("/dashboard/buyer");
    } catch {
      toast.error("Cannot reach the server");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-sm px-4 py-16">
      <h1 className="font-heading text-3xl font-bold">Create your account</h1>
      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        {fields.map((field) => (
          <div key={field.name} className="space-y-2">
            <Label htmlFor={field.name}>{field.label}</Label>
            <Input id={field.name} name={field.name} type={field.type} required />
          </div>
        ))}
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? "Creating account" : "Create account"}
        </Button>
      </form>
      <p className="mt-6 text-sm">
        Already have an account?{" "}
        <Link href="/login" className="text-primary underline">
          Log in
        </Link>
      </p>
    </div>
  );
}