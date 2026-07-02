"use client";

import { useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { useRouter } from "next/navigation";

export default function Home() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (user) {
        router.push("/dashboard");
      } else {
        router.push("/login");
      }
    }
  }, [user, isLoading, router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-paper">
      <div className="w-8 h-8 border-4 border-stamp border-t-transparent rounded-full animate-spin"></div>
    </main>
  );
}
