"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import type { ScopeEstimate } from "@/lib/scope-check";

const sizeLabelMap: Record<string, string> = {
  unknown: "Unknown",
  solo_or_micro: "Independent / solo",
  small: "Small business",
  medium: "Medium business",
  large_or_chain: "Large business / chain",
};

export default function PriceCheckPage() {
  const { user, isLoading: isAuthLoading, logout } = useAuth();
  const router = useRouter();

  const [text, setText] = useState("");
  const [rateContext, setRateContext] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScopeEstimate | null>(null);

  useEffect(() => {
    if (!isAuthLoading && !user) {
      router.push("/login");
    }
  }, [user, isAuthLoading, router]);

  const handleCheck = async () => {
    if (!text.trim()) {
      setError("Please paste the client brief or scope note to analyze.");
      return;
    }

    setIsChecking(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/scope-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, rateContext }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to estimate scope.");
      }
      setResult(data);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsChecking(false);
    }
  };

  if (isAuthLoading || !user) {
    return null;
  }

  return (
    <main className="min-h-screen flex flex-col bg-paper">
      <header className="flex-shrink-0 border-b border-line bg-paper-deep px-6 py-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="h-6 w-3 bg-stamp" />
            <div>
              <h1 className="font-serif text-2xl font-bold tracking-tight text-ink">
                Scope Shield
              </h1>
              <p className="font-sans text-sm text-ink-soft">
                Scope and price checks with live business context
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <nav className="flex items-center gap-2 border border-line bg-paper p-1">
              <Link
                href="/dashboard"
                className="px-3 py-2 text-xs font-bold uppercase tracking-[0.2em] text-ink-soft"
              >
                Contract Check
              </Link>
              <Link
                href="/dashboard/price-check"
                className="px-3 py-2 text-xs font-bold uppercase tracking-[0.2em] bg-stamp text-paper"
              >
                Price Check
              </Link>
            </nav>
            <button
              onClick={logout}
              className="text-xs font-bold uppercase tracking-[0.2em] text-ink-soft"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row">
        <section className="flex-1 border-r border-line bg-paper">
          <div className="border-b border-line p-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-serif text-xl font-bold text-ink">
                Scope and price note
              </h2>
              <p className="font-sans text-sm text-ink-soft">
                Paste the brief. We will research the business and estimate a
                fair price range.
              </p>
            </div>
            <button
              onClick={handleCheck}
              disabled={isChecking || !text.trim()}
              className="bg-stamp px-5 py-2.5 text-xs font-bold uppercase tracking-[0.2em] text-paper disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isChecking ? "Researching…" : "Estimate Scope"}
            </button>
          </div>

          {error ? (
            <div className="mx-6 mt-6 border border-flag-high bg-flag-high-bg p-4 text-sm font-medium text-flag-high">
              {error}
            </div>
          ) : null}

          <div className="p-6">
            <label className="mb-2 block text-xs font-bold uppercase tracking-[0.2em] text-ink-soft">
              Client brief
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste the client brief, SOW, or chat message here. Include the budget if you have it."
              className="min-h-[260px] w-full border border-line bg-paper p-4 font-mono text-sm leading-8 text-ink outline-none"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(transparent, transparent 31px, var(--color-line) 31px, var(--color-line) 32px)",
                backgroundAttachment: "local",
                backgroundPosition: "0 8px",
              }}
            />
          </div>

          <div className="border-t border-line p-6">
            <label className="mb-2 block text-xs font-bold uppercase tracking-[0.2em] text-ink-soft">
              Calibrate to your rate (optional)
            </label>
            <input
              value={rateContext}
              onChange={(e) => setRateContext(e.target.value)}
              placeholder="$25/hr, based in Pakistan"
              className="w-full border border-line bg-paper p-3 font-sans text-sm text-ink outline-none"
            />
          </div>
        </section>

        <section className="flex-[1.1] overflow-y-auto bg-paper-deep p-6 lg:p-8">
          {!result && !isChecking && (
            <div className="flex h-full flex-col items-center justify-center text-center text-ink-soft">
              <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-dashed border-stamp/40 text-stamp">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              </div>
              <h3 className="mb-2 font-serif text-xl font-bold text-ink">
                Research before you quote
              </h3>
              <p className="max-w-md text-sm">
                We combine grounded business research with a scoping model so
                you can tell whether the ask is realistic.
              </p>
            </div>
          )}

          {isChecking && (
            <div className="flex h-full flex-col items-center justify-center">
              <div className="mb-6 h-10 w-10 animate-spin rounded-full border-4 border-stamp border-t-transparent" />
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-stamp">
                Researching the business, then estimating scope…
              </p>
            </div>
          )}

          {result && !isChecking && (
            <div className="flex flex-col gap-8">
              <div className="border border-line bg-paper p-6">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-ink-soft">
                      Business profile
                    </p>
                    <h3 className="font-serif text-2xl font-bold text-ink">
                      {result.business_profile.business_name ||
                        "No specific business identified"}
                    </h3>
                  </div>
                  <span className="border border-line bg-paper-deep px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-ink">
                    {result.business_profile.business_found
                      ? sizeLabelMap[result.business_profile.apparent_size] ||
                        result.business_profile.apparent_size
                      : "No business identified"}
                  </span>
                </div>
                <p className="font-sans text-sm leading-7 text-ink-soft">
                  {result.business_profile.size_signals}
                </p>
              </div>

              <div className="border border-line bg-paper p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-ink-soft">
                      Scope summary
                    </p>
                    <p className="mt-2 font-serif text-xl font-bold text-ink">
                      {result.scope_summary}
                    </p>
                  </div>
                  {result.is_unicorn_ask ? (
                    <div className="border border-flag-high bg-flag-high-bg px-4 py-2 text-sm font-bold uppercase tracking-[0.2em] text-flag-high">
                      Unicorn ask
                    </div>
                  ) : null}
                </div>

                <div className="mt-6 grid gap-4 border-t border-line pt-6 md:grid-cols-3">
                  <div className="border border-line bg-paper-deep p-4">
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-ink-soft">
                      Hours
                    </p>
                    <p className="mt-2 font-serif text-lg font-bold text-ink">
                      {result.estimated_hours_min}–{result.estimated_hours_max}
                    </p>
                  </div>
                  <div className="border border-line bg-paper-deep p-4">
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-ink-soft">
                      Price
                    </p>
                    <p className="mt-2 font-serif text-lg font-bold text-ink">
                      {result.estimated_price_min}–{result.estimated_price_max}{" "}
                      {result.currency}
                    </p>
                  </div>
                  <div className="border border-line bg-paper-deep p-4">
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-ink-soft">
                      Timeline
                    </p>
                    <p className="mt-2 font-serif text-lg font-bold text-ink">
                      {result.estimated_timeline_days_min}–
                      {result.estimated_timeline_days_max} days
                    </p>
                  </div>
                </div>

                <div className="mt-6 border border-line bg-paper-deep p-4 text-sm text-ink-soft">
                  <span className="font-bold text-ink">Budget signal:</span>{" "}
                  {result.stated_budget_detected ||
                    "No stated budget detected."}
                </div>
              </div>

              {result.is_unicorn_ask ? (
                <div className="border border-flag-high bg-flag-high-bg p-5">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-flag-high">
                    Why this looks like a unicorn ask
                  </p>
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-flag-high">
                    {result.unicorn_reasons.map((reason) => (
                      <li key={reason}>{reason}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="grid gap-4 md:grid-cols-3">
                {result.clarifying_questions.map((question, index) => (
                  <div
                    key={question}
                    className="border border-line bg-paper p-4"
                  >
                    <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-ink-soft">
                      {index + 1}
                    </p>
                    <p className="font-sans text-sm leading-7 text-ink">
                      {question}
                    </p>
                    <button className="mt-4 border border-line px-3 py-2 text-xs font-bold uppercase tracking-[0.2em] text-stamp">
                      Copy
                    </button>
                  </div>
                ))}
              </div>

              {result.sources.length > 0 ? (
                <div className="border border-line bg-paper p-6">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-ink-soft">
                    Business sources
                  </p>
                  <ul className="mt-4 space-y-2">
                    {result.sources.map((source) => (
                      <li key={source.uri} className="border border-line p-3">
                        <a
                          href={source.uri}
                          target="_blank"
                          rel="noreferrer"
                          className="font-sans text-sm text-stamp underline"
                        >
                          {source.title}
                        </a>
                        <p className="mt-1 text-xs uppercase tracking-[0.2em] text-ink-soft">
                          {new URL(source.uri).hostname}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
