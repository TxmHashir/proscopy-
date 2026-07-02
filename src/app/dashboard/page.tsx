"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { RiskCard } from "@/components/RiskCard";
import type { ContractAnalysis } from "@/lib/gemini";

export default function Dashboard() {
  const { user, isLoading: isAuthLoading, logout } = useAuth();
  const router = useRouter();

  const [text, setText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<ContractAnalysis | null>(null);

  useEffect(() => {
    if (!isAuthLoading && !user) {
      router.push("/login");
    }
  }, [user, isAuthLoading, router]);

  const handleAnalyze = async () => {
    if (!text.trim()) {
      setError("Please paste your contract or brief to analyze.");
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setAnalysis(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to analyze contract.");
      }

      setAnalysis(data);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (isAuthLoading || !user) {
    return null;
  }

  return (
    <main className="min-h-screen flex flex-col bg-paper">
      <header className="flex-shrink-0 border-b border-line bg-paper-deep p-6 z-10 relative">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="w-3 h-6 bg-stamp"></div>
            <div>
              <h1 className="font-serif text-2xl font-bold tracking-tight text-ink">
                Scope Shield
              </h1>
              <p className="font-sans text-sm text-ink-soft">
                Contract fairness review
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <nav className="flex items-center gap-2 border border-line bg-paper p-1">
              <Link
                href="/dashboard"
                className="px-3 py-2 text-xs font-bold uppercase tracking-[0.2em] bg-stamp text-paper"
              >
                Contract Check
              </Link>
              <Link
                href="/dashboard/price-check"
                className="px-3 py-2 text-xs font-bold uppercase tracking-[0.2em] text-ink-soft"
              >
                Price Check
              </Link>
            </nav>
            <span className="font-sans text-sm font-medium text-ink-soft hidden sm:inline">
              {user.name}
            </span>
            <button
              onClick={logout}
              className="text-xs font-sans font-bold uppercase tracking-wider text-ink hover:text-stamp transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row w-full mx-auto">
        {/* Left Column - Input */}
        <section className="flex-1 flex flex-col border-r border-line relative min-h-[50vh] lg:min-h-full">
          <div className="p-6 border-b border-line flex items-center justify-between bg-paper z-10">
            <h2 className="font-serif text-lg font-bold text-ink">
              Contract Text
            </h2>
            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing || !text.trim()}
              className="bg-stamp text-paper px-6 py-2.5 font-sans font-bold uppercase tracking-wider text-xs hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isAnalyzing ? (
                <>
                  <span className="w-3 h-3 border-2 border-paper border-t-transparent rounded-full animate-spin"></span>
                  Reading the fine print...
                </>
              ) : (
                "Analyze Risk"
              )}
            </button>
          </div>

          {error && (
            <div className="mx-6 mt-6 p-4 bg-flag-high-bg border border-flag-high text-flag-high font-sans text-sm font-medium relative z-10">
              {error}
            </div>
          )}

          <div className="flex-1 relative">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste your SOW, project brief, or master services agreement here..."
              className="absolute inset-0 w-full h-full p-6 pt-8 font-mono text-sm leading-[32px] text-ink resize-none outline-none bg-transparent placeholder:text-ink-soft/40"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(transparent, transparent 31px, var(--color-line) 31px, var(--color-line) 32px)",
                backgroundAttachment: "local",
                backgroundPosition: "0 8px",
              }}
            />
          </div>
        </section>

        {/* Right Column - Results */}
        <section className="flex-[1.2] bg-paper-deep p-8 lg:p-12 overflow-y-auto min-h-[50vh]">
          {!analysis && !isAnalyzing && (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto opacity-50">
              <div className="w-16 h-16 border-4 border-dashed border-stamp/40 rounded-full flex items-center justify-center mb-6">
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
                  className="text-stamp"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                  <line x1="16" y1="13" x2="8" y2="13"></line>
                  <line x1="16" y1="17" x2="8" y2="17"></line>
                  <polyline points="10 9 9 9 8 9"></polyline>
                </svg>
              </div>
              <h3 className="font-serif text-xl font-bold text-ink mb-2">
                Ready for Review
              </h3>
              <p className="font-sans text-sm text-ink-soft">
                Paste your legal text into the editor and hit Analyze. We will
                surface any risks that compromise your time, money, or
                intellectual property.
              </p>
            </div>
          )}

          {isAnalyzing && (
            <div className="h-full flex flex-col items-center justify-center">
              <div className="w-12 h-12 border-4 border-stamp border-t-transparent rounded-full animate-spin mb-6"></div>
              <p className="font-sans text-sm font-bold uppercase tracking-widest text-stamp animate-pulse">
                Analyzing Contract...
              </p>
            </div>
          )}

          {analysis && !isAnalyzing && (
            <div className="flex flex-col gap-10">
              <div className="flex flex-col sm:flex-row gap-8 items-start">
                <div className="flex-shrink-0 relative">
                  <div className="w-32 h-32 rounded-full border-8 border-stamp flex flex-col items-center justify-center text-stamp animate-stamp bg-paper/50 backdrop-blur-sm shadow-xl">
                    <span className="font-sans text-xs font-bold uppercase tracking-widest mb-1">
                      Risk
                    </span>
                    <span className="font-serif text-5xl font-black leading-none">
                      {analysis.overall_risk_score}
                    </span>
                    <span className="font-sans text-[10px] font-bold uppercase tracking-wider mt-1 opacity-70">
                      / 10
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-3 pt-4">
                  <h2 className="font-serif text-3xl font-bold text-ink">
                    Review Summary
                  </h2>
                  <p className="font-sans text-lg text-ink-soft leading-relaxed border-l-4 border-stamp pl-4">
                    {analysis.summary}
                  </p>
                </div>
              </div>

              {analysis.flags.length > 0 ? (
                <div className="flex flex-col gap-8 relative mt-4 pb-12">
                  <div className="absolute left-1.5 top-0 bottom-0 w-px bg-line/50 -z-10" />

                  {analysis.flags.map((flag, index) => (
                    <RiskCard
                      key={index}
                      level={flag.risk_level}
                      category={flag.category}
                      quote={flag.quote}
                      why={flag.why}
                      fix={flag.fix}
                      className={index % 2 === 0 ? "ml-6" : "ml-2"}
                    />
                  ))}
                </div>
              ) : (
                <div className="mt-8 p-6 bg-flag-low-bg border border-flag-low text-flag-low rounded-sm">
                  <p className="font-sans font-medium flex items-center gap-2">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                      <polyline points="22 4 12 14.01 9 11.01"></polyline>
                    </svg>
                    No major risks detected. This contract looks well-balanced
                    for the freelancer.
                  </p>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
