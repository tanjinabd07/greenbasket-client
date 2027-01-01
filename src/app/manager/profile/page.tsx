"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import LoadError from "@/components/LoadError";
import { ListSkeleton } from "@/components/Skeleton";
import ImageInput from "@/components/ImageInput";
import { useAuth } from "@/context/AuthContext";
import { api, errorText, inputClass } from "@/lib/manager";

type Profile = {
  name: string;
  email: string;
  image: string;
  phone: string;
  address: string;
  storeName: string;
};

const fields = [
  { key: "name", label: "Full Name" },
  { key: "storeName", label: "Store Name" },
  { key: "phone", label: "Phone" },
  { key: "address", label: "Address" },
] as const;

export default function ManagerProfilePage() {
  const { refreshUser } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ profile: Profile }>("/api/manager/profile")
      .then((data) => setProfile(data.profile))
      .catch((error) => setError(errorText(error)));
  }, []);

  if (error) {
    return <LoadError message={error} backHref="/manager" backLabel="Go to Dashboard" />;
  }

  if (!profile) return <ListSkeleton rows={4} />;

  const set = (key: keyof Profile, value: string) =>
    setProfile((previous) => previous && { ...previous, [key]: value });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setSaving(true);
      const data = await api<{ profile: Profile }>(
        "/api/manager/profile",
        "PATCH",
        profile,
      );
      setProfile(data.profile);
      await refreshUser();
      toast.success("Profile updated!");
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="max-w-2xl rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
      <p className="mt-1 text-sm text-gray-500">{profile.email}</p>

      <form onSubmit={save} className="mt-6 space-y-5">
        {fields.map(({ key, label }) => (
          <label key={key} className="block">
            <span className="mb-2 block text-sm font-semibold text-gray-700">
              {label}
            </span>
            <input
              required={key === "name"}
              value={profile[key]}
              onChange={(e) => set(key, e.target.value)}
              className={inputClass}
            />
          </label>
        ))}

        <div>
          <p className="mb-2 text-sm font-semibold text-gray-700">
            Profile Photo
          </p>
          <ImageInput
            value={profile.image}
            onChange={(url) => set("image", url)}
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </section>
  );
}
