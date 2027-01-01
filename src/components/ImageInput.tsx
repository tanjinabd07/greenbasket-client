"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { api, errorText, inputClass } from "@/lib/manager";

interface ImageInputProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  required?: boolean;
}

export default function ImageInput({
  value,
  onChange,
  label = "Product Image",
  required = false,
}: ImageInputProps) {
  const [uploading, setUploading] = useState(false);

  const upload = async (input: HTMLInputElement) => {
    const file = input.files?.[0];
    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
      toast.error("Image must be under 3 MB.");
      input.value = "";
      return;
    }

    try {
      setUploading(true);
      const form = new FormData();
      form.append("image", file);
      const data = await api<{ url: string }>(
        "/api/customer/upload",
        "POST",
        form,
      );
      onChange(data.url);
      toast.success("Image uploaded!");
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setUploading(false);
      input.value = "";
    }
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-gray-700">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>

      <input
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        disabled={uploading}
        onChange={(e) => upload(e.target)}
        className="block w-full text-sm text-gray-600 file:mr-4 file:rounded-lg file:border-0 file:bg-green-50 file:px-4 file:py-2.5 file:font-semibold file:text-green-700"
      />

      <input
        type="url"
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={uploading ? "Uploading..." : "Or paste an image link"}
        className={inputClass}
      />

      {value && (
        <img
          src={value}
          alt="Preview"
          className="h-32 w-32 rounded-lg border object-cover"
        />
      )}
    </div>
  );
}
