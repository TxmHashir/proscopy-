"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const { user, isLoading, login } = useAuth();
  const router = useRouter();
  
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    if (!isLoading && user) {
      router.push("/dashboard");
    }
  }, [user, isLoading, router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && email) {
      login(name, email);
    }
  };

  if (isLoading || user) {
    return null; // or a loading spinner
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4 bg-paper">
      <div className="w-full max-w-md bg-paper-deep border border-line p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-8 border-b border-line pb-6">
          <div className="w-3 h-6 bg-stamp"></div>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-ink">
            Scope Shield
          </h1>
        </div>
        
        <p className="font-sans text-sm text-ink-soft mb-6">
          Sign in to review your contract margins.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label htmlFor="name" className="font-sans text-xs font-bold uppercase tracking-wider text-ink-soft">
              Full Name
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-paper border border-line p-3 font-sans text-ink outline-none focus:border-stamp transition-colors"
              placeholder="Jane Doe"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="email" className="font-sans text-xs font-bold uppercase tracking-wider text-ink-soft">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-paper border border-line p-3 font-sans text-ink outline-none focus:border-stamp transition-colors"
              placeholder="jane@example.com"
            />
          </div>

          <button
            type="submit"
            className="mt-4 w-full bg-stamp text-paper py-3 font-sans font-bold uppercase tracking-wider text-sm hover:opacity-90 transition-opacity"
          >
            Continue
          </button>
        </form>
      </div>
    </main>
  );
}
