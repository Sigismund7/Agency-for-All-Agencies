export default function AgencySummary({ content }: { content: string }) {
  const paragraphs = content.split(/\n+/).filter((p) => p.trim());

  return (
    <section className="mb-10">
      <div className="flex items-center gap-3 mb-6">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-violet-500/10 border border-violet-500/20">
          <svg className="w-4 h-4 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        </div>
        <div>
          <h2 className="text-xl font-bold text-zinc-50">Agency Summary</h2>
          <p className="text-sm text-zinc-500">Your positioning and go-to-market strategy</p>
        </div>
      </div>

      <div className="relative bg-zinc-900 border border-zinc-800 rounded-xl p-6 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 via-transparent to-indigo-500/5 pointer-events-none" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-violet-500/40 to-transparent" />

        <div className="relative space-y-4">
          {paragraphs.map((para, i) => (
            <p key={i} className="text-zinc-300 leading-relaxed">
              {para}
            </p>
          ))}
        </div>

        <div className="relative mt-6 pt-6 border-t border-zinc-800 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
          <span className="text-xs text-zinc-500 font-medium">Generated with Anthropic Claude + Live Web Search</span>
        </div>
      </div>
    </section>
  );
}
