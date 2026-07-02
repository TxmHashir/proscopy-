import { NextResponse } from "next/server";
import { analyzeContract } from "@/lib/gemini";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { text } = body;

    if (!text || typeof text !== "string" || text.trim() === "") {
      return NextResponse.json(
        { error: "Invalid request: text is required and cannot be empty." },
        { status: 400 }
      );
    }

    if (text.length > 20000) {
      return NextResponse.json(
        { error: "Invalid request: text exceeds the maximum allowed length of 20,000 characters." },
        { status: 400 }
      );
    }

    // Call the core AI logic
    // This executes securely on the server; the GEMINI_API_KEY is never exposed to the client
    const analysisResult = await analyzeContract(text);

    return NextResponse.json(analysisResult, { status: 200 });
  } catch (error: any) {
    console.error("Error in /api/analyze route:", error);
    return NextResponse.json(
      { error: "An error occurred while analyzing the contract." },
      { status: 500 }
    );
  }
}
