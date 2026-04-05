import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
  maxRetries: 3,
});

async function withRetryOn429<T>(fn: () => Promise<T>, retries = 3): Promise<T> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      const e = err as Record<string, unknown>;
      const status = typeof e?.status === "number" ? e.status : (e?.error as Record<string, unknown>)?.status;
      const isRateLimit = status === 429 || (e?.error as Record<string, unknown>)?.type === "rate_limit_error" || String(e?.type) === "rate_limit_error";
      // #region agent log
      fetch('http://127.0.0.1:7638/ingest/7ab2329d-ec5e-41b2-a6b1-865725f36347',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'9ed6a2'},body:JSON.stringify({sessionId:'9ed6a2',location:'generate-kit/route.ts:retry-check',message:'retry check',data:{attempt,status,isRateLimit,errType:String(e?.type)},hypothesisId:'H-A',runId:'post-fix',timestamp:Date.now()})}).catch(()=>{});
      // #endregion
      if (isRateLimit && attempt < retries) {
        const retryAfterMs = (() => { try { const h = (e?.headers as {get:(k:string)=>string|null}|undefined); const v = h?.get?.("retry-after"); return v ? parseInt(v) * 1000 : 15000; } catch { return 15000; } })();
        await new Promise(r => setTimeout(r, retryAfterMs));
        continue;
      }
      throw err;
    }
  }
  throw new Error("Unreachable");
}

interface Agency {
  name: string;
  url: string;
  services: string;
  weakness: string;
}

const KIT_TOOL: Anthropic.Tool = {
  name: "create_agency_kit",
  description: "Generate a complete paid traffic agency launch kit based on niche and competitor research.",
  input_schema: {
    type: "object" as const,
    properties: {
      gapAnalysis: {
        type: "string",
        description: "3-5 paragraphs on the paid traffic market gap: which competitors lack guarantees, have unqualified leads or opaque pricing, and the most defensible positioning angle for a new paid-traffic-only entrant.",
      },
      offer: {
        type: "string",
        description: "Paid traffic offer with labeled sections: OUTCOME PROMISE, CHANNELS, PRICING MODEL, GUARANTEE, IDEAL CLIENT.",
      },
      emails: {
        type: "array",
        items: {
          type: "object",
          properties: {
            subject: { type: "string" },
            body: { type: "string" },
          },
          required: ["subject", "body"],
        },
        description: "3 outreach emails: cold, follow-up 1, follow-up 2.",
      },
      coldCallScript: {
        type: "string",
        description: "Full cold call script with labeled sections: OPENING, DISCOVERY, PITCH, OBJECTIONS, CLOSE.",
      },
      summary: {
        type: "string",
        description: "2-3 paragraphs on agency positioning, ideal client, go-to-market approach.",
      },
    },
    required: ["gapAnalysis", "offer", "emails", "coldCallScript", "summary"],
  },
};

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

    const response = await withRetryOn429(() => client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 8192,
      tools: [KIT_TOOL],
      tool_choice: { type: "tool", name: "create_agency_kit" },
      system: `You are a paid traffic agency consultant building client acquisition offers for agencies running Facebook Ads, Google Ads, and PPC. All outputs are paid-traffic-only — no SEO, organic, or content.

Every output must follow these rules:
- OUTCOME: Quantified leads, appointments, or revenue per month. State qualification level (pre-qualified, appointment-ready, etc.).
- PRICING: Performance-based or retainer + performance bonus. Include real dollar ranges.
- GUARANTEE: Explicit risk-reversal with exact language. Rate its strength.
- POSITIONING: Beat competitors on measurability and lowest risk.`,
      messages: [
        {
          role: "user",
          content: `Build a complete paid traffic agency launch kit for this niche: "${niche}"

Here are the real paid traffic competitors I found:
${agenciesSummary}

STRICT REQUIREMENTS:
- Every output must be focused exclusively on paid traffic (Facebook Ads, Google Ads, PPC)
- The offer must include a specific outcome (leads or appointments per month with a number)
- The offer must include performance-based or risk-aligned pricing
- The offer must include a strong guarantee or risk-reversal
- Discard anything related to SEO, organic, content, or branding

Based on competitor weaknesses in the paid traffic space, create:
1. A gap analysis of the paid traffic market opportunity
2. A paid traffic offer with outcome promise, pricing model, and guarantee
3. 3 outreach emails (cold, follow-up 1, follow-up 2) — all outcome and guarantee focused
4. A cold call script designed for paid traffic prospecting
5. An agency positioning summary for a paid-traffic-only agency`,
        },
      ],
    }, { timeout: 180_000, maxRetries: 0 }));

    const toolUseBlock = response.content.find((block) => block.type === "tool_use");
    if (!toolUseBlock || toolUseBlock.type !== "tool_use") {
      console.error("No tool_use block in response:", response.content);
      return NextResponse.json(
        { error: "Failed to generate kit from response" },
        { status: 500 }
      );
    }

    // #region agent log
    fetch('http://127.0.0.1:7638/ingest/7ab2329d-ec5e-41b2-a6b1-865725f36347',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'9ed6a2'},body:JSON.stringify({sessionId:'9ed6a2',location:'generate-kit/route.ts:success',message:'tool_use success',data:{hasGapAnalysis:!!(toolUseBlock.input as Record<string,unknown>)?.gapAnalysis},hypothesisId:'H-B',runId:'post-fix',timestamp:Date.now()})}).catch(()=>{});
    // #endregion

    return NextResponse.json(toolUseBlock.input);
  } catch (err) {
    console.error("Generate kit error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal server error" },
      { status: 500 }
    );
  }
}
