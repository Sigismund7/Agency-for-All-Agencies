export default function GapAnalysis({ content }: { content: string }) {
  const paragraphs = content.split(/\n+/).filter((p) => p.trim());

  return (
    <section className="mb-10">
      <div className="flex items-center gap-3 mb-6">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
          <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <div>
          <h2 className="text-xl font-bold text-zinc-50">Gap Analysis</h2>
          <p className="text-sm text-zinc-500">Market opportunity identified from competitor weaknesses</p>
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
        <div className="border-l-2 border-emerald-500/40 pl-5 space-y-4">
          {paragraphs.map((para, i) => (
            <p key={i} className="text-zinc-300 leading-relaxed">
              {para}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
