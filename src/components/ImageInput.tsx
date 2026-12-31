"use client";

import { useState } from "react";
import toast from "react-hot-toast";

interface ImageInputProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  required?: boolean;
}

export default function ImageInput({
  value,
  onChange,
  label = "Product Image URL",
  required = false,
}: ImageInputProps) {
  const [imageUrl, setImageUrl] = useState(value || "");

  const handleChange = (url: string) => {
    setImageUrl(url);
    onChange(url);
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-gray-700">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>

      <input
        type="url"
        required={required}
        value={imageUrl}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="https://example.com/image.jpg"
        className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
      />

      {imageUrl && (
        <div>
          <img
            src={imageUrl}
            alt="Product preview"
            className="h-40 w-full rounded-lg border object-cover"
            onError={() => toast.error("Invalid image URL")}
          />
        </div>
      )}
    </div>
  );
}
