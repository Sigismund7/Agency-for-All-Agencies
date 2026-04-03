interface Agency {
  name: string;
  url: string;
  services: string;
  weakness: string;
}

export default function MarketSnapshot({ agencies }: { agencies: Agency[] }) {
  return (
    <section className="mb-10">
      <div className="flex items-center gap-3 mb-6">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-sky-500/10 border border-sky-500/20">
          <svg className="w-4 h-4 text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
          </svg>
        </div>
        <div>
          <h2 className="text-xl font-bold text-zinc-50">Market Snapshot</h2>
          <p className="text-sm text-zinc-500">{agencies.length} real agencies found in your niche</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {agencies.map((agency, i) => (
          <div
            key={i}
            className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 hover:border-zinc-700 transition-colors"
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <h3 className="font-semibold text-zinc-100 leading-snug">{agency.name}</h3>
                <a
                  href={agency.url.startsWith("http") ? agency.url : `https://${agency.url}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-sky-400 hover:text-sky-300 transition-colors break-all"
                >
                  {agency.url}
                </a>
              </div>
              <span className="shrink-0 text-xs font-medium bg-zinc-800 text-zinc-400 px-2 py-1 rounded-md">
                #{i + 1}
              </span>
            </div>

            <div className="space-y-2">
              <div>
                <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Services</span>
                <p className="text-sm text-zinc-300 mt-0.5">{agency.services}</p>
              </div>
              <div className="pt-2 border-t border-zinc-800">
                <span className="text-xs font-medium text-amber-500/80 uppercase tracking-wider">Gap / Weakness</span>
                <p className="text-sm text-zinc-400 mt-0.5">{agency.weakness}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
