import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

function extractJsonObject(text: string): string | null {
  const start = text.indexOf("{");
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
    if (c === "{") depth++;
    if (c === "}") { depth--; if (depth === 0) return text.slice(start, i + 1); }
  }
  return null;
}

interface Agency {
  name: string;
  url: string;
  services: string;
  weakness: string;
}

export async function POST(req: NextRequest) {
  try {
    const { niche, agencies } = await req.json();

    if (!niche?.trim() || !Array.isArray(agencies)) {
      return NextResponse.json(
        { error: "Niche and agencies are required" },
        { status: 400 }
      );
    }

    const agenciesSummary = agencies
      .map(
        (a: Agency) =>
          `- ${a.name} (${a.url})\n  Services: ${a.services}\n  Weakness: ${a.weakness}`
      )
      .join("\n");

    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 8192,
      system: `You are an expert agency consultant who helps entrepreneurs launch successful digital agencies. Given a niche and a list of real competitors with their weaknesses, you craft sharp positioning, compelling offers, and persuasive outreach sequences.

Return ONLY valid JSON with no markdown formatting, no code fences, and no explanation text. Use this exact structure:
{
  "gapAnalysis": "3-5 paragraphs analyzing the market opportunity based on competitor weaknesses. Be specific about what is missing in the market.",
  "offer": "A compelling agency offer statement. Include a clear value proposition, who it is for, what outcomes they get, and a suggested pricing framework (e.g. retainer range or project fee). 2-3 paragraphs.",
  "emails": [
    {
      "subject": "Cold outreach email subject line",
      "body": "Full cold email body (150-200 words). Personalized, problem-focused, with a clear CTA."
    },
    {
      "subject": "Follow-up 1 subject line",
      "body": "Follow-up email body (100-150 words). Adds value, references initial email, different angle."
    },
    {
      "subject": "Follow-up 2 subject line",
      "body": "Second follow-up email body (80-120 words). Creates urgency or offers something concrete."
    }
  ],
  "coldCallScript": "A complete cold call script with these clearly labeled sections:\\n\\nOPENING:\\n[script]\\n\\nDISCOVERY QUESTIONS:\\n[3-4 questions]\\n\\nPITCH:\\n[30-second pitch]\\n\\nCOMMON OBJECTIONS:\\n[2-3 objections with responses]\\n\\nCLOSE:\\n[closing lines and next steps]",
  "summary": "2-3 paragraph agency positioning summary. Describe the ideal agency name/brand direction, target client profile, core differentiation, and go-to-market approach for this niche."
}`,
      messages: [
        {
          role: "user",
          content: `Build a complete agency launch kit for this niche: "${niche}"

Here are the real competitors I found:
${agenciesSummary}

Based on their specific weaknesses and the market gaps you can identify, create:
1. A gap analysis pinpointing the opportunity
2. A compelling offer with pricing guidance
3. 3 outreach emails (cold, follow-up 1, follow-up 2)
4. A cold call script
5. An agency summary and positioning statement

Return only the JSON object.`,
        },
      ],
    }, { timeout: 120_000 });

    const textContent = response.content
      .filter((block) => block.type === "text")
      .map((block) => (block as { type: "text"; text: string }).text)
      .join("");

    const jsonMatch = extractJsonObject(textContent);
    if (!jsonMatch) {
      console.error("No JSON object found in response:", textContent);
      return NextResponse.json(
        { error: "Failed to parse kit from response" },
        { status: 500 }
      );
    }

    const kit = JSON.parse(jsonMatch);
    return NextResponse.json(kit);
  } catch (err) {
    console.error("Generate kit error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal server error" },
      { status: 500 }
    );
  }
}
