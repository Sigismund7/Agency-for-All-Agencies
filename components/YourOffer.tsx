"use client";

import { useState } from "react";

export default function YourOffer({ initialOffer }: { initialOffer: string }) {
  const [offer, setOffer] = useState(initialOffer);
  const [saved, setSaved] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setOffer(e.target.value);
    setSaved(false);
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <section className="mb-10">
      <div className="flex items-center gap-3 mb-6">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-violet-500/10 border border-violet-500/20">
          <svg className="w-4 h-4 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div>
          <h2 className="text-xl font-bold text-zinc-50">Your Offer</h2>
          <p className="text-sm text-zinc-500">Editable — refine your positioning and pricing</p>
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800 bg-zinc-900/50">
          <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Offer Statement</span>
          <button
            onClick={handleSave}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-all ${
              saved
                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                : "bg-violet-600/20 text-violet-400 border border-violet-500/30 hover:bg-violet-600/30"
            }`}
          >
            {saved ? "✓ Saved" : "Save"}
          </button>
        </div>
        <textarea
          value={offer}
          onChange={handleChange}
          rows={10}
          className="w-full bg-transparent px-5 py-4 text-zinc-300 leading-relaxed resize-none focus:outline-none font-mono text-sm"
          spellCheck={false}
        />
      </div>
    </section>
  );
}
