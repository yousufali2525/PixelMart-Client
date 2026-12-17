"use client";

import { useEffect, useRef, useState, FormEvent } from "react";
import { api, endpoints } from "@/lib/api";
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

export default function SellerProductManager() {
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const formRef = useRef<HTMLFormElement>(null);

  async function load() {
    setLoading(true);

    try {
      const response: any = await api.get(endpoints.products.mine);
      const data = response?.data;
      const products = Array.isArray(data)
        ? data
        : data?.items ?? data?.products ?? [];

      setItems(products);
    } catch (error: any) {
      toast.error(error.message || "Unable to load products");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    api
      .get<{ data?: Category[] }>(endpoints.categories.list)
      .then((response) => setCategories(Array.isArray(response.data) ? response.data : []))
      .catch(() => setCategories([]));
  }, []);

  async function editProduct(id: string) {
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
      setValue("thumbnail", product.thumbnail);
      setValue("price", product.price);
      setValue("discountPrice", product.discountPrice ?? "");
      setValue("fileType", product.fileType);
      setValue("tags", Array.isArray(product.tags) ? product.tags.join(", ") : "");
      setValue(
        "previewImages",
        Array.isArray(product.previewImages)
          ? product.previewImages.join(", ")
          : ""
      );
      setValue("description", product.description);

      setEditing(id);
      form.scrollIntoView({ behavior: "smooth", block: "center" });
      toast.success("Product loaded for editing");
    } catch (error: any) {
      toast.error(error.message || "Unable to load product");
    }
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const form = e.currentTarget;
    const fd = new FormData(form);
    const file = fd.get("file") as File | null;

    if (!editing && (!file || !file.size)) {
      toast.error("Product file is required");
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
      await load();
    } catch (error: any) {
      toast.error(error.message || "Unable to save product");
    } finally {
      setBusy(false);
    }
  }

  async function archive(id: string) {
    if (!confirm("Are you sure you want to archive this product?")) return;

    try {
      await api.delete(endpoints.products.remove(id));
      toast.success("Product archived successfully");
      await load();
    } catch (error: any) {
      toast.error(error.message || "Unable to archive product");
    }
  }

  function cancelEdit() {
    formRef.current?.reset();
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

          <input
            name="thumbnail"
            required
            type="url"
            placeholder="Thumbnail image URL"
            className="rounded-lg border bg-background p-3"
          />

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

          <input
            name="previewImages"
            required={!editing}
            placeholder="Preview image URLs separated by commas"
            className="rounded-lg border bg-background p-3 md:col-span-2"
          />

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
              className="rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground disabled:opacity-50"
            >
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
                className="rounded-lg border px-5 py-3"
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">My Products</h2>

          <button
            onClick={load}
            disabled={loading}
            className="rounded-lg border px-4 py-2 disabled:opacity-50"
          >
            Refresh
          </button>
        </div>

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

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      onClick={() => editProduct(id)}
                      disabled={busy || !id}
                      className="rounded-lg border px-4 py-2 disabled:opacity-50"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => archive(id)}
                      disabled={busy || !id}
                      className="rounded-lg border px-4 py-2 text-red-500 disabled:opacity-50"
                    >
                      Archive
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
