import React from "react";
import { RiskLevel, RiskCategory } from "@/lib/gemini";

interface RiskCardProps {
  level: RiskLevel;
  category: RiskCategory;
  quote: string;
  why: string;
  fix: string;
  className?: string;
}

export function RiskCard({ level, category, quote, why, fix, className = "" }: RiskCardProps) {
  const levelStyles = {
    high: {
      tabColor: "bg-flag-high",
      bgColor: "bg-flag-high-bg",
      textColor: "text-flag-high",
      rotation: "-rotate-2",
    },
    medium: {
      tabColor: "bg-flag-medium",
      bgColor: "bg-flag-medium-bg",
      textColor: "text-flag-medium",
      rotation: "rotate-1",
    },
    low: {
      tabColor: "bg-flag-low",
      bgColor: "bg-flag-low-bg",
      textColor: "text-flag-low",
      rotation: "-rotate-1",
    },
  };

  const style = levelStyles[level];
  const formattedCategory = category.replace(/_/g, " ");

  return (
    <div
      className={`relative flex group transition-all duration-300 ease-out transform ${style.rotation} hover:rotate-0 hover:z-10 shadow-sm hover:shadow-md max-w-lg ${className}`}
    >
      {/* Margin Annotation Tab */}
      <div className={`w-3 flex-shrink-0 ${style.tabColor} ${style.bgColor} border-y border-l border-line`} />

      {/* Card Content */}
      <div className={`flex-1 p-5 ${style.bgColor} border border-line border-l-0 text-ink flex flex-col gap-4`}>
        <div className="flex items-baseline justify-between">
          <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-ink-soft">
            {formattedCategory}
          </h3>
          <span className={`text-xs font-bold uppercase tracking-wider ${style.textColor}`}>
            {level} Risk
          </span>
        </div>

        {/* Quoted Contract Clause */}
        <div className="p-3 bg-white/50 border border-ink-soft/20 rounded-sm">
          <p className="font-mono text-sm text-ink leading-relaxed">
            "{quote}"
          </p>
        </div>

        {/* UI/Body Text Description (Why) */}
        <p className="font-sans text-sm text-ink leading-relaxed">
          {why}
        </p>

        {/* Fix Section */}
        <div className="mt-2 flex items-start gap-3 p-4 border border-stamp/30 bg-stamp/5 rounded-sm">
          <div className="text-stamp flex-shrink-0 mt-0.5">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </div>
          <p className="font-sans text-sm font-medium text-ink leading-relaxed">
            {fix}
          </p>
        </div>
      </div>
    </div>
  );
}
