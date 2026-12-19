"use client";

import { useCallback, useEffect, useRef, useState, FormEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";
import { api, endpoints } from "@/lib/api";
import { pageRange, readPagination, type PaginationMeta } from "@/lib/pagination";
import { ImageUploadButton } from "@/components/shared/ImageUploadButton";
import { Pagination } from "@/components/shared/Pagination";
import { SafeImage } from "@/components/shared/SafeImage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import type { Category } from "@/types";

type Product = {
  id: string;
  _id?: string;
  name: string;
  categoryId: string;
  shortDescription: string;
  description: string;
  thumbnail: string;
  previewImages: string[];
  price: number;
  discountPrice?: number | null;
  fileType: string;
  tags: string[];
  status: string;
  rejectionReason?: string;
};

const fallbackMeta: PaginationMeta = {
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 1,
};

function payloadData(value: unknown): unknown {
  if (!value || typeof value !== "object") return value;
  const record = value as Record<string, unknown>;
  return record.data !== undefined ? record.data : value;
}

export default function SellerProductManager() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const query = params.toString();
  const [items, setItems] = useState<Product[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(fallbackMeta);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [editingBusyIds, setEditingBusyIds] = useState<string[]>([]);
  const [archivingIds, setArchivingIds] = useState<string[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [thumbnail, setThumbnail] = useState("");
  const [previewImages, setPreviewImages] = useState<string[]>([]);
  const [previewInput, setPreviewInput] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  const get = (key: string) => params.get(key) ?? "";

  const load = useCallback(async () => {
    setLoading(true);

    try {
      const response = await api.get<unknown>(
        `${endpoints.products.mine}${query ? `?${query}` : ""}`
      );
      const payload = payloadData(response);
      const data = payload;
      const products = Array.isArray(data)
        ? (data as Product[])
        : data && typeof data === "object"
          ? ((data as { items?: Product[]; products?: Product[] }).items ??
            (data as { products?: Product[] }).products ??
            [])
          : [];

      setItems(products);
      setMeta(readPagination(payload));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to load products");
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    void load();
    api
      .get<{ data?: Category[] }>(endpoints.categories.list)
      .then((response) => setCategories(Array.isArray(response.data) ? response.data : []))
      .catch(() => setCategories([]));
  }, [load]);

  function navigate(next: URLSearchParams) {
    const page = Number(next.get("page"));
    if (!Number.isFinite(page) || page <= 1) next.delete("page");
    const search = next.toString();
    router.push(`${pathname}${search ? `?${search}` : ""}`);
  }

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(query);
    next.delete("page");
    if (value) next.set(key, value);
    else next.delete(key);
    navigate(next);
  }

  function applyFilters(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    const next = new URLSearchParams(query);
    new FormData(e.currentTarget).forEach((value, key) => {
      if (value) next.set(key, String(value));
      else next.delete(key);
    });
    next.delete("page");
    navigate(next);
  }

  function changePage(page: number) {
    const next = new URLSearchParams(query);
    if (page <= 1) next.delete("page");
    else next.set("page", String(page));
    navigate(next);
  }

  function addPreview(raw: string) {
    const url = raw.trim();
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) {
      toast.error("Image URL must start with http:// or https://");
      return;
    }
    if (previewImages.length >= 5) {
      toast.error("You can add up to 5 preview images");
      return;
    }
    if (previewImages.includes(url)) {
      setPreviewInput("");
      return;
    }
    setPreviewImages((prev) => [...prev, url].slice(0, 5));
    setPreviewInput("");
  }

  function removePreview(index: number) {
    setPreviewImages((prev) => prev.filter((_, itemIndex) => itemIndex !== index));
  }

  useEffect(() => {
    if (meta.page > meta.totalPages) changePage(meta.totalPages);
  }, [meta.page, meta.totalPages]);

  async function editProduct(id: string) {
    if (busy || editingBusyIds.includes(id) || archivingIds.includes(id)) return;
    setEditingBusyIds((prev) => [...prev, id]);
    try {
      const response: any = await api.get(endpoints.products.detailForSeller(id));
      const product = response?.data;

      if (!product || !formRef.current) {
        toast.error("Unable to load product information");
        return;
      }

      const form = formRef.current;

      const setValue = (name: string, value: unknown) => {
        const field = form.elements.namedItem(name) as
          | HTMLInputElement
          | HTMLTextAreaElement
          | null;

        if (field) {
          field.value = String(value ?? "");
        }
      };

      setValue("name", product.name);
      setValue("categoryId", product.categoryId);
      setValue("shortDescription", product.shortDescription);
      setThumbnail(typeof product.thumbnail === "string" ? product.thumbnail : "");
      setPreviewImages(Array.isArray(product.previewImages) ? product.previewImages.slice(0, 5) : []);
      setPreviewInput("");
      setValue("price", product.price);
      setValue("discountPrice", product.discountPrice ?? "");
      setValue("fileType", product.fileType);
      setValue("tags", Array.isArray(product.tags) ? product.tags.join(", ") : "");
      setValue("description", product.description);

      setEditing(id);
      form.scrollIntoView({ behavior: "smooth", block: "center" });
      toast.success("Product loaded for editing");
    } catch (error: any) {
      toast.error(error.message || "Unable to load product");
    } finally {
      setEditingBusyIds((prev) => prev.filter((item) => item !== id));
    }
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;

    const form = e.currentTarget;
    const fd = new FormData(form);
    const file = fd.get("file") as File | null;

    if (!editing && (!file || !file.size)) {
      toast.error("Product file is required");
      return;
    }

    const thumbnailValue = String(fd.get("thumbnail") || "").trim();
    if (!thumbnailValue) {
      toast.error("Thumbnail image is required");
      return;
    }

    if (!editing) {
      const tags = String(fd.get("tags") || "").trim();
      const previews = String(fd.get("previewImages") || "").trim();

      if (!tags) {
        toast.error("Please provide at least one product tag");
        return;
      }

      if (!previews) {
        toast.error("Please provide at least one preview image URL");
        return;
      }
    }

    setBusy(true);

    try {
      if (editing) {
        await api.patch(endpoints.products.update(editing), fd);
        toast.success("Product updated successfully");
      } else {
        await api.post(endpoints.products.create, fd);
        toast.success("Product submitted for admin approval");
      }

      form.reset();
      setEditing(null);
      setThumbnail("");
      setPreviewImages([]);
      setPreviewInput("");
      await load();
    } catch (error: any) {
      toast.error(error.message || "Unable to save product");
    } finally {
      setBusy(false);
    }
  }

  async function archive(id: string) {
    if (busy || archivingIds.includes(id) || editingBusyIds.includes(id)) return;
    if (!confirm("Are you sure you want to archive this product?")) return;

    setArchivingIds((prev) => [...prev, id]);
    try {
      await api.delete(endpoints.products.remove(id));
      toast.success("Product archived successfully");
      await load();
    } catch (error: any) {
      toast.error(error.message || "Unable to archive product");
    } finally {
      setArchivingIds((prev) => prev.filter((item) => item !== id));
    }
  }

  function cancelEdit() {
    formRef.current?.reset();
    setThumbnail("");
    setPreviewImages([]);
    setPreviewInput("");
    setEditing(null);
  }

  return (
    <div className="space-y-8">
      <section id="upload" className="rounded-xl border bg-card p-5">
        <h2 className="mb-5 text-xl font-bold">
          {editing ? "Edit Product" : "Upload New Product"}
        </h2>

        <form
          ref={formRef}
          onSubmit={submit}
          className="grid gap-4 md:grid-cols-2"
        >
          <input
            name="name"
            required
            minLength={3}
            maxLength={120}
            placeholder="Product name"
            className="rounded-lg border bg-background p-3"
          />

          <select
            name="categoryId"
            required
            className="rounded-lg border bg-background p-3"
          >
            <option value="">Select a category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>

          <input
            name="shortDescription"
            required
            minLength={10}
            maxLength={300}
            placeholder="Short description"
            className="rounded-lg border bg-background p-3"
          />

          <div className="space-y-2 md:col-span-2">
            <label className="block text-sm font-medium">Thumbnail image (required)</label>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
              <div className="aspect-[4/3] w-full max-w-48 shrink-0 overflow-hidden rounded-lg border bg-muted">
                <SafeImage
                  src={thumbnail}
                  alt="Thumbnail preview"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <Input
                  type="url"
                  value={thumbnail}
                  onChange={(e) => setThumbnail(e.target.value)}
                  placeholder="https://..."
                  disabled={busy}
                />
                <div>
                  <ImageUploadButton
                    label="Upload thumbnail"
                    onUploaded={setThumbnail}
                    disabled={busy}
                  />
                </div>
                <input type="hidden" name="thumbnail" value={thumbnail} />
              </div>
            </div>
          </div>

          <input
            name="price"
            required
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Price"
            className="rounded-lg border bg-background p-3"
          />

          <input
            name="discountPrice"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Discount price (optional)"
            className="rounded-lg border bg-background p-3"
          />

          <input
            name="fileType"
            required
            placeholder="File type (PDF, ZIP, PSD...)"
            className="rounded-lg border bg-background p-3"
          />

          <input
            name="tags"
            required={!editing}
            placeholder="Tags separated by commas"
            className="rounded-lg border bg-background p-3"
          />

          <div className="space-y-2 md:col-span-2">
            <label className="block text-sm font-medium">Preview images (max 5)</label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                type="url"
                value={previewInput}
                onChange={(e) => setPreviewInput(e.target.value)}
                placeholder="https://..."
                disabled={busy || previewImages.length >= 5}
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => addPreview(previewInput)}
                disabled={busy || previewImages.length >= 5}
              >
                Add
              </Button>
              <ImageUploadButton
                label="Upload"
                onUploaded={addPreview}
                disabled={busy || previewImages.length >= 5}
              />
            </div>
            {previewImages.length > 0 && (
              <div className="flex flex-wrap gap-3">
                {previewImages.map((src, index) => (
                  <div
                    key={`${src}-${index}`}
                    className="relative size-24 overflow-hidden rounded-lg border bg-muted"
                  >
                    <SafeImage
                      src={src}
                      alt={`Preview ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removePreview(index)}
                      aria-label={`Remove preview image ${index + 1}`}
                      className="absolute right-1 top-1 rounded-full bg-background/90 p-1 text-destructive shadow"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <p className="text-xs text-muted-foreground">{previewImages.length}/5 preview images</p>
            <input type="hidden" name="previewImages" value={previewImages.join(", ")} />
          </div>

          <textarea
            name="description"
            required
            minLength={20}
            placeholder="Full product description"
            className="min-h-32 rounded-lg border bg-background p-3 md:col-span-2"
          />

          <div className="space-y-2 md:col-span-2">
            <label className="block text-sm font-medium">
              Product file {editing ? "(Optional when editing)" : "(Required)"}
            </label>
            <input
              name="file"
              type="file"
              className="w-full rounded-lg border bg-background p-3"
            />
          </div>

          <div className="flex flex-wrap gap-3 md:col-span-2">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground transition-colors enabled:hover:bg-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-primary"
            >
              {busy && (
                <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
              )}
              {busy
                ? "Saving..."
                : editing
                  ? "Update Product"
                  : "Upload Product"}
            </button>

            {editing && (
              <button
                type="button"
                onClick={cancelEdit}
                disabled={busy}
                className="rounded-lg border px-5 py-3 transition-colors enabled:hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent"
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold">My Products</h2>

          <Button variant="outline" onClick={() => void load()} disabled={loading}>
            {loading ? (
              <>
                <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
                Refreshing...
              </>
            ) : "Refresh"}
          </Button>
        </div>

        <form
          key={query}
          onSubmit={applyFilters}
          className="grid gap-3 rounded-xl border bg-muted/20 p-4 sm:grid-cols-3"
        >
          <Input
            name="search"
            defaultValue={get("search")}
            placeholder="Search your products"
          />

          <select
            name="status"
            value={get("status")}
            onChange={(e) => setParam("status", e.target.value)}
            className="h-10 rounded-lg border bg-background px-3 text-sm"
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            {["pending", "approved", "rejected", "archived"].map((status) => (
              <option key={status} value={status}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>

          <Button type="submit" disabled={loading}>
            {loading && (
              <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
            )}
            {loading ? "Applying..." : "Apply filters"}
          </Button>
        </form>

        {!loading && (
          <p className="text-sm text-muted-foreground">
            {pageRange(meta)} · {meta.limit} per page
          </p>
        )}

        {loading ? (
          <p>Loading products...</p>
        ) : items.length === 0 ? (
          <p className="rounded-xl border p-6 text-muted-foreground">
            No products found.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {items.map((product) => {
              const id = String(product.id ?? product._id ?? "");

              return (
                <article key={id} className="rounded-xl border bg-card p-5">
                  <div className="flex flex-col gap-4 sm:flex-row">
                    <div className="aspect-[4/3] w-full shrink-0 overflow-hidden rounded-lg border bg-muted sm:w-40">
                      <SafeImage
                        src={product.thumbnail}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold">{product.name}</h3>

                      <p className="mt-2">Price: ${product.price}</p>

                      <p className="mt-2">
                        Status: <strong>{product.status}</strong>
                      </p>

                      {product.rejectionReason && (
                        <p className="mt-2 text-sm text-red-500">
                          Rejection reason: {product.rejectionReason}
                        </p>
                      )}

                      {product.status !== "archived" && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => void editProduct(id)}
                            disabled={busy || !id || editingBusyIds.includes(id) || archivingIds.includes(id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 transition-colors enabled:hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent"
                          >
                            {editingBusyIds.includes(id) && (
                              <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
                            )}
                            {editingBusyIds.includes(id) ? "Loading..." : "Edit"}
                          </button>

                          <button
                            type="button"
                            onClick={() => void archive(id)}
                            disabled={busy || !id || editingBusyIds.includes(id) || archivingIds.includes(id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-red-500 transition-colors enabled:hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent"
                          >
                            {archivingIds.includes(id) && (
                              <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
                            )}
                            {archivingIds.includes(id) ? "Archiving..." : "Archive"}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <Pagination
          currentPage={meta.page}
          totalPages={meta.totalPages}
          onPageChange={changePage}
        />
      </section>
    </div>
  );
}
