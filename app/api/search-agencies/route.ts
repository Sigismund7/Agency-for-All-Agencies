import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

function extractJsonArray(text: string): string | null {
  const start = text.indexOf("[");
  if (start === -1) return null;
  let depth = 0;
  let inString = false;
  let escape = false;
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (escape) { escape = false; continue; }
    if (c === "\\" && inString) { escape = true; continue; }
    if (c === '"') { inString = !inString; continue; }
    if (inString) continue;
    if (c === "[") depth++;
    if (c === "]") { depth--; if (depth === 0) return text.slice(start, i + 1); }
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const { niche } = await req.json();

    if (!niche?.trim()) {
      return NextResponse.json({ error: "Niche is required" }, { status: 400 });
    }

    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 4096,
      tools: [{ type: "web_search_20260209", name: "web_search", max_uses: 3 }],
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
    }, { timeout: 90_000 });

    const textContent = response.content
      .filter((block) => block.type === "text")
      .map((block) => (block as { type: "text"; text: string }).text)
      .join("");

    const jsonMatch = extractJsonArray(textContent);
    if (!jsonMatch) {
      console.error("No JSON array found in response:", textContent);
      return NextResponse.json(
        { error: "Failed to parse agencies from response" },
        { status: 500 }
      );
    }

    const agencies = JSON.parse(jsonMatch);
    return NextResponse.json({ agencies });
  } catch (err) {
    console.error("Search agencies error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal server error" },
      { status: 500 }
    );
  }
}
