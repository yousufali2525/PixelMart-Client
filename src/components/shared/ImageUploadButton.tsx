"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { ImageUp, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { uploadImageToImgbb } from "@/lib/imgbb";

interface ImageUploadButtonProps {
  onUploaded: (url: string) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}

export function ImageUploadButton({
  onUploaded,
  label = "Upload image",
  disabled = false,
  className,
}: ImageUploadButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setBusy(true);
    try {
      const url = await uploadImageToImgbb(file);
      onUploaded(url);
    } catch {
      // The helper already shows the error toast.
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleChange}
        disabled={disabled || busy}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        className={className}
        onClick={() => inputRef.current?.click()}
        disabled={disabled || busy}
      >
        {busy ? <Loader2 className="mr-2 size-4 animate-spin" /> : <ImageUp className="mr-2 size-4" />}
        {busy ? "Uploading..." : label}
      </Button>
    </>
  );
}
