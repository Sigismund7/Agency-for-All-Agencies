"use client";

import { useState } from "react";

interface Email {
  subject: string;
  body: string;
}

interface Props {
  emails: Email[];
  coldCallScript: string;
}

type TabId = "email-0" | "email-1" | "email-2" | "call";
const EMAIL_LABELS = ["Cold Email", "Follow-up 1", "Follow-up 2"];
const EMAIL_IDS: TabId[] = ["email-0", "email-1", "email-2"];

export default function OutreachSequence({ emails, coldCallScript }: Props) {
  const [activeTab, setActiveTab] = useState<TabId>("email-0");
  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const tabs: { id: TabId; label: string }[] = [
    ...emails.map((_, i) => ({ id: EMAIL_IDS[i], label: EMAIL_LABELS[i] || `Email ${i + 1}` })),
    { id: "call", label: "Cold Call Script" },
  ];

  const scriptSections = coldCallScript
    .split(/\n{2,}/)
    .filter((s) => s.trim());

  return (
    <section className="mb-10">
      <div className="flex items-center gap-3 mb-6">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-orange-500/10 border border-orange-500/20">
          <svg className="w-4 h-4 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
        <div>
          <h2 className="text-xl font-bold text-zinc-50">Outreach Sequence</h2>
          <p className="text-sm text-zinc-500">3 emails + cold call script ready to deploy</p>
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
        {/* Tabs */}
        <div className="flex border-b border-zinc-800 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-px ${
                activeTab === tab.id
                  ? "border-orange-500 text-orange-400 bg-orange-500/5"
                  : "border-transparent text-zinc-500 hover:text-zinc-300"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Email panels */}
        {emails.map((email, i) => {
          const id = EMAIL_IDS[i];
          if (activeTab !== id) return null;
          const copyText = `Subject: ${email.subject}\n\n${email.body}`;
          return (
            <div key={id} className="p-6">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Subject</span>
                  <p className="text-zinc-100 font-semibold mt-0.5">{email.subject}</p>
                </div>
                <button
                  onClick={() => handleCopy(copyText, id)}
                  className="shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-700 transition-colors"
                >
                  {copied === id ? "✓ Copied" : "Copy"}
                </button>
              </div>
              <div className="border-t border-zinc-800 pt-4">
                <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Body</span>
                <div className="mt-2 space-y-3">
                  {email.body.split(/\n+/).filter(Boolean).map((para, j) => (
                    <p key={j} className="text-zinc-300 leading-relaxed text-sm">
                      {para}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          );
        })}

        {/* Cold call panel */}
        {activeTab === "call" && (
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Script</span>
              <button
                onClick={() => handleCopy(coldCallScript, "call")}
                className="text-xs font-medium px-3 py-1.5 rounded-lg bg-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-700 transition-colors"
              >
                {copied === "call" ? "✓ Copied" : "Copy"}
              </button>
            </div>
            <div className="space-y-4">
              {scriptSections.map((section, i) => {
                const lines = section.split("\n");
                const header = lines[0].trim();
                const body = lines.slice(1).join("\n").trim();
                const isHeader = header.endsWith(":") || header.includes(":");
                return (
                  <div key={i} className={isHeader && body ? "space-y-1" : ""}>
                    {isHeader && body ? (
                      <>
                        <p className="text-xs font-bold text-orange-400/80 uppercase tracking-widest">{header}</p>
                        <div className="bg-zinc-800/50 rounded-lg p-3 border border-zinc-800">
                          {body.split("\n").filter(Boolean).map((line, j) => (
                            <p key={j} className="text-zinc-300 text-sm leading-relaxed">{line}</p>
                          ))}
                        </div>
                      </>
                    ) : (
                      <div className="bg-zinc-800/50 rounded-lg p-3 border border-zinc-800">
                        {section.split("\n").filter(Boolean).map((line, j) => (
                          <p key={j} className="text-zinc-300 text-sm leading-relaxed">{line}</p>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
