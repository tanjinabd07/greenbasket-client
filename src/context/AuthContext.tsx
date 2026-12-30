"use client";

import { createContext, useContext } from "react";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "@/lib/auth-client";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  photoURL?: string;
  role: "customer" | "manager" | "admin";
};

type AuthContextType = {
  user: AuthUser | null;
  loading: boolean;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: session, isPending, refetch } = useSession();

  let user: AuthUser | null = null;

  if (session?.user) {
    const u = session.user as typeof session.user & { role?: string };

    user = {
      id: u.id,
      name: u.name,
      email: u.email,
      photoURL: u.image || undefined,
      // Better Auth-এ role "user", পুরোনো কোডে "customer"
      role:
        u.role === "manager"
          ? "manager"
          : u.role === "admin"
            ? "admin"
            : "customer",
    };
  }

  const logout = async () => {
    await signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/");
          router.refresh();
        },
      },
    });
  };

  const refreshUser = async () => {
    await refetch();
  };

  return (
    <AuthContext.Provider
      value={{ user, loading: isPending, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
