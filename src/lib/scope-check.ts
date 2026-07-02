import { getGeminiClient } from "./gemini-client";

export type ApparentSize =
  | "unknown"
  | "solo_or_micro"
  | "small"
  | "medium"
  | "large_or_chain";

export interface ScopeSource {
  title: string;
  uri: string;
}

export interface ScopeEstimate {
  scope_summary: string;
  estimated_hours_min: number;
  estimated_hours_max: number;
  estimated_price_min: number;
  estimated_price_max: number;
  currency: string;
  estimated_timeline_days_min: number;
  estimated_timeline_days_max: number;
  stated_budget_detected: string;
  is_unicorn_ask: boolean;
  unicorn_reasons: string[];
  clarifying_questions: string[];
  business_profile: {
    business_found: boolean;
    business_name: string;
    apparent_size: ApparentSize;
    size_signals: string;
  };
  sources: ScopeSource[];
}

export interface BusinessResearchResult {
  found: boolean;
  notes: string;
  sources: ScopeSource[];
}

const estimateSchema = {
  type: "OBJECT",
  properties: {
    scope_summary: {
      type: "STRING",
      description: "plain restatement of the actual scope",
    },
    estimated_hours_min: { type: "INTEGER" },
    estimated_hours_max: { type: "INTEGER" },
    estimated_price_min: { type: "NUMBER" },
    estimated_price_max: { type: "NUMBER" },
    currency: { type: "STRING" },
    estimated_timeline_days_min: { type: "INTEGER" },
    estimated_timeline_days_max: { type: "INTEGER" },
    stated_budget_detected: { type: "STRING" },
    is_unicorn_ask: { type: "BOOLEAN" },
    unicorn_reasons: {
      type: "ARRAY",
      items: { type: "STRING" },
    },
    clarifying_questions: {
      type: "ARRAY",
      items: { type: "STRING" },
    },
    business_profile: {
      type: "OBJECT",
      properties: {
        business_found: { type: "BOOLEAN" },
        business_name: { type: "STRING" },
        apparent_size: {
          type: "STRING",
          enum: [
            "unknown",
            "solo_or_micro",
            "small",
            "medium",
            "large_or_chain",
          ],
        },
        size_signals: { type: "STRING" },
      },
      required: [
        "business_found",
        "business_name",
        "apparent_size",
        "size_signals",
      ],
    },
  },
  required: [
    "scope_summary",
    "estimated_hours_min",
    "estimated_hours_max",
    "estimated_price_min",
    "estimated_price_max",
    "currency",
    "estimated_timeline_days_min",
    "estimated_timeline_days_max",
    "stated_budget_detected",
    "is_unicorn_ask",
    "unicorn_reasons",
    "clarifying_questions",
    "business_profile",
  ],
};

const estimateSystemInstruction = `You are a pragmatic freelance scoping advisor. Calibrate the estimate using the provided rate context when present, otherwise use reasonable global freelance market rates in USD. Be direct and concrete. Do not hedge inside field values. If the brief suggests a medium, large, or chain business, lower the budget more critically toward is_unicorn_ask because it may be a negotiating position rather than a real constraint. Be more lenient when the apparent business size is solo_or_micro or unknown. Return JSON only.`;

export async function researchBusiness(
  briefText: string,
): Promise<BusinessResearchResult> {
  const ai = getGeminiClient();

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Read this project brief and determine whether it names or implies a specific business. If a business is identifiable, assess whether it appears real and findable, whether it looks like a single location or a chain, how long it has been operating if discoverable, what price tier it likely sits in, and any review or size signals that matter for budget judgment. If no business is identifiable, say so plainly and do not guess.\n\n${briefText}`,
      config: {
        tools: [{ googleSearch: {} }, { googleMaps: {} }] as any,
      } as any,
    });

    const responseText = response.text?.trim() ?? "";
    const groundingChunks =
      (response.candidates?.[0] as any)?.groundingMetadata?.groundingChunks ??
      [];

    const sources: ScopeSource[] = groundingChunks
      .map((chunk: any) => {
        const web = chunk?.web;
        const maps = chunk?.maps;
        const title = web?.title || maps?.title || "Referenced source";
        const uri = web?.uri || maps?.uri || "";
        return uri ? { title, uri } : null;
      })
      .filter(Boolean) as ScopeSource[];

    const notes =
      responseText || "No specific business was identified in the brief.";
    const found =
      !/no specific business|not identifiable|no business|could not be identified/i.test(
        notes,
      );

    return { found, notes, sources };
  } catch {
    return { found: false, notes: "", sources: [] };
  }
}

export async function estimateScope(
  briefText: string,
  rateContext?: string,
): Promise<ScopeEstimate> {
  const research = await researchBusiness(briefText);
  const ai = getGeminiClient();

  const prompt = `You are estimating scope and price for a freelancer.\n\nBrief:\n${briefText}\n\nRate context: ${rateContext?.trim() || "Use reasonable global freelance market rates in USD."}\n\nBusiness research findings: ${research.notes || "No business identified."}\n\nReturn a JSON object with the exact structure requested.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      systemInstruction: estimateSystemInstruction,
      responseFormat: {
        text: {
          mimeType: "application/json",
          schema: estimateSchema as any,
        },
      },
    } as any,
  });

  if (!response.text) {
    throw new Error(
      "Received an empty response from Gemini API for scope estimation.",
    );
  }

  try {
    const parsed = JSON.parse(response.text) as ScopeEstimate;
    return {
      ...parsed,
      sources: research.sources,
      business_profile: {
        business_found: research.found,
        business_name: parsed.business_profile?.business_name || "",
        apparent_size: parsed.business_profile?.apparent_size || "unknown",
        size_signals:
          parsed.business_profile?.size_signals ||
          "No business identity found in the brief.",
      },
      clarifying_questions: parsed.clarifying_questions?.slice(0, 3) || [],
    };
  } catch {
    throw new Error(
      "Failed to parse Gemini API response as JSON for scope estimation.",
    );
  }
}
