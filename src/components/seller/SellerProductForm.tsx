"use client";

import Link from "next/link";
import {
  ChangeEvent,
  FormEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Loader2, Save, X } from "lucide-react";
import { toast } from "sonner";
import { ImageUploadButton } from "@/components/shared/ImageUploadButton";
import { SafeImage } from "@/components/shared/SafeImage";
import { SellerPageHeader } from "@/components/seller/SellerPageHeader";
import { SellerStatusBadge } from "@/components/seller/SellerStatusBadge";
import { SellerErrorState, SellerLoadingState } from "@/components/seller/SellerStates";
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
import { cn } from "@/lib/utils";
import type { Category } from "@/types";

type SellerCategory = Category & {
  active?: boolean;
  isActive?: boolean;
  status?: string;
};

type SellerProduct = {
  id?: string;
  name?: string;
  categoryId?: string;
  shortDescription?: string;
  description?: string;
  thumbnail?: string;
  previewImages?: string[];
  price?: number;
  discountPrice?: number | null;
  fileType?: string;
  fileSize?: number;
  tags?: string[];
  status?: string;
};

type UploadLimits = {
  allowedExtensions: string[];
  maxFileSize: number;
};

type FormErrors = Partial<
  Record<
    | "name"
    | "categoryId"
    | "shortDescription"
    | "description"
    | "thumbnail"
    | "previewImages"
    | "price"
    | "discountPrice"
    | "tags"
    | "fileType"
    | "file",
    string
  >
>;

const MAX_PREVIEWS = 5;
const CURRENCY = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024))
  );
  const value = bytes / 1024 ** index;
  return `${index === 0 ? value : value.toFixed(2)} ${units[index]}`;
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function isActiveCategory(category: SellerCategory): boolean {
  return (
    category.active !== false &&
    category.isActive !== false &&
    category.status !== "inactive"
  );
}

function fileExtension(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  return dot >= 0 ? fileName.slice(dot).toLowerCase() : "";
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-sm font-medium text-destructive">
      {message}
    </p>
  );
}

const selectClassName =
  "h-10 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20";

export default function SellerProductForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit")?.trim() ?? "";
  const isEdit = Boolean(editId);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [saved, setSaved] = useState(false);
  const [categories, setCategories] = useState<SellerCategory[]>([]);
  const [uploadLimits, setUploadLimits] = useState<UploadLimits | null>(null);
  const [productStatus, setProductStatus] = useState("");
  const [inactivePreviousCategory, setInactivePreviousCategory] = useState(false);
  const [existingFile, setExistingFile] = useState<{
    fileType: string;
    fileSize: number;
  } | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewImages, setPreviewImages] = useState<string[]>([]);
  const [previewInput, setPreviewInput] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [values, setValues] = useState({
    name: "",
    categoryId: "",
    shortDescription: "",
    description: "",
    thumbnail: "",
    price: "",
    discountPrice: "",
    tags: "",
    fileType: "",
  });

  const loadInFlightRef = useRef(false);
  const submitInFlightRef = useRef(false);

  const load = useCallback(async () => {
    if (loadInFlightRef.current) return;
    loadInFlightRef.current = true;
    setLoading(true);
    setLoadError("");

    try {
      const [categoriesResponse, limitsResponse, productResponse] = await Promise.all([
        api.get<{ data?: SellerCategory[] }>(endpoints.categories.list),
        api.get<{ data?: UploadLimits }>(endpoints.products.uploadLimits),
        editId
          ? api.get<{ data?: SellerProduct }>(endpoints.products.detailForSeller(editId))
          : Promise.resolve(null),
      ]);

      const activeCategories = (categoriesResponse.data ?? []).filter(isActiveCategory);
      const limits = limitsResponse.data;
      if (
        !limits ||
        !Array.isArray(limits.allowedExtensions) ||
        !Number.isFinite(Number(limits.maxFileSize)) ||
        Number(limits.maxFileSize) <= 0
      ) {
        throw new Error("Upload limits are unavailable. Please try again.");
      }

      setCategories(activeCategories);
      setUploadLimits({
        allowedExtensions: limits.allowedExtensions.map((item) => String(item).toLowerCase()),
        maxFileSize: Number(limits.maxFileSize),
      });

      const product = productResponse?.data;
      if (editId) {
        if (!product || !product.id) {
          throw new Error("Product not found.");
        }
        const currentCategoryActive =
          Boolean(product.categoryId) &&
          activeCategories.some((category) => category.id === product.categoryId);
        setInactivePreviousCategory(
          Boolean(product.categoryId) && !currentCategoryActive
        );
        setValues({
          name: product.name ?? "",
          categoryId: currentCategoryActive ? String(product.categoryId) : "",
          shortDescription: product.shortDescription ?? "",
          description: product.description ?? "",
          thumbnail: product.thumbnail ?? "",
          price:
            product.price === undefined || product.price === null
              ? ""
              : String(product.price),
          discountPrice:
            product.discountPrice === undefined || product.discountPrice === null
              ? ""
              : String(product.discountPrice),
          tags: Array.isArray(product.tags) ? product.tags.join(", ") : "",
          fileType: product.fileType ?? "",
        });
        setPreviewImages(
          Array.isArray(product.previewImages)
            ? product.previewImages
                .filter((item): item is string => typeof item === "string")
                .slice(0, MAX_PREVIEWS)
            : []
        );
        setExistingFile({
          fileType: product.fileType ?? "",
          fileSize: Number(product.fileSize ?? 0),
        });
        setProductStatus(product.status ?? "");
      } else {
        setInactivePreviousCategory(false);
        setExistingFile(null);
        setProductStatus("");
      }

      setFile(null);
      setPreviewInput("");
      setErrors({});
      setFormError("");
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Unable to load the product form."
      );
    } finally {
      loadInFlightRef.current = false;
      setLoading(false);
    }
  }, [editId]);

  useEffect(() => {
    void load();
  }, [load]);

  function updateField(field: keyof typeof values, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setFormError("");
    setErrors((prev) => {
      if (!prev[field as keyof FormErrors]) return prev;
      const next = { ...prev };
      delete next[field as keyof FormErrors];
      return next;
    });
  }

  function clearError(key: keyof FormErrors) {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function addPreview(raw: string) {
    const url = raw.trim();
    if (!url) return;
    if (!isHttpUrl(url)) {
      setErrors((prev) => ({
        ...prev,
        previewImages: "Preview image must be a valid http:// or https:// URL.",
      }));
      return;
    }
    if (previewImages.length >= MAX_PREVIEWS) {
      setErrors((prev) => ({
        ...prev,
        previewImages: `You can add up to ${MAX_PREVIEWS} preview images.`,
      }));
      return;
    }
    if (previewImages.includes(url)) {
      setPreviewInput("");
      clearError("previewImages");
      return;
    }
    setPreviewImages((prev) => [...prev, url].slice(0, MAX_PREVIEWS));
    setPreviewInput("");
    clearError("previewImages");
  }

  function removePreview(index: number) {
    setPreviewImages((prev) => prev.filter((_, itemIndex) => itemIndex !== index));
    clearError("previewImages");
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const nextFile = event.target.files?.[0] ?? null;
    setFile(nextFile);
    setFormError("");
    clearError("file");

    if (!nextFile || !uploadLimits) return;
    const extension = fileExtension(nextFile.name);
    if (!uploadLimits.allowedExtensions.includes(extension)) {
      setErrors((prev) => ({
        ...prev,
        file: `File type ${extension || "unknown"} is not allowed. Allowed types: ${uploadLimits.allowedExtensions.join(", ")}.`,
      }));
      return;
    }
    if (nextFile.size <= 0) {
      setErrors((prev) => ({ ...prev, file: "The selected file is empty." }));
      return;
    }
    if (nextFile.size > uploadLimits.maxFileSize) {
      setErrors((prev) => ({
        ...prev,
        file: `File is too large. Maximum size is ${formatBytes(uploadLimits.maxFileSize)}.`,
      }));
      return;
    }
    updateField("fileType", extension.slice(1));
  }

  function validate(): FormErrors {
    const next: FormErrors = {};
    const name = values.name.trim();
    if (!name) next.name = "Product name is required.";
    else if (name.length < 3 || name.length > 120) {
      next.name = "Product name must be 3 to 120 characters.";
    }

    if (!values.categoryId) {
      next.categoryId = "Select an active category.";
    } else if (!categories.some((category) => category.id === values.categoryId)) {
      next.categoryId = "Select an active category.";
    }

    const shortDescription = values.shortDescription.trim();
    if (!shortDescription) {
      next.shortDescription = "Short description is required.";
    } else if (shortDescription.length < 10 || shortDescription.length > 300) {
      next.shortDescription = "Short description must be 10 to 300 characters.";
    }

    const description = values.description.trim();
    if (!description) next.description = "Full description is required.";
    else if (description.length < 20) {
      next.description = "Full description must be at least 20 characters.";
    }

    const thumbnail = values.thumbnail.trim();
    if (!thumbnail) next.thumbnail = "Thumbnail image is required.";
    else if (!isHttpUrl(thumbnail)) {
      next.thumbnail = "Thumbnail must be a valid http:// or https:// image URL.";
    }

    if (previewImages.length === 0) {
      next.previewImages = "Add at least one preview image.";
    } else if (previewImages.length > MAX_PREVIEWS) {
      next.previewImages = `You can add up to ${MAX_PREVIEWS} preview images.`;
    } else if (!previewImages.every(isHttpUrl)) {
      next.previewImages = "All preview images must be valid URLs.";
    }

    const price = Number(values.price);
    if (!values.price.trim() || !Number.isFinite(price) || price <= 0) {
      next.price = "Enter a price greater than 0.";
    }

    const discountRaw = values.discountPrice.trim();
    if (discountRaw) {
      const discount = Number(discountRaw);
      if (!Number.isFinite(discount) || discount <= 0) {
        next.discountPrice = "Discount price must be greater than 0.";
      } else if (Number.isFinite(price) && discount >= price) {
        next.discountPrice = "Discount price must be lower than the regular price.";
      }
    }

    const tagList = Array.from(
      new Set(
        values.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean)
      )
    );
    if (tagList.length === 0) next.tags = "Add at least one tag.";
    else if (tagList.length > 10) next.tags = "Use at most 10 tags.";

    const fileType = values.fileType.trim().toLowerCase();
    if (!fileType) next.fileType = "File type is required.";
    else if (fileType.length > 20) next.fileType = "File type must be 20 characters or fewer.";

    if (!isEdit && !file) {
      next.file = "Upload the digital product file.";
    } else if (file) {
      if (!uploadLimits) {
        next.file = "Upload limits are unavailable. Please refresh the page.";
      } else {
        const extension = fileExtension(file.name);
        if (!uploadLimits.allowedExtensions.includes(extension)) {
          next.file = `File type ${extension || "unknown"} is not allowed. Allowed types: ${uploadLimits.allowedExtensions.join(", ")}.`;
        } else if (file.size <= 0) {
          next.file = "The selected file is empty.";
        } else if (file.size > uploadLimits.maxFileSize) {
          next.file = `File is too large. Maximum size is ${formatBytes(uploadLimits.maxFileSize)}.`;
        }
      }
    }

    return next;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitInFlightRef.current) return;

    const validationErrors = validate();
    setErrors(validationErrors);
    setFormError("");
    if (Object.keys(validationErrors).length > 0) {
      const firstField: Record<string, string> = {
        name: "product-name",
        categoryId: "product-category",
        shortDescription: "product-short-description",
        description: "product-description",
        price: "product-price",
        discountPrice: "product-discount-price",
        tags: "product-tags",
        thumbnail: "product-thumbnail",
        previewImages: "product-preview-url",
        fileType: "product-file-type",
        file: "product-file",
      };
      const firstKey = Object.keys(validationErrors)[0];
      const targetId = firstKey ? firstField[firstKey] : undefined;
      if (targetId) document.getElementById(targetId)?.focus();
      return;
    }

    submitInFlightRef.current = true;
    setSubmitting(true);

    const formData = new FormData();
    formData.append("name", values.name.trim());
    formData.append("categoryId", values.categoryId);
    formData.append("shortDescription", values.shortDescription.trim());
    formData.append("description", values.description.trim());
    formData.append("thumbnail", values.thumbnail.trim());
    formData.append("previewImages", previewImages.join(", "));
    formData.append("price", values.price.trim());
    formData.append("discountPrice", values.discountPrice.trim());
    formData.append("tags", values.tags);
    formData.append("fileType", values.fileType.trim().toLowerCase());
    if (file) formData.append("file", file);

    try {
      if (isEdit) {
        await api.patch(endpoints.products.update(editId), formData);
        toast.success("Product updated and sent for review");
      } else {
        await api.post(endpoints.products.create, formData);
        toast.success("Product submitted for admin approval");
      }
      setSaved(true);
      router.push("/dashboard/seller/products");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to save the product.";
      setFormError(message);
      toast.error(message);
    } finally {
      submitInFlightRef.current = false;
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <SellerLoadingState
        label={isEdit ? "Loading product details..." : "Preparing product form..."}
        rows={6}
      />
    );
  }

  if (loadError) {
    return (
      <SellerErrorState
        title="Unable to load the product form"
        message={loadError}
        onRetry={() => void load()}
        retrying={loading}
      />
    );
  }

  const fileSizeLabel = file
    ? formatBytes(file.size)
    : existingFile
      ? formatBytes(existingFile.fileSize)
      : "No file selected";

  return (
    <div className="space-y-6">
      <SellerPageHeader
        title={isEdit ? "Edit Product" : "Add Product"}
        subtitle={
          isEdit
            ? "Update your listing. Changing an important field or the product file sends it back to pending for admin review."
            : "Create a new digital product listing. New products are saved as pending and reviewed by an admin before going live."
        }
        badge={isEdit && productStatus ? <SellerStatusBadge status={productStatus} /> : undefined}
        action={
          <Button
            variant="outline"
            onClick={() => router.push("/dashboard/seller/products")}
            disabled={submitting || saved}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to products
          </Button>
        }
      />

      <Card className="gap-0 rounded-2xl py-0">
        <CardHeader className="border-b border-border px-5 py-4 sm:px-6 sm:py-5">
          <CardTitle className="font-heading text-xl font-semibold">{isEdit ? "Product details" : "New product details"}</CardTitle>
          <CardDescription>
            All fields marked with <span className="font-medium text-destructive">*</span> are required.
            The product file is stored privately and is never publicly linked.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-5 sm:p-6">
          <form onSubmit={submit} noValidate className="space-y-6">
            {formError ? (
              <div
                role="alert"
                className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm font-medium text-destructive"
              >
                {formError}
              </div>
            ) : null}

            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="product-name">
                  Product Name <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <Input
                  id="product-name"
                  value={values.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  placeholder="e.g. Marketing Dashboard UI Kit"
                  maxLength={120}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.name) || undefined}
                  aria-describedby={errors.name ? "product-name-error" : undefined}
                />
                <FieldError id="product-name-error" message={errors.name} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="product-category">
                  Category <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <select
                  id="product-category"
                  value={values.categoryId}
                  onChange={(event) => updateField("categoryId", event.target.value)}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.categoryId) || undefined}
                  aria-describedby={
                    errors.categoryId
                      ? "product-category-error"
                      : inactivePreviousCategory
                        ? "product-category-hint"
                        : undefined
                  }
                  className={selectClassName}
                >
                  <option value="">Select an active category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                {inactivePreviousCategory && !errors.categoryId ? (
                  <p id="product-category-hint" className="text-xs text-muted-foreground">
                    Your previous category is no longer active. Please choose an active category.
                  </p>
                ) : null}
                <FieldError id="product-category-error" message={errors.categoryId} />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="product-short-description">
                  Short Description <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <Textarea
                  id="product-short-description"
                  value={values.shortDescription}
                  onChange={(event) =>
                    updateField("shortDescription", event.target.value)
                  }
                  placeholder="A concise summary shown on product cards (10 to 300 characters)."
                  maxLength={300}
                  rows={2}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.shortDescription) || undefined}
                  aria-describedby={
                    errors.shortDescription
                      ? "product-short-description-error"
                      : "product-short-description-counter"
                  }
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <FieldError
                    id="product-short-description-error"
                    message={errors.shortDescription}
                  />
                  <p
                    id="product-short-description-counter"
                    className="ml-auto text-xs text-muted-foreground"
                  >
                    {values.shortDescription.length}/300
                  </p>
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="product-description">
                  Full Description <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <Textarea
                  id="product-description"
                  value={values.description}
                  onChange={(event) => updateField("description", event.target.value)}
                  placeholder="Describe what is included, who it is for, and how buyers can use it."
                  rows={5}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.description) || undefined}
                  aria-describedby={errors.description ? "product-description-error" : undefined}
                  className="min-h-32"
                />
                <FieldError id="product-description-error" message={errors.description} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="product-price">
                  Regular Price (USD) <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <Input
                  id="product-price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  inputMode="decimal"
                  value={values.price}
                  onChange={(event) => updateField("price", event.target.value)}
                  placeholder="29.99"
                  disabled={submitting}
                  aria-invalid={Boolean(errors.price) || undefined}
                  aria-describedby={errors.price ? "product-price-error" : undefined}
                />
                <FieldError id="product-price-error" message={errors.price} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="product-discount-price">
                  Discount Price (USD){" "}
                  <span className="text-xs font-normal text-muted-foreground">(optional)</span>
                </Label>
                <Input
                  id="product-discount-price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  inputMode="decimal"
                  value={values.discountPrice}
                  onChange={(event) =>
                    updateField("discountPrice", event.target.value)
                  }
                  placeholder="Optional sale price"
                  disabled={submitting}
                  aria-invalid={Boolean(errors.discountPrice) || undefined}
                  aria-describedby={
                    errors.discountPrice
                      ? "product-discount-price-error"
                      : "product-discount-price-hint"
                  }
                />
                <FieldError
                  id="product-discount-price-error"
                  message={errors.discountPrice}
                />
                {!errors.discountPrice ? (
                  <p id="product-discount-price-hint" className="text-xs text-muted-foreground">
                    Must be lower than the regular price.
                  </p>
                ) : null}
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="product-tags">
                  Tags <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <Input
                  id="product-tags"
                  value={values.tags}
                  onChange={(event) => updateField("tags", event.target.value)}
                  placeholder="dashboard, ui kit, templates"
                  disabled={submitting}
                  aria-invalid={Boolean(errors.tags) || undefined}
                  aria-describedby={
                    errors.tags ? "product-tags-error" : "product-tags-hint"
                  }
                />
                <FieldError id="product-tags-error" message={errors.tags} />
                {!errors.tags ? (
                  <p id="product-tags-hint" className="text-xs text-muted-foreground">
                    Separate tags with commas (up to 10 tags).
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="product-file-type">File Type</Label>
                <Input
                  id="product-file-type"
                  value={values.fileType}
                  onChange={(event) => updateField("fileType", event.target.value)}
                  placeholder="zip"
                  maxLength={20}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.fileType) || undefined}
                  aria-describedby={
                    errors.fileType ? "product-file-type-error" : "product-file-type-hint"
                  }
                />
                <FieldError id="product-file-type-error" message={errors.fileType} />
                {!errors.fileType ? (
                  <p id="product-file-type-hint" className="text-xs text-muted-foreground">
                    Detected automatically from the product file.
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="product-file-size">File Size</Label>
                <Input
                  id="product-file-size"
                  value={fileSizeLabel}
                  readOnly
                  disabled
                  aria-describedby="product-file-size-hint"
                />
                <p id="product-file-size-hint" className="text-xs text-muted-foreground">
                  Calculated from the selected product file.
                </p>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="product-thumbnail">
                  Thumbnail Image <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <div className="aspect-[4/3] w-full max-w-52 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                    <SafeImage
                      src={values.thumbnail}
                      alt={
                        values.name.trim()
                          ? `Thumbnail preview for ${values.name.trim()}`
                          : "Product thumbnail preview"
                      }
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <Input
                      id="product-thumbnail"
                      type="url"
                      value={values.thumbnail}
                      onChange={(event) =>
                        updateField("thumbnail", event.target.value)
                      }
                      placeholder="https://example.com/thumbnail.jpg"
                      disabled={submitting}
                      aria-invalid={Boolean(errors.thumbnail) || undefined}
                      aria-describedby={
                        errors.thumbnail
                          ? "product-thumbnail-error"
                          : "product-thumbnail-hint"
                      }
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <ImageUploadButton
                        label="Upload thumbnail"
                        onUploaded={(url) => updateField("thumbnail", url)}
                        disabled={submitting}
                        className="h-10 border-transparent bg-primary text-primary-foreground shadow-sm enabled:hover:bg-[color-mix(in_oklch,var(--primary),black_10%)] enabled:hover:text-primary-foreground dark:border-transparent dark:bg-primary dark:enabled:hover:bg-[color-mix(in_oklch,var(--primary),black_10%)] dark:enabled:hover:text-primary-foreground"
                      />
                      {values.thumbnail ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-10"
                          onClick={() => updateField("thumbnail", "")}
                          disabled={submitting}
                        >
                          Remove
                        </Button>
                      ) : null}
                    </div>
                    <p id="product-thumbnail-hint" className="text-xs text-muted-foreground">
                      JPG, PNG or WEBP. Uploading replaces the preview URL above.
                    </p>
                  </div>
                </div>
                <FieldError id="product-thumbnail-error" message={errors.thumbnail} />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="product-preview-url">
                  Preview Images <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Input
                    id="product-preview-url"
                    type="url"
                    value={previewInput}
                    onChange={(event) => {
                      setPreviewInput(event.target.value);
                      clearError("previewImages");
                    }}
                    placeholder="https://example.com/preview-1.jpg"
                    disabled={submitting || previewImages.length >= MAX_PREVIEWS}
                    aria-invalid={Boolean(errors.previewImages) || undefined}
                    aria-describedby={
                      errors.previewImages
                        ? "product-preview-error"
                        : "product-preview-hint"
                    }
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => addPreview(previewInput)}
                    disabled={
                      submitting ||
                      !previewInput.trim() ||
                      previewImages.length >= MAX_PREVIEWS
                    }
                  >
                    Add
                  </Button>
                  <ImageUploadButton
                    label="Upload preview"
                    onUploaded={addPreview}
                    disabled={submitting || previewImages.length >= MAX_PREVIEWS}
                    className="h-10 border-transparent bg-primary text-primary-foreground shadow-sm enabled:hover:bg-[color-mix(in_oklch,var(--primary),black_10%)] enabled:hover:text-primary-foreground dark:border-transparent dark:bg-primary dark:enabled:hover:bg-[color-mix(in_oklch,var(--primary),black_10%)] dark:enabled:hover:text-primary-foreground"
                  />
                </div>
                {previewImages.length > 0 ? (
                  <div className="flex flex-wrap gap-3">
                    {previewImages.map((src, index) => (
                      <div
                        key={`${src}-${index}`}
                        className="relative size-24 overflow-hidden rounded-lg border border-border bg-muted"
                      >
                        <SafeImage
                          src={src}
                          alt={`Product preview image ${index + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removePreview(index)}
                          aria-label={`Remove preview image ${index + 1}`}
                          disabled={submitting}
                          className="absolute right-1 top-1 size-9 rounded-full bg-background/90 shadow-sm ring-1 ring-border"
                        >
                          <X className="size-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : null}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <FieldError id="product-preview-error" message={errors.previewImages} />
                  <p id="product-preview-hint" className="ml-auto text-xs text-muted-foreground">
                    {previewImages.length}/{MAX_PREVIEWS} preview images added
                  </p>
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="product-file">
                  Digital Product File{" "}
                  {isEdit ? (
                    <span className="text-xs font-normal text-muted-foreground">
                      (optional when editing)
                    </span>
                  ) : (
                    <span className="text-destructive" aria-hidden="true">*</span>
                  )}
                </Label>
                <Input
                  id="product-file"
                  type="file"
                  accept={uploadLimits?.allowedExtensions.join(",")}
                  onChange={handleFileChange}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.file) || undefined}
                  aria-describedby={
                    errors.file ? "product-file-error" : "product-file-hint"
                  }
                  className="h-10 cursor-pointer py-1.5 file:mr-3 file:h-7 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-primary-foreground hover:file:bg-[color-mix(in_oklch,var(--primary),black_10%)] file:cursor-pointer"
                />
                <div className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-3 text-sm">
                  {file ? (
                    <>
                      <p className="break-all font-medium text-foreground">
                        {file.name}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatBytes(file.size)}
                        {values.fileType ? ` · .${values.fileType}` : ""}
                      </p>
                    </>
                  ) : existingFile && isEdit ? (
                    <>
                      <p className="font-medium text-foreground">Current product file</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {existingFile.fileType
                          ? existingFile.fileType.toUpperCase()
                          : "FILE"}{" "}
                        · {formatBytes(existingFile.fileSize)}
                      </p>
                    </>
                  ) : (
                    <p className="text-muted-foreground">No file selected yet.</p>
                  )}
                </div>
                <FieldError id="product-file-error" message={errors.file} />
                {uploadLimits ? (
                  <p id="product-file-hint" className="text-xs text-muted-foreground">
                    Allowed types: {uploadLimits.allowedExtensions.join(", ")}. Maximum size:{" "}
                    {formatBytes(uploadLimits.maxFileSize)}. Replacing the file sends the product
                    back to pending.
                  </p>
                ) : null}
              </div>
            </div>

            {isEdit ? (
              <p className="rounded-xl bg-muted/50 px-4 py-3 text-sm leading-6 text-muted-foreground">
                Important fields are name, category, description, price, images and the product
                file. Changing any of them returns this listing to pending for admin approval.
              </p>
            ) : null}

            <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/dashboard/seller/products")}
                disabled={submitting || saved}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitting || saved}
                className="w-full sm:w-auto"
              >
                {submitting ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="size-4" aria-hidden="true" />
                )}
                {submitting
                  ? "Saving..."
                  : isEdit
                    ? "Update Product"
                    : "Submit Product"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
