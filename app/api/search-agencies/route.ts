import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { jsonrepair } from "jsonrepair";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
  maxRetries: 3,
});

const CACHE_TTL_MS = 10 * 60 * 1000;

interface CacheEntry {
  data: unknown;
  expiresAt: number;
}

const agencyCache = new Map<string, CacheEntry>();

async function withRetryOn429<T>(fn: () => Promise<T>, retries = 3): Promise<T> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      const e = err as Record<string, unknown>;
      const status = typeof e?.status === "number" ? e.status : (e?.error as Record<string, unknown>)?.status;
      const isRateLimit = status === 429 || (e?.error as Record<string, unknown>)?.type === "rate_limit_error" || String(e?.type) === "rate_limit_error";
      // #region agent log
      fetch('http://127.0.0.1:7638/ingest/7ab2329d-ec5e-41b2-a6b1-865725f36347',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'9ed6a2'},body:JSON.stringify({sessionId:'9ed6a2',location:'search-agencies/route.ts:retry-check',message:'retry check',data:{attempt,status,isRateLimit,errType:String(e?.type)},hypothesisId:'H-A',runId:'diag',timestamp:Date.now()})}).catch(()=>{});
      // #endregion
      if (isRateLimit && attempt < retries) {
        const retryAfterMs = (() => { try { const h = (e?.headers as {get:(k:string)=>string|null}|undefined); const v = h?.get?.("retry-after"); return v ? parseInt(v) * 1000 : 15000; } catch { return 15000; } })();
        // #region agent log
        fetch('http://127.0.0.1:7638/ingest/7ab2329d-ec5e-41b2-a6b1-865725f36347',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'9ed6a2'},body:JSON.stringify({sessionId:'9ed6a2',location:'search-agencies/route.ts:retrying',message:'waiting to retry',data:{attempt,retryAfterMs},hypothesisId:'H-A',runId:'diag',timestamp:Date.now()})}).catch(()=>{});
        // #endregion
        await new Promise(r => setTimeout(r, retryAfterMs));
        continue;
      }
      throw err;
    }
  }
  throw new Error("Unreachable");
}

export async function POST(req: NextRequest) {
  try {
    const { niche } = await req.json();

    if (!niche?.trim()) {
      return NextResponse.json({ error: "Niche is required" }, { status: 400 });
    }

    const cacheKey = niche.trim().toLowerCase();
    const cached = agencyCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return NextResponse.json({ agencies: cached.data });
    }

    const response = await withRetryOn429(() => client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 4096,
      tools: [{ type: "web_search_20250305", name: "web_search", max_uses: 3 }],
      system: `You are a paid traffic market research expert. Search the web for real, named agencies that run paid advertising (Facebook Ads, Google Ads, PPC, or other paid channels) for businesses in the given niche. Only include agencies whose core service is generating leads, booked appointments, or direct revenue through paid traffic — not SEO, organic social, content marketing, or branding-only agencies.

For each agency, identify:
- Their specific paid traffic services (e.g. Facebook lead gen, Google PPC, appointment setting)
- What measurable outcomes they promise (leads/month, cost-per-lead, appointments)
- Any weaknesses: vague promises, no guarantee, unclear pricing, poor qualification of leads, lack of performance data

After researching, return ONLY a valid JSON array (no markdown, no code fences, no explanation) with this exact structure:
[
  {
    "name": "Real Agency Name",
    "url": "https://actual-website.com",
    "services": "Specific paid traffic services they offer and any outcome promises (e.g. '20 leads/month via Facebook Ads')",
    "weakness": "A specific gap in their paid traffic offer: vague results, no guarantee, unqualified leads, no performance pricing, etc."
  }
]

HARD RULES:
- ONLY include agencies using paid traffic (Facebook Ads, Google Ads, PPC). Discard any SEO or organic-only agency.
- ONLY include agencies where you can identify a lead, appointment, or revenue outcome (even if vague).
- Find 5 to 8 real agencies. Return ONLY the JSON array, nothing else.`,
      messages: [
        {
          role: "user",
          content: `Search the web for real paid traffic agencies (Facebook Ads, Google Ads, PPC) operating in this niche: "${niche}". Only include agencies whose core service is generating leads, booked appointments, or revenue through paid advertising — ignore SEO or organic agencies. Find their actual websites, what paid outcomes they promise, and what weaknesses or gaps exist in their offer. Return the JSON array.`,
        },
      ],
    }, { timeout: 120_000, maxRetries: 0 }));

    const textContent = response.content
      .filter((block) => block.type === "text")
      .map((block) => (block as { type: "text"; text: string }).text)
      .join("");

    let agencies: unknown;
    try {
      agencies = JSON.parse(textContent);
    } catch {
      agencies = JSON.parse(jsonrepair(textContent));
    }
    agencyCache.set(cacheKey, { data: agencies, expiresAt: Date.now() + CACHE_TTL_MS });
    return NextResponse.json({ agencies });
  } catch (err) {
    console.error("Search agencies error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal server error" },
      { status: 500 }
    );
  }
}
