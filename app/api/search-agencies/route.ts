import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const { niche } = await req.json();

    if (!niche?.trim()) {
      return NextResponse.json({ error: "Niche is required" }, { status: 400 });
    }

    const response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      tools: [{ type: "web_search_20250305", name: "web_search", max_uses: 5 }] as any,
      system: `You are a market research expert. Search the web for real, named agencies that operate in the given business niche. Find their actual websites, services offered, and specific weaknesses or gaps in their approach.

After researching, return ONLY a valid JSON array (no markdown, no code fences, no explanation) with this exact structure:
[
  {
    "name": "Real Agency Name",
    "url": "https://actual-website.com",
    "services": "Brief description of their main services",
    "weakness": "A specific gap or weakness you identified from their site or reviews"
  }
]

Find 5 to 8 real agencies. Return ONLY the JSON array, nothing else.`,
      messages: [
        {
          role: "user",
          content: `Search the web for real agencies operating in this niche: "${niche}". Find their actual websites, what they offer, and what gaps or weaknesses they have. Return the JSON array.`,
        },
      ],
    });

    const textContent = response.content
      .filter((block) => block.type === "text")
      .map((block) => (block as { type: "text"; text: string }).text)
      .join("");

    const jsonMatch = textContent.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      console.error("No JSON array found in response:", textContent);
      return NextResponse.json(
        { error: "Failed to parse agencies from response" },
        { status: 500 }
      );
    }

    const agencies = JSON.parse(jsonMatch[0]);
    return NextResponse.json({ agencies });
  } catch (err) {
    console.error("Search agencies error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal server error" },
      { status: 500 }
    );
  }
}
