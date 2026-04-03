"use client";

import { useState } from "react";
import MarketSnapshot from "@/components/MarketSnapshot";
import GapAnalysis from "@/components/GapAnalysis";
import YourOffer from "@/components/YourOffer";
import OutreachSequence from "@/components/OutreachSequence";
import AgencySummary from "@/components/AgencySummary";

interface Agency {
  name: string;
  url: string;
  services: string;
  weakness: string;
}

interface Email {
  subject: string;
  body: string;
}

interface Kit {
  gapAnalysis: string;
  offer: string;
  emails: Email[];
  coldCallScript: string;
  summary: string;
}

type AppState = "idle" | "searching" | "generating" | "done" | "error";

function Spinner() {
  return (
    <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
  );
}

function LoadingStep({
  step,
  title,
  description,
}: {
  step: number;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center py-16 text-center">
      <div className="relative mb-6 w-16 h-16">
        <div className="absolute inset-0 rounded-full border-2 border-zinc-800 flex items-center justify-center">
          <span className="text-zinc-400 font-bold text-lg">{step}</span>
        </div>
        <div className="absolute inset-0 rounded-full border-2 border-t-violet-500 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
      </div>
      <h3 className="text-lg font-semibold text-zinc-100 mb-2">{title}</h3>
      <p className="text-zinc-500 max-w-sm text-sm leading-relaxed">{description}</p>
    </div>
  );
}

function StepBadge({ step, label, active, done }: { step: number; label: string; active: boolean; done: boolean }) {
  return (
    <div className={`flex items-center gap-2 text-sm ${active ? "text-violet-400" : done ? "text-emerald-400" : "text-zinc-600"}`}>
      <div className={`w-5 h-5 rounded-full border flex items-center justify-center text-xs font-bold ${
        active ? "border-violet-500 bg-violet-500/10" : done ? "border-emerald-500 bg-emerald-500/10" : "border-zinc-700"
      }`}>
        {done ? "✓" : step}
      </div>
      <span className="hidden sm:inline">{label}</span>
    </div>
  );
}

export default function Home() {
  const [niche, setNiche] = useState("");
  const [appState, setAppState] = useState<AppState>("idle");
  const [agencies, setAgencies] = useState<Agency[]>([]);
  const [kit, setKit] = useState<Kit | null>(null);
  const [error, setError] = useState("");

  const isLoading = appState === "searching" || appState === "generating";

  const handleGenerate = async () => {
    if (!niche.trim() || isLoading) return;

    setError("");
    setAgencies([]);
    setKit(null);
    setAppState("searching");

    try {
      const res1 = await fetch("/api/search-agencies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ niche: niche.trim() }),
      });

      if (!res1.ok) {
        const body = await res1.json().catch(() => ({}));
        throw new Error(body.error || "Failed to search agencies");
      }

      const { agencies: foundAgencies } = await res1.json();
      setAgencies(foundAgencies);
      setAppState("generating");

      const res2 = await fetch("/api/generate-kit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ niche: niche.trim(), agencies: foundAgencies }),
      });

      if (!res2.ok) {
        const body = await res2.json().catch(() => ({}));
        throw new Error(body.error || "Failed to generate kit");
      }

      const kitData = await res2.json();
      setKit(kitData);
      setAppState("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setAppState("error");
    }
  };

  return (
    <main className="min-h-screen bg-zinc-950">
      {/* Top nav */}
      <header className="sticky top-0 z-20 border-b border-zinc-800/40 bg-zinc-950/90 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-md bg-violet-600 flex items-center justify-center shrink-0">
              <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="font-medium text-zinc-200 text-sm tracking-tight">Agency Launch Kit</span>
          </div>

          {appState !== "idle" && appState !== "error" && (
            <div className="flex items-center gap-3">
              <StepBadge step={1} label="Market Research" active={appState === "searching"} done={agencies.length > 0} />
              <div className="w-6 h-px bg-zinc-800" />
              <StepBadge step={2} label="Kit Generation" active={appState === "generating"} done={appState === "done"} />
            </div>
          )}
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        {/* Hero */}
        <div className="relative pt-20 pb-16 text-center">
          {/* Subtle background glow — restrained */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(109,40,217,0.07)_0%,transparent_100%)]" />

          <h1 className="relative text-5xl sm:text-6xl font-bold tracking-tight text-zinc-50 leading-[1.08] mb-5 max-w-2xl mx-auto">
            Build a Client Acquisition System for Any Niche
          </h1>

          <p className="relative text-zinc-500 text-base sm:text-lg max-w-sm mx-auto leading-relaxed mb-12">
            Enter a niche and get market research, competitive gaps, a positioned offer, and outreach assets — ready in minutes.
          </p>

          {/* Action panel */}
          <div className="relative max-w-xl mx-auto">
            <div className="bg-zinc-900/60 border border-zinc-800/70 rounded-2xl p-4 sm:p-5 shadow-xl shadow-black/30">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={niche}
                  onChange={(e) => setNiche(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
                  placeholder="Enter a niche (e.g. kitchen remodelers in Austin)"
                  disabled={isLoading}
                  className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600/40 transition-all disabled:opacity-50"
                />
                <button
                  onClick={handleGenerate}
                  disabled={!niche.trim() || isLoading}
                  className="sm:shrink-0 px-5 py-3 bg-violet-600 hover:bg-violet-500 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <Spinner />
                      <span>Working…</span>
                    </>
                  ) : (
                    "Build My Launch Kit"
                  )}
                </button>
              </div>

              {(appState === "idle" || appState === "error") && (
                <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 mt-4 pt-4 border-t border-zinc-800/60">
                  {[
                    "Competitor research from the market",
                    "Offer positioning for the niche",
                    "Outreach assets you can actually use",
                    "Gap analysis and entry angle",
                  ].map((f) => (
                    <span key={f} className="flex items-center gap-1.5 text-[11px] text-zinc-600">
                      <span className="w-1 h-1 rounded-full bg-violet-500/70 shrink-0" />
                      {f}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Step 1: Searching */}
        {appState === "searching" && (
          <LoadingStep
            step={1}
            title="Searching the web for real agencies…"
            description="Claude is scanning the internet for real agencies in your niche — finding their URLs, services, and weaknesses."
          />
        )}

        {/* Market Snapshot — shown once agencies are ready */}
        {agencies.length > 0 && (
          <MarketSnapshot agencies={agencies} />
        )}

        {/* Step 2: Generating */}
        {appState === "generating" && (
          <LoadingStep
            step={2}
            title="Building your complete launch kit…"
            description="Analyzing the competitive landscape and crafting your gap analysis, offer, outreach emails, and cold call script."
          />
        )}

        {/* Full kit — shown once done */}
        {kit && appState === "done" && (
          <>
            <GapAnalysis content={kit.gapAnalysis} />
            <YourOffer initialOffer={kit.offer} />
            <OutreachSequence emails={kit.emails} coldCallScript={kit.coldCallScript} />
            <AgencySummary content={kit.summary} />

            <div className="mt-8 text-center">
              <button
                onClick={() => {
                  setAppState("idle");
                  setAgencies([]);
                  setKit(null);
                  setNiche("");
                }}
                className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors underline underline-offset-4"
              >
                Start over with a different niche
              </button>
            </div>
          </>
        )}

        {/* Error */}
        {appState === "error" && (
          <div className="mt-4 p-4 bg-red-950/40 border border-red-800/60 rounded-xl text-red-400 text-sm">
            <strong className="font-semibold">Error:</strong> {error}
          </div>
        )}
      </div>
    </main>
  );
}
