import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { ToolSeoConfig } from '../data/seoContent';

interface SeoGuideSectionProps {
  config: ToolSeoConfig;
}

export default function SeoGuideSection({ config }: SeoGuideSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="mt-12 pt-10 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
      {/* 250-word official age calculation & relaxation guide */}
      <article className="lg:col-span-7 space-y-4">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
          {config.guideHeading}
        </h2>
        <div className="space-y-3.5 text-sm sm:text-[15px] leading-relaxed text-slate-600 max-w-[68ch]">
          {config.guideParagraphs.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>
      </article>

      {/* Collapsible FAQ Accordion (synced with FAQPage JSON-LD) */}
      <section
        aria-label="Frequently asked questions"
        className="lg:col-span-5 space-y-4"
      >
        <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
          Frequently Asked Questions
        </h2>
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden">
          {config.faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={idx}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-4 sm:px-5 py-4 text-left flex items-start justify-between gap-3 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <span className="text-sm font-semibold text-slate-900 leading-snug">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 mt-0.5 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-emerald-700' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="px-4 sm:px-5 pb-4 text-sm leading-relaxed text-slate-600">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
