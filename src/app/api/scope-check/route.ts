import { NextResponse } from "next/server";
import { estimateScope } from "@/lib/scope-check";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { text, rateContext } = body;

    if (!text || typeof text !== "string" || text.trim() === "") {
      return NextResponse.json(
        { error: "Invalid request: text is required and cannot be empty." },
        { status: 400 },
      );
    }

    if (text.length > 20000) {
      return NextResponse.json(
        {
          error:
            "Invalid request: text exceeds the maximum allowed length of 20,000 characters.",
        },
        { status: 400 },
      );
    }

    const result = await estimateScope(text, rateContext);
    return NextResponse.json(result, { status: 200 });
  } catch (error: any) {
    console.error("Error in /api/scope-check route:", error);
    return NextResponse.json(
      { error: "An error occurred while estimating scope and price." },
      { status: 500 },
    );
  }
}
