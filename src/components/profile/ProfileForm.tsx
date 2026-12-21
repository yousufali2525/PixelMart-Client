"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { ExternalLink, Save } from "lucide-react";
import { toast } from "sonner";
import { useAuthContext } from "@/components/providers/AuthProvider";
import { Avatar } from "@/components/shared/Avatar";
import { ImageUploadButton } from "@/components/shared/ImageUploadButton";
import { SafeImage } from "@/components/shared/SafeImage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api, endpoints } from "@/lib/api";
import type { ApiResponse } from "@/types";

type ProfileData = {
  name?: string;
  email?: string;
  image?: string | null;
  photo?: string | null;
  phone?: string;
  bio?: string;
  role?: string;
  status?: string;
  storeName?: string;
  contactEmail?: string;
  website?: string;
  socialLink?: string;
};

type SellerProduct = {
  id?: string;
  _id?: string;
  name?: string;
  thumbnail?: string;
  price?: number;
  discountPrice?: number | null;
};

type ProfileErrors = Partial<Record<
  "name" | "phone" | "bio" | "image" | "storeName" | "contactEmail" | "website",
  string
>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[\d\s()-]{6,20}$/;
const BIO_LIMIT = 300;

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-sm font-medium text-destructive">
      {message}
    </p>
  );
}

export default function ProfileForm() {
  const { user, role, refetch } = useAuthContext();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("active");
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [sellerProducts, setSellerProducts] = useState<SellerProduct[]>([]);
  const [values, setValues] = useState({
    name: "",
    email: "",
    phone: "",
    bio: "",
    image: "",
    storeName: "",
    contactEmail: "",
    website: "",
  });

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const response = await api.get<ApiResponse<ProfileData>>(endpoints.users.me);
        const data = response.data ?? {};
        if (!active) return;
        setValues({
          name: data.name ?? user?.name ?? "",
          email: data.email ?? user?.email ?? "",
          phone: data.phone ?? "",
          bio: data.bio ?? "",
          image: data.image ?? data.photo ?? user?.image ?? "",
          storeName: data.storeName ?? "",
          contactEmail: data.contactEmail ?? "",
          website: data.website ?? data.socialLink ?? "",
        });
        setStatus(data.status ?? user?.status ?? "active");
      } catch {
        if (!active) return;
        setValues((prev) => ({
          ...prev,
          name: user?.name ?? "",
          email: user?.email ?? "",
          image: user?.image ?? "",
        }));
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [user?.id]);

  useEffect(() => {
    if (role !== "seller" || !user?.id) {
      setSellerProducts([]);
      return;
    }

    let active = true;
    api
      .get<ApiResponse<{ products?: SellerProduct[] }>>(endpoints.sellers.byId(user.id))
      .then((response) => {
        if (active) {
          setSellerProducts(Array.isArray(response.data?.products) ? response.data.products : []);
        }
      })
      .catch(() => {
        if (active) setSellerProducts([]);
      });

    return () => {
      active = false;
    };
  }, [role, user?.id]);

  function updateField(field: keyof typeof values, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field as keyof ProfileErrors]) return prev;
      const next = { ...prev };
      delete next[field as keyof ProfileErrors];
      return next;
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const nextErrors: ProfileErrors = {};
    const name = values.name.trim();
    const phone = values.phone.trim();
    const bio = values.bio.trim();
    const image = values.image.trim();

    if (!name) {
      nextErrors.name = "Full name is required.";
    } else if (name.length < 2) {
      nextErrors.name = "Name must be at least 2 characters.";
    } else if (name.length > 100) {
      nextErrors.name = "Name must be at most 100 characters.";
    }

    if (phone && !PHONE_PATTERN.test(phone)) {
      nextErrors.phone = "Enter a valid phone number (6 to 20 digits).";
    }

    if (bio.length > BIO_LIMIT) {
      nextErrors.bio = `Bio must be at most ${BIO_LIMIT} characters.`;
    }

    if (image && !isHttpsUrl(image)) {
      nextErrors.image = "Photo URL must be a valid link starting with https://.";
    }

    const storeName = values.storeName.trim();
    const contactEmail = values.contactEmail.trim();
    const website = values.website.trim();

    if (role === "seller") {
      if (storeName && (storeName.length < 3 || storeName.length > 60)) {
        nextErrors.storeName = "Store name must be 3 to 60 characters.";
      }
      if (contactEmail && !EMAIL_PATTERN.test(contactEmail)) {
        nextErrors.contactEmail = "Enter a valid contact email.";
      }
      if (website && !isHttpsUrl(website)) {
        nextErrors.website = "Website or social link must start with https://.";
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSaving(true);

    try {
      const payload: Record<string, string> = { name, phone, bio, image };
      if (role === "seller") {
        payload.storeName = storeName;
        payload.contactEmail = contactEmail;
        payload.website = website;
      }

      const response = await api.patch<ApiResponse<ProfileData>>(endpoints.users.me, payload);
      const updated = response.data;
      if (updated) {
        setValues((prev) => ({
          ...prev,
          name: updated.name ?? prev.name,
          phone: updated.phone ?? prev.phone,
          bio: updated.bio ?? prev.bio,
          image: updated.image ?? updated.photo ?? prev.image,
          storeName: updated.storeName ?? prev.storeName,
          contactEmail: updated.contactEmail ?? prev.contactEmail,
          website: updated.website ?? prev.website,
        }));
        setStatus(updated.status ?? status);
      }
      await refetch();
      toast.success("Profile updated successfully");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to update profile");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <Card className="rounded-2xl">
        <CardContent className="p-8 text-center text-sm text-muted-foreground">
          Loading profile...
        </CardContent>
      </Card>
    );
  }

  const displayRole = role ?? "buyer";
  const displayStatus = status || "active";

  return (
    <form onSubmit={submit} noValidate className="space-y-8">
      <Card className="gap-0 rounded-2xl py-0">
        <CardHeader className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6 sm:py-5">
          <CardTitle className="font-heading text-xl font-semibold">Account details</CardTitle>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="capitalize">
              Role: {displayRole}
            </Badge>
            <Badge variant={displayStatus === "blocked" ? "destructive" : "secondary"} className="capitalize">
              Status: {displayStatus}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-5 sm:p-6">
          <div className="space-y-6">
            <div className="flex min-w-0 flex-wrap items-center gap-4 rounded-xl bg-muted/40 p-4">
              <Avatar src={values.image} name={values.name || values.email} size="lg" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-foreground">{values.name || "PixelMart user"}</p>
                <p className="truncate text-sm text-muted-foreground">{values.email}</p>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="profile-name">Full name</Label>
                <Input
                  id="profile-name"
                  value={values.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  aria-invalid={Boolean(errors.name) || undefined}
                  aria-describedby={errors.name ? "name-error" : undefined}
                  disabled={saving}
                  required
                />
                <FieldError id="name-error" message={errors.name} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="profile-email">Email</Label>
                <Input id="profile-email" value={values.email} readOnly disabled />
              </div>

              <div className="space-y-2">
                <Label htmlFor="profile-phone">Phone</Label>
                <Input
                  id="profile-phone"
                  type="tel"
                  value={values.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  placeholder="+1 555 123 4567"
                  aria-invalid={Boolean(errors.phone) || undefined}
                  aria-describedby={errors.phone ? "phone-error" : undefined}
                  disabled={saving}
                />
                <FieldError id="phone-error" message={errors.phone} />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="profile-bio">Bio</Label>
                <Textarea
                  id="profile-bio"
                  value={values.bio}
                  onChange={(e) => updateField("bio", e.target.value)}
                  maxLength={BIO_LIMIT}
                  rows={4}
                  placeholder="Tell buyers a little about yourself"
                  aria-invalid={Boolean(errors.bio) || undefined}
                  aria-describedby={errors.bio ? "bio-error" : "bio-counter"}
                  disabled={saving}
                />
                <div className="flex items-center justify-between gap-3">
                  <FieldError id="bio-error" message={errors.bio} />
                  <p id="bio-counter" className="ml-auto text-xs text-muted-foreground">
                    {values.bio.length}/{BIO_LIMIT} characters
                  </p>
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="profile-image">Profile photo</Label>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Avatar src={values.image} name={values.name || values.email} size="xl" />
                  <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center">
                    <Input
                      id="profile-image"
                      type="url"
                      value={values.image}
                      onChange={(e) => updateField("image", e.target.value)}
                      placeholder="https://example.com/photo.jpg"
                      aria-invalid={Boolean(errors.image) || undefined}
                      aria-describedby={errors.image ? "image-error" : undefined}
                      disabled={saving}
                    />
                    <ImageUploadButton
                      label="Upload photo"
                      onUploaded={(url) => updateField("image", url)}
                      disabled={saving}
                      className="w-full sm:w-auto border-transparent bg-primary text-primary-foreground shadow-sm enabled:hover:bg-[color-mix(in_oklch,var(--primary),black_10%)] enabled:hover:text-primary-foreground dark:border-transparent dark:bg-primary dark:enabled:hover:bg-[color-mix(in_oklch,var(--primary),black_10%)] dark:enabled:hover:text-primary-foreground"
                    />
                  </div>
                </div>
                <FieldError id="image-error" message={errors.image} />
              </div>
            </div>

            <Button type="submit" disabled={saving} className="w-full sm:w-auto">
              {saving ? (
                <span className="mr-2 size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
              ) : (
                <Save className="mr-2 size-4" />
              )}
              {saving ? "Saving..." : "Save changes"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {displayRole === "seller" ? (
        <>
          <Card className="gap-0 rounded-2xl py-0">
            <CardHeader className="border-b border-border px-5 py-4 sm:px-6 sm:py-5">
              <CardTitle className="font-heading text-xl font-semibold">Seller details</CardTitle>
            </CardHeader>
            <CardContent className="p-5 sm:p-6">
              <div className="grid gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="seller-store-name">Store name</Label>
                  <Input
                    id="seller-store-name"
                    value={values.storeName}
                    onChange={(e) => updateField("storeName", e.target.value)}
                    aria-invalid={Boolean(errors.storeName) || undefined}
                    aria-describedby={errors.storeName ? "store-name-error" : undefined}
                    disabled={saving}
                  />
                  <FieldError id="store-name-error" message={errors.storeName} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="seller-contact-email">Contact email</Label>
                  <Input
                    id="seller-contact-email"
                    type="email"
                    value={values.contactEmail}
                    onChange={(e) => updateField("contactEmail", e.target.value)}
                    aria-invalid={Boolean(errors.contactEmail) || undefined}
                    aria-describedby={errors.contactEmail ? "contact-email-error" : undefined}
                    disabled={saving}
                  />
                  <FieldError id="contact-email-error" message={errors.contactEmail} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="seller-website">Website or social link</Label>
                  <Input
                    id="seller-website"
                    type="url"
                    value={values.website}
                    onChange={(e) => updateField("website", e.target.value)}
                    placeholder="https://..."
                    aria-invalid={Boolean(errors.website) || undefined}
                    aria-describedby={errors.website ? "website-error" : undefined}
                    disabled={saving}
                  />
                  <FieldError id="website-error" message={errors.website} />
                </div>
              </div>
              {role === "seller" && user?.id ? (
                <Link
                  href={`/sellers/${user.id}`}
                  className="mt-5 inline-flex min-h-10 items-center gap-1 rounded-lg text-sm font-medium text-primary transition-colors hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  View public seller profile <ExternalLink className="size-4" />
                </Link>
              ) : null}
            </CardContent>
          </Card>

          <Card className="gap-0 rounded-2xl py-0">
            <CardHeader className="border-b border-border px-5 py-4 sm:px-6 sm:py-5">
              <CardTitle className="font-heading text-xl font-semibold">Public profile preview</CardTitle>
            </CardHeader>
            <CardContent className="p-5 sm:p-6">
              {sellerProducts.length === 0 ? (
                <p className="rounded-xl border border-dashed border-border bg-muted/20 px-4 py-8 text-center text-sm text-muted-foreground">
                  Your approved products will appear here.
                </p>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {sellerProducts.map((product, index) => {
                    const id = String(product.id ?? product._id ?? index);
                    const price = Number(product.discountPrice ?? product.price ?? 0);
                    return (
                      <Link
                        key={id}
                        href={`/products/${id}`}
                        className="min-w-0 overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden bg-muted">
                          <SafeImage
                            src={product.thumbnail}
                            alt={product.name ?? "Digital product"}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="p-4">
                          <p className="line-clamp-2 font-semibold text-foreground">{product.name ?? "Digital product"}</p>
                          <p className="mt-2 font-bold text-foreground">${price.toFixed(2)}</p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      ) : null}
    </form>
  );
}
