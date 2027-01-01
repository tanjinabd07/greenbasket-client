"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import LoadError from "@/components/LoadError";
import { ListSkeleton } from "@/components/Skeleton";
import { UserCircle, ArrowLeft, ShieldCheck } from "lucide-react";
import { authFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { authClient } from "@/lib/auth-client";
import toast from "react-hot-toast";
import ImageInput from "@/components/ImageInput";

type UserProfile = {
  name?: string;
  email?: string;
  image?: string;
  role?: string;
};

export default function ProfilePage() {
  const { user: account, refreshUser } = useAuth();
  const [photo, setPhoto] = useState("");
  const [saving, setSaving] = useState(false);

  const savePhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const { error } = await authClient.updateUser({ image: photo.trim() });
      if (error) throw new Error(error.message);

      await refreshUser();
      setPhoto("");
      toast.success("Profile photo updated!");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Update failed");
    } finally {
      setSaving(false);
    }
  };
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadProfile = async () => {
      try {
        const res = await authFetch("/api/me");
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Failed to load profile.");
        }

        if (!cancelled) {
          setUser(data.user || data);
        }
      } catch (error) {
        console.error("Profile loading error:", error);
        if (!cancelled) {
          setError(
            error instanceof Error ? error.message : "Something went wrong",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadProfile();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <ListSkeleton rows={3} />;

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <LoadError message={error} />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-green-50 px-4 py-12">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 shadow-lg">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-green-600 hover:text-green-700"
        >
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        <div className="mb-8 text-center">
          {account?.photoURL ? (
            <img
              src={account.photoURL}
              alt="Profile"
              className="mx-auto h-24 w-24 rounded-full object-cover"
            />
          ) : (
            <UserCircle className="mx-auto h-24 w-24 text-green-600" />
          )}

          <h1 className="mt-4 text-2xl font-bold text-gray-900">My Profile</h1>
          <p className="mt-1 text-gray-500">
            Your GreenBasket account information
          </p>
        </div>

        <form onSubmit={savePhoto} className="mb-5 rounded-xl bg-gray-50 p-4">
          <ImageInput
            value={photo}
            onChange={setPhoto}
            label="Change Profile Photo"
          />
          <button
            type="submit"
            disabled={saving || !photo}
            className="mt-3 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Photo"}
          </button>
        </form>

        <div className="space-y-5">
          <div className="rounded-xl bg-gray-50 p-4">
            <p className="text-sm text-gray-500">Full Name</p>
            <p className="mt-1 font-semibold text-gray-900">
              {user?.name || "Not available"}
            </p>
          </div>

          <div className="rounded-xl bg-gray-50 p-4">
            <p className="text-sm text-gray-500">Email Address</p>
            <p className="mt-1 font-semibold text-gray-900">
              {user?.email || "Not available"}
            </p>
          </div>

          <div className="rounded-xl bg-gray-50 p-4">
            <p className="text-sm text-gray-500">Account Role</p>
            <p className="mt-1 flex items-center gap-2 font-semibold capitalize text-gray-900">
              <ShieldCheck size={18} className="text-green-600" />
              {user?.role || "Customer"}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
