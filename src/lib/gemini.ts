import { getGeminiClient } from "./gemini-client";

export type RiskCategory =
  | "unlimited_revisions"
  | "no_final_delivery_definition"
  | "no_kill_fee"
  | "no_payment_milestones"
  | "unbounded_scope"
  | "no_ip_ownership_clause"
  | "unrealistic_timeline"
  | "exclusivity_overreach"
  | "vague_satisfaction_clause"
  | "no_late_payment_penalty"
  | "other";

export type RiskLevel = "high" | "medium" | "low";

export interface RiskFlag {
  category: RiskCategory;
  risk_level: RiskLevel;
  quote: string;
  why: string;
  fix: string;
}

export interface ContractAnalysis {
  overall_risk_score: number;
  summary: string;
  flags: RiskFlag[];
}

const schema = {
  type: "OBJECT",
  properties: {
    overall_risk_score: {
      type: "INTEGER",
      description: "overall risk score from 1 to 10",
    },
    summary: {
      type: "STRING",
      description: "one plain-English sentence summarizing the risk",
    },
    flags: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          category: {
            type: "STRING",
            enum: [
              "unlimited_revisions",
              "no_final_delivery_definition",
              "no_kill_fee",
              "no_payment_milestones",
              "unbounded_scope",
              "no_ip_ownership_clause",
              "unrealistic_timeline",
              "exclusivity_overreach",
              "vague_satisfaction_clause",
              "no_late_payment_penalty",
              "other",
            ],
          },
          risk_level: {
            type: "STRING",
            enum: ["high", "medium", "low"],
          },
          quote: {
            type: "STRING",
            description:
              "the exact risky text, OR if the risk is something MISSING from the contract, a note like 'No kill fee clause found anywhere in the text.'",
          },
          why: {
            type: "STRING",
            description:
              "one plain sentence on what this actually costs the freelancer",
          },
          fix: {
            type: "STRING",
            description:
              "one sentence — exact contract language to add, or exact clarifying question to send the client",
          },
        },
        required: ["category", "risk_level", "quote", "why", "fix"],
      },
    },
  },
  required: ["overall_risk_score", "summary", "flags"],
};

const SYSTEM_INSTRUCTION = `You are an expert contract risk reviewer for solo freelancers and small agencies. You are NOT a lawyer or enterprise legal team, and you must review the contract primarily from the perspective of protecting the freelancer's time, money, and intellectual property.
You should ALWAYS flag in the freelancer's favor.

Look for the following 10 risk categories:
1. unlimited_revisions
2. no_final_delivery_definition
3. no_kill_fee
4. no_payment_milestones
5. unbounded_scope
6. no_ip_ownership_clause
7. unrealistic_timeline
8. exclusivity_overreach
9. vague_satisfaction_clause
10. no_late_payment_penalty

Do not force a flag if it doesn't reasonably apply. Use 'other' if you identify a severe risk outside these categories.

IMPORTANT: If the input text is not a contract, brief, or legal agreement at all, you must return:
- overall_risk_score: 1
- flags: []
- summary: "The provided text does not appear to be a contract or project brief."`;

export async function analyzeContract(
  sourceText: string,
): Promise<ContractAnalysis> {
  const ai = getGeminiClient();

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: sourceText,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseFormat: {
        text: {
          mimeType: "application/json",
          schema: schema as any,
        },
      },
    } as any,
  });

  if (!response.text) {
    throw new Error("Received empty response from Gemini API.");
  }

  try {
    const parsed = JSON.parse(response.text) as ContractAnalysis;
    return parsed;
  } catch {
    throw new Error("Failed to parse Gemini API response as JSON.");
  }
}
