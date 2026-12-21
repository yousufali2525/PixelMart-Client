"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import {
  ExternalLink,
  Loader2,
  PackageOpen,
  Save,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { useAuthContext } from "@/components/providers/AuthProvider";
import { SellerPageHeader } from "@/components/seller/SellerPageHeader";
import { SellerStatusBadge } from "@/components/seller/SellerStatusBadge";
import {
  SellerEmptyState,
  SellerErrorState,
  SellerLoadingState,
} from "@/components/seller/SellerStates";
import { Avatar } from "@/components/shared/Avatar";
import { ImageUploadButton } from "@/components/shared/ImageUploadButton";
import { SafeImage } from "@/components/shared/SafeImage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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

type PublicSeller = {
  id?: string;
  name?: string;
  image?: string;
  bio?: string;
  storeName?: string;
  joinedAt?: string | null;
};

type PublicSellerStats = {
  productCount?: number;
  totalSales?: number;
  averageRating?: number;
};

type PublicProduct = {
  id?: string;
  name?: string;
  thumbnail?: string;
  categoryName?: string;
  price?: number;
  discountPrice?: number | null;
  rating?: number;
  totalSales?: number;
};

type PublicProfilePayload = {
  seller?: PublicSeller;
  stats?: PublicSellerStats;
  products?: PublicProduct[];
};

type ProfileValues = {
  name: string;
  email: string;
  phone: string;
  bio: string;
  image: string;
  storeName: string;
  contactEmail: string;
  website: string;
};

type ProfileField = keyof ProfileValues;

type ProfileErrors = Partial<
  Record<
    "name" | "phone" | "bio" | "image" | "storeName" | "contactEmail" | "website",
    string
  >
>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[\d\s()-]{6,20}$/;
const BIO_LIMIT = 300;

const CURRENCY = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const JOINED_FORMAT = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
});

const FIELD_IDS: Record<keyof ProfileErrors, string> = {
  name: "seller-profile-name",
  phone: "seller-profile-phone",
  bio: "seller-profile-bio",
  image: "seller-profile-image",
  storeName: "seller-profile-store-name",
  contactEmail: "seller-profile-contact-email",
  website: "seller-profile-website",
};

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function currency(value: unknown): string {
  const parsed = Number(value);
  return CURRENCY.format(Number.isFinite(parsed) ? parsed : 0);
}

function count(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatJoined(value?: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : JOINED_FORMAT.format(date);
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-sm font-medium text-destructive">
      {message}
    </p>
  );
}

export default function SellerProfileForm() {
  const { user, refetch } = useAuthContext();
  const userId = user?.id ?? "";

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [status, setStatus] = useState("active");
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [values, setValues] = useState<ProfileValues>({
    name: "",
    email: "",
    phone: "",
    bio: "",
    image: "",
    storeName: "",
    contactEmail: "",
    website: "",
  });
  const [savedValues, setSavedValues] = useState<ProfileValues>(values);

  const [publicProfile, setPublicProfile] = useState<PublicProfilePayload | null>(null);
  const [previewLoading, setPreviewLoading] = useState(true);
  const [previewError, setPreviewError] = useState("");

  const profileRequestRef = useRef(0);
  const previewRequestRef = useRef(0);
  const submitInFlightRef = useRef(false);

  const loadProfile = useCallback(async () => {
    const requestId = ++profileRequestRef.current;
    setLoading(true);
    setLoadError("");
    try {
      const response = await api.get<ApiResponse<ProfileData>>(endpoints.users.me);
      if (requestId !== profileRequestRef.current) return;
      const data = response.data ?? {};
      const nextValues: ProfileValues = {
        name: data.name ?? user?.name ?? "",
        email: data.email ?? user?.email ?? "",
        phone: data.phone ?? "",
        bio: data.bio ?? "",
        image: data.image ?? data.photo ?? user?.image ?? "",
        storeName: data.storeName ?? "",
        contactEmail: data.contactEmail ?? "",
        website: data.website ?? data.socialLink ?? "",
      };
      setValues(nextValues);
      setSavedValues(nextValues);
      setStatus(data.status ?? user?.status ?? "active");
      setErrors({});
      setFormError("");
    } catch (err) {
      if (requestId !== profileRequestRef.current) return;
      setLoadError(
        err instanceof Error ? err.message : "Unable to load your profile."
      );
    } finally {
      if (requestId === profileRequestRef.current) setLoading(false);
    }
  }, [user?.email, user?.image, user?.name, user?.status]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const loadPublicProfile = useCallback(async () => {
    if (!userId) {
      setPublicProfile(null);
      setPreviewLoading(false);
      return;
    }
    const requestId = ++previewRequestRef.current;
    setPreviewLoading(true);
    setPreviewError("");
    try {
      const response = await api.get<ApiResponse<PublicProfilePayload>>(
        endpoints.sellers.byId(userId)
      );
      if (requestId !== previewRequestRef.current) return;
      setPublicProfile(response.data ?? null);
    } catch (err) {
      if (requestId !== previewRequestRef.current) return;
      setPreviewError(
        err instanceof Error ? err.message : "Unable to load your public profile preview."
      );
    } finally {
      if (requestId === previewRequestRef.current) setPreviewLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void loadPublicProfile();
  }, [loadPublicProfile]);

  function updateField(field: ProfileField, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setFormError("");
    setErrors((prev) => {
      if (!prev[field as keyof ProfileErrors]) return prev;
      const next = { ...prev };
      delete next[field as keyof ProfileErrors];
      return next;
    });
  }

  function validate(): ProfileErrors {
    const next: ProfileErrors = {};
    const name = values.name.trim();
    const phone = values.phone.trim();
    const bio = values.bio.trim();
    const image = values.image.trim();
    const storeName = values.storeName.trim();
    const contactEmail = values.contactEmail.trim();
    const website = values.website.trim();

    if (!name) next.name = "Full name is required.";
    else if (name.length < 2) next.name = "Name must be at least 2 characters.";
    else if (name.length > 100) next.name = "Name must be at most 100 characters.";

    if (phone && !PHONE_PATTERN.test(phone)) {
      next.phone = "Enter a valid phone number (6 to 20 digits).";
    }

    if (bio.length > BIO_LIMIT) {
      next.bio = `Bio must be at most ${BIO_LIMIT} characters.`;
    }

    if (image && !isHttpsUrl(image)) {
      next.image = "Photo URL must be a valid link starting with https://.";
    }

    if (storeName && (storeName.length < 3 || storeName.length > 60)) {
      next.storeName = "Store name must be 3 to 60 characters.";
    }

    if (contactEmail && !EMAIL_PATTERN.test(contactEmail)) {
      next.contactEmail = "Enter a valid contact email.";
    }

    if (website && !isHttpsUrl(website)) {
      next.website = "Website or social link must start with https://.";
    }

    return next;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitInFlightRef.current || saving) return;

    const nextErrors = validate();
    setErrors(nextErrors);
    setFormError("");
    if (Object.keys(nextErrors).length > 0) {
      const firstKey = Object.keys(nextErrors)[0] as keyof ProfileErrors;
      const targetId = FIELD_IDS[firstKey];
      if (targetId) document.getElementById(targetId)?.focus();
      return;
    }

    submitInFlightRef.current = true;
    setSaving(true);

    const payload = {
      name: values.name.trim(),
      phone: values.phone.trim(),
      bio: values.bio.trim(),
      image: values.image.trim(),
      storeName: values.storeName.trim(),
      contactEmail: values.contactEmail.trim(),
      website: values.website.trim(),
    };

    try {
      const response = await api.patch<ApiResponse<ProfileData>>(
        endpoints.users.me,
        payload
      );
      const updated = response.data ?? {};
      const nextValues: ProfileValues = {
        ...values,
        ...payload,
        email: updated.email ?? values.email,
        image: updated.image ?? updated.photo ?? payload.image,
      };
      setValues(nextValues);
      setSavedValues(nextValues);
      setStatus(updated.status ?? status);
      await refetch();
      toast.success("Profile updated successfully");
      void loadPublicProfile();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to update your profile.";
      setFormError(message);
      toast.error(message);
    } finally {
      submitInFlightRef.current = false;
      setSaving(false);
    }
  }

  function cancelChanges() {
    if (saving) return;
    setValues(savedValues);
    setErrors({});
    setFormError("");
  }

  const initialPreviewLoading = previewLoading && !publicProfile;
  const previewSeller = publicProfile?.seller ?? {};
  const previewStats = publicProfile?.stats ?? {};
  const previewProducts = Array.isArray(publicProfile?.products)
    ? publicProfile.products
    : [];
  const displayStoreName =
    previewSeller.storeName?.trim() || values.storeName.trim() || "Your storefront";
  const displayName = previewSeller.name?.trim() || values.name.trim() || "Seller";
  const displayBio = previewSeller.bio?.trim() || values.bio.trim();
  const displayImage = previewSeller.image || values.image;
  const joinedLabel = formatJoined(previewSeller.joinedAt);
  const productCount = count(previewStats.productCount ?? previewProducts.length);
  const totalSales = count(previewStats.totalSales);
  const averageRating = count(previewStats.averageRating);
  const hasChanges = JSON.stringify(values) !== JSON.stringify(savedValues);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8">
      <SellerPageHeader
        title="My Profile"
        subtitle="Manage your account details and the public seller storefront buyers see."
        badge={<SellerStatusBadge status={status} label={`Account ${status}`} />}
        action={
          userId ? (
            <Button
              variant="outline"
              render={<Link href={`/sellers/${encodeURIComponent(userId)}`} />}
            >
              <ExternalLink className="size-4" aria-hidden="true" />
              View public profile
            </Button>
          ) : undefined
        }
      />

      {loading ? (
        <SellerLoadingState label="Loading your profile..." rows={5} />
      ) : loadError ? (
        <SellerErrorState
          title="Unable to load your profile"
          message={loadError}
          onRetry={() => void loadProfile()}
          retrying={loading}
        />
      ) : (
        <form onSubmit={submit} noValidate className="space-y-8">
          {formError ? (
            <div
              role="alert"
              className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm font-medium text-destructive"
            >
              {formError}
            </div>
          ) : null}

          <Card className="gap-0 rounded-2xl py-0">
            <CardHeader className="border-b border-border px-5 py-4 sm:px-6 sm:py-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <CardTitle className="font-heading text-xl font-semibold">Profile details</CardTitle>
                  <CardDescription>
                    Update your personal information and the details shown on your
                    seller storefront.
                  </CardDescription>
                </div>
                <Badge variant="secondary" className="capitalize">
                  Role: seller
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-7 p-5 sm:p-6">
              <div className="flex min-w-0 flex-wrap items-center gap-4 rounded-xl bg-muted/40 p-4">
                <Avatar
                  src={values.image}
                  name={values.storeName || values.name || values.email}
                  size="lg"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-foreground">
                    {values.name || "PixelMart seller"}
                  </p>
                  <p className="truncate text-sm text-muted-foreground">
                    {values.email}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="font-heading text-base font-semibold text-foreground">
                    Account details
                  </h3>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    Your name, contact number, photo, and bio.
                  </p>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="seller-profile-name">
                      Full name <span className="text-destructive" aria-hidden="true">*</span>
                    </Label>
                    <Input
                      id="seller-profile-name"
                      value={values.name}
                      onChange={(event) => updateField("name", event.target.value)}
                      maxLength={100}
                      disabled={saving}
                      required
                      aria-invalid={Boolean(errors.name) || undefined}
                      aria-describedby={errors.name ? "seller-profile-name-error" : undefined}
                    />
                    <FieldError
                      id="seller-profile-name-error"
                      message={errors.name}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="seller-profile-email">Email</Label>
                    <Input
                      id="seller-profile-email"
                      value={values.email}
                      readOnly
                      disabled
                    />
                    <p className="text-xs text-muted-foreground">
                      Email is managed by your account sign-in and cannot be changed here.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="seller-profile-phone">Phone</Label>
                    <Input
                      id="seller-profile-phone"
                      type="tel"
                      value={values.phone}
                      onChange={(event) => updateField("phone", event.target.value)}
                      placeholder="+1 555 123 4567"
                      disabled={saving}
                      aria-invalid={Boolean(errors.phone) || undefined}
                      aria-describedby={errors.phone ? "seller-profile-phone-error" : undefined}
                    />
                    <FieldError id="seller-profile-phone-error" message={errors.phone} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="seller-profile-image">Profile photo URL</Label>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <Input
                        id="seller-profile-image"
                        type="url"
                        value={values.image}
                        onChange={(event) => updateField("image", event.target.value)}
                        placeholder="https://example.com/photo.jpg"
                        disabled={saving}
                        aria-invalid={Boolean(errors.image) || undefined}
                        aria-describedby={errors.image ? "seller-profile-image-error" : undefined}
                      />
                      <ImageUploadButton
                        label="Upload photo"
                        onUploaded={(url) => updateField("image", url)}
                        disabled={saving}
                        className="w-full sm:w-auto border-transparent bg-primary text-primary-foreground shadow-sm enabled:hover:bg-[color-mix(in_oklch,var(--primary),black_10%)] enabled:hover:text-primary-foreground dark:border-transparent dark:bg-primary dark:enabled:hover:bg-[color-mix(in_oklch,var(--primary),black_10%)] dark:enabled:hover:text-primary-foreground"
                      />
                    </div>
                    <FieldError id="seller-profile-image-error" message={errors.image} />
                    <p className="text-xs text-muted-foreground">
                      JPG, PNG, or WEBP up to 2MB. Uploading replaces the photo URL above.
                    </p>
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="seller-profile-bio">Bio</Label>
                    <Textarea
                      id="seller-profile-bio"
                      value={values.bio}
                      onChange={(event) => updateField("bio", event.target.value)}
                      maxLength={BIO_LIMIT}
                      rows={4}
                      placeholder="Tell buyers about your work, experience, and what you sell."
                      disabled={saving}
                      aria-invalid={Boolean(errors.bio) || undefined}
                      aria-describedby={
                        errors.bio ? "seller-profile-bio-error" : "seller-profile-bio-counter"
                      }
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <FieldError id="seller-profile-bio-error" message={errors.bio} />
                      <p
                        id="seller-profile-bio-counter"
                        className="ml-auto text-xs text-muted-foreground"
                      >
                        {values.bio.length}/{BIO_LIMIT} characters
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4 border-t border-border pt-6">
                <div>
                  <h3 className="font-heading text-base font-semibold text-foreground">
                    Seller storefront details
                  </h3>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    Shown on your public seller profile to help buyers learn about your store.
                  </p>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="seller-profile-store-name">Store name</Label>
                    <Input
                      id="seller-profile-store-name"
                      value={values.storeName}
                      onChange={(event) => updateField("storeName", event.target.value)}
                      placeholder="e.g. PixelCraft Studio"
                      disabled={saving}
                      aria-invalid={Boolean(errors.storeName) || undefined}
                      aria-describedby={
                        errors.storeName
                          ? "seller-profile-store-name-error"
                          : "seller-profile-store-name-hint"
                      }
                    />
                    <FieldError
                      id="seller-profile-store-name-error"
                      message={errors.storeName}
                    />
                    {!errors.storeName ? (
                      <p
                        id="seller-profile-store-name-hint"
                        className="text-xs text-muted-foreground"
                      >
                        3 to 60 characters.
                      </p>
                    ) : null}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="seller-profile-contact-email">Contact email</Label>
                    <Input
                      id="seller-profile-contact-email"
                      type="email"
                      value={values.contactEmail}
                      onChange={(event) =>
                        updateField("contactEmail", event.target.value)
                      }
                      placeholder="hello@example.com"
                      disabled={saving}
                      aria-invalid={Boolean(errors.contactEmail) || undefined}
                      aria-describedby={
                        errors.contactEmail
                          ? "seller-profile-contact-email-error"
                          : "seller-profile-contact-email-hint"
                      }
                    />
                    <FieldError
                      id="seller-profile-contact-email-error"
                      message={errors.contactEmail}
                    />
                    {!errors.contactEmail ? (
                      <p
                        id="seller-profile-contact-email-hint"
                        className="text-xs text-muted-foreground"
                      >
                        Public email buyers can use to reach you.
                      </p>
                    ) : null}
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="seller-profile-website">Website or social link</Label>
                    <Input
                      id="seller-profile-website"
                      type="url"
                      value={values.website}
                      onChange={(event) => updateField("website", event.target.value)}
                      placeholder="https://your-portfolio.com"
                      disabled={saving}
                      aria-invalid={Boolean(errors.website) || undefined}
                      aria-describedby={
                        errors.website
                          ? "seller-profile-website-error"
                          : "seller-profile-website-hint"
                      }
                    />
                    <FieldError id="seller-profile-website-error" message={errors.website} />
                    {!errors.website ? (
                      <p
                        id="seller-profile-website-hint"
                        className="text-xs text-muted-foreground"
                      >
                        Must start with https://.
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-4 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted-foreground">
                  {hasChanges
                    ? "You have unsaved changes."
                    : "Your profile is up to date."}
                </p>
                <div className="flex flex-col-reverse gap-2 sm:flex-row">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={cancelChanges}
                    disabled={saving || !hasChanges}
                    className="w-full sm:w-auto"
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={saving || !hasChanges} className="w-full sm:w-auto">
                    {saving ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Save className="size-4" aria-hidden="true" />
                    )}
                    {saving ? "Saving..." : "Save changes"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </form>
      )}

      <Card className="gap-0 rounded-2xl py-0">
        <CardHeader className="border-b border-border px-5 py-4 sm:px-6 sm:py-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <CardTitle className="font-heading text-xl font-semibold">Public storefront preview</CardTitle>
              <p className="text-sm leading-6 text-muted-foreground">
                This is how buyers see your seller profile and approved listings.
              </p>
            </div>
            {previewLoading && publicProfile ? (
              <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                Updating preview...
              </span>
            ) : null}
          </div>
        </CardHeader>
        <CardContent className="space-y-6 p-5 sm:p-6">
          {previewError && publicProfile ? (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
            >
              <span>{previewError}</span>
              <Button
                variant="outline"
                size="sm"
                className="h-10"
                onClick={() => void loadPublicProfile()}
                disabled={previewLoading}
              >
                {previewLoading ? (
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                ) : null}
                {previewLoading ? "Retrying..." : "Retry"}
              </Button>
            </div>
          ) : null}

          {initialPreviewLoading ? (
            <SellerLoadingState label="Loading public profile preview..." rows={3} />
          ) : previewError && !publicProfile ? (
            <SellerErrorState
              title="Unable to load public profile preview"
              message={previewError}
              onRetry={() => void loadPublicProfile()}
              retrying={previewLoading}
            />
          ) : (
            <>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <Avatar
                  src={displayImage}
                  name={displayStoreName || displayName}
                  size="xl"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <h3 className="font-heading text-xl font-bold tracking-tight text-foreground">
                    {displayStoreName}
                  </h3>
                  <p className="text-sm text-muted-foreground">{displayName}</p>
                  <p className="max-w-2xl text-sm text-muted-foreground">
                    {displayBio || "No bio added yet."}
                  </p>
                  {joinedLabel ? (
                    <p className="text-xs text-muted-foreground">
                      Joined {joinedLabel}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-border bg-muted/20 p-4">
                  <p className="text-xs text-muted-foreground">Approved products</p>
                  <p className="mt-1 font-heading text-lg font-bold text-foreground">
                    {productCount}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-muted/20 p-4">
                  <p className="text-xs text-muted-foreground">Total sales</p>
                  <p className="mt-1 font-heading text-lg font-bold text-foreground">
                    {totalSales}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-muted/20 p-4">
                  <p className="text-xs text-muted-foreground">Average rating</p>
                  <p className="mt-1 font-heading text-lg font-bold text-foreground">
                    {averageRating > 0 ? `${averageRating.toFixed(1)} / 5` : "—"}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-heading text-base font-semibold text-foreground">
                    Approved products ({previewProducts.length})
                  </h4>
                  <Link
                    href="/dashboard/seller/products"
                    className="inline-flex min-h-10 items-center rounded-lg text-sm font-medium text-primary transition-colors hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    Manage products
                  </Link>
                </div>

                {previewProducts.length === 0 ? (
                  <SellerEmptyState
                    icon={<PackageOpen className="size-6" aria-hidden="true" />}
                    title="No approved products yet"
                    description="Once an admin approves your listings, they will appear on your public profile here."
                    action={
                      <Button
                        variant="outline"
                        render={<Link href="/dashboard/seller/products/add" />}
                      >
                        Add Product
                      </Button>
                    }
                    className="py-8"
                  />
                ) : (
                  <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {previewProducts.map((product, index) => {
                      const id = String(product.id ?? "");
                      const name = product.name?.trim() || "Digital product";
                      const price = count(product.price);
                      const discount =
                        product.discountPrice !== null &&
                        product.discountPrice !== undefined &&
                        count(product.discountPrice) > 0
                          ? count(product.discountPrice)
                          : null;
                      const hasDiscount = discount !== null && discount < price;
                      const rating = count(product.rating);
                      const sales = count(product.totalSales);
                      const card = (
                        <>
                          <div className="aspect-[4/3] w-full overflow-hidden bg-muted">
                            <SafeImage
                              src={product.thumbnail}
                              alt={`${name} thumbnail`}
                              className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                            />
                          </div>
                          <div className="space-y-1.5 p-4">
                            {product.categoryName ? (
                              <p className="text-xs text-muted-foreground">
                                {product.categoryName}
                              </p>
                            ) : null}
                            <p className="line-clamp-2 font-medium text-foreground">
                              {name}
                            </p>
                            <div className="flex flex-wrap items-baseline gap-2">
                              <span className="font-semibold text-foreground">
                                {currency(hasDiscount ? discount : price)}
                              </span>
                              {hasDiscount ? (
                                <span className="text-xs text-muted-foreground line-through">
                                  {currency(price)}
                                </span>
                              ) : null}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {sales} {sales === 1 ? "sale" : "sales"}
                              {rating > 0 ? (
                                <>
                                  {" · "}
                                  <Star
                                    className="inline size-3 fill-amber-400 text-amber-400"
                                    aria-hidden="true"
                                  />
                                  {` ${rating.toFixed(1)}`}
                                </>
                              ) : null}
                            </p>
                          </div>
                        </>
                      );

                      return id ? (
                        <Link
                          key={id}
                          href={`/products/${encodeURIComponent(id)}`}
                          className="group min-w-0 overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                        >
                          {card}
                        </Link>
                      ) : (
                        <div
                          key={`preview-${index}`}
                          className="min-w-0 overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
                        >
                          {card}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
