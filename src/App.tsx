import { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import AgeCalculatorTool, {
  type AgeCalcPrefill,
} from './components/AgeCalculatorTool';
import DobWindowTool from './components/DobWindowTool';
import ExamMatcherTool from './components/ExamMatcherTool';
import LegalModal, { type LegalModalType } from './components/LegalModal';
import SeoGuideSection from './components/SeoGuideSection';
import TypingTestTool from './components/TypingTestTool';
import { PARTNER_TOOLS } from './data/exams2027';
import {
  BASE_SITE_URL,
  TOOL_ORDER,
  TOOL_SEO_MAP,
  getCanonicalUrlForTool,
  type ToolSlug,
} from './data/seoContent';

function parseToolFromLocation(): { slug: ToolSlug; hasQueryParam: boolean } {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('tool');
  if (raw && TOOL_ORDER.includes(raw as ToolSlug)) {
    return { slug: raw as ToolSlug, hasQueryParam: true };
  }
  return { slug: 'age-calculator', hasQueryParam: false };
}

function updateHeadMetaAndJsonLd(slug: ToolSlug, hasQueryParam: boolean) {
  const cfg = TOOL_SEO_MAP[slug];
  const canonicalUrl = getCanonicalUrlForTool(slug, hasQueryParam);

  document.title = cfg.metaTitle;

  const setMeta = (selector: string, content: string) => {
    const el = document.querySelector(selector);
    if (el) {
      el.setAttribute('content', content);
    }
  };

  setMeta('meta[name="description"]', cfg.metaDescription);
  setMeta('meta[property="og:title"]', cfg.metaTitle);
  setMeta('meta[property="og:description"]', cfg.metaDescription);
  setMeta('meta[property="og:url"]', canonicalUrl);
  setMeta('meta[name="twitter:title"]', cfg.metaTitle);
  setMeta('meta[name="twitter:description"]', cfg.metaDescription);

  let canonicalLink = document.querySelector('link[rel="canonical"]');
  if (!canonicalLink) {
    canonicalLink = document.createElement('link');
    canonicalLink.setAttribute('rel', 'canonical');
    document.head.appendChild(canonicalLink);
  }
  canonicalLink.setAttribute('href', canonicalUrl);

  // Sync WebApplication JSON-LD
  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'ExamAge2027Kit',
    url: BASE_SITE_URL,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'All',
    description: cfg.metaDescription,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'INR',
    },
  };

  let appScript = document.getElementById('ld-webapp') as HTMLScriptElement | null;
  if (!appScript) {
    appScript = document.createElement('script');
    appScript.id = 'ld-webapp';
    appScript.type = 'application/ld+json';
    document.head.appendChild(appScript);
  }
  appScript.textContent = JSON.stringify(appSchema);

  // Sync FAQPage JSON-LD for active tool
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: cfg.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  let faqScript = document.getElementById('ld-faqpage') as HTMLScriptElement | null;
  if (!faqScript) {
    faqScript = document.createElement('script');
    faqScript.id = 'ld-faqpage';
    faqScript.type = 'application/ld+json';
    document.head.appendChild(faqScript);
  }
  faqScript.textContent = JSON.stringify(faqSchema);
}

function BrandLogo() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="28"
      height="28"
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="48" height="48" rx="10" fill="#0F172A" />
      <rect x="8" y="12" width="32" height="28" rx="4" fill="#FFFFFF" />
      <path
        d="M8 16C8 13.7909 9.79086 12 12 12H36C38.2091 12 40 13.7909 40 16V20H8V16Z"
        fill="#047857"
      />
      <rect x="15" y="8" width="4" height="8" rx="2" fill="#34D399" />
      <rect x="29" y="8" width="4" height="8" rx="2" fill="#34D399" />
      <path
        d="M17.5 29.5L22 34L31.5 24.5"
        stroke="#047857"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function App() {
  const [routeState, setRouteState] = useState<{
    slug: ToolSlug;
    hasQueryParam: boolean;
  }>(() => parseToolFromLocation());
  const [agePrefill, setAgePrefill] = useState<AgeCalcPrefill | null>(null);
  const [prefillKey, setPrefillKey] = useState<number>(0);
  const [legalModal, setLegalModal] = useState<LegalModalType>(null);

  const activeConfig = TOOL_SEO_MAP[routeState.slug];

  useEffect(() => {
    updateHeadMetaAndJsonLd(routeState.slug, routeState.hasQueryParam);
  }, [routeState.slug, routeState.hasQueryParam]);

  useEffect(() => {
    const onPopState = () => {
      setRouteState(parseToolFromLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateToTool = (slug: ToolSlug, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
    }
    const url = `?tool=${slug}`;
    if (window.location.search !== url) {
      window.history.pushState({ tool: slug }, '', url);
    }
    setRouteState({ slug, hasQueryParam: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInspectExamInAgeCalc = (prefill: AgeCalcPrefill) => {
    setAgePrefill(prefill);
    setPrefillKey((k) => k + 1);
    navigateToTool('age-calculator');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: Single row, 3 zones (Brand — 4 Nav Links — 1 Primary Action) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Brand mark + single-line wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              window.history.pushState({}, '', '/');
              setRouteState({ slug: 'age-calculator', hasQueryParam: false });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2.5 text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            <BrandLogo />
            <span>ExamAge2027Kit</span>
          </a>

          {/* Zone 2: 4 clean single-line text nav links (Desktop) */}
          <nav
            aria-label="Primary exam tools"
            className="hidden md:flex items-center gap-6"
          >
            {TOOL_ORDER.map((slug) => {
              const isActive = routeState.slug === slug;
              return (
                <a
                  key={slug}
                  href={`?tool=${slug}`}
                  onClick={(e) => navigateToTool(slug, e)}
                  className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'text-emerald-800'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {TOOL_SEO_MAP[slug].navLabel}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-[17px] h-0.5 bg-emerald-700"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <a
            href="https://studentexamkit.examphotokit.workers.dev/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 bg-slate-900 hover:bg-emerald-800 text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Photo Resizer
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </header>

      {/* Mobile Single-Tap Tool Switcher (scrolls horizontally, non-sticky to respect 15% mobile cap) */}
      <nav
        aria-label="Switch 2027 exam tool"
        className="md:hidden bg-white border-b border-slate-200 overflow-x-auto no-scrollbar"
      >
        <div className="px-3 py-2 flex items-center gap-1.5 min-w-max">
          {TOOL_ORDER.map((slug) => {
            const isActive = routeState.slug === slug;
            return (
              <a
                key={slug}
                href={`?tool=${slug}`}
                onClick={(e) => navigateToTool(slug, e)}
                aria-current={isActive ? 'page' : undefined}
                className={`min-h-[40px] px-3.5 inline-flex items-center text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-emerald-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {TOOL_SEO_MAP[slug].navLabel}
              </a>
            );
          })}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-10">
        {/* Top hidden ad slot (ready for activation without layout shift) */}
        <div id="ad-slot-top-banner" className="hidden" aria-hidden="true" />

        {/* Focused Tool Header */}
        <div className="mb-7 sm:mb-8 max-w-3xl">
          <p className="text-xs text-slate-500">
            2027 Indian Govt Exams · 100% Browser-Local Math · Free
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1.5 [text-wrap:balance]">
            {activeConfig.h1}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
            {activeConfig.subtitle}
          </p>
        </div>

        {/* Active Tool View */}
        {routeState.slug === 'age-calculator' && (
          <AgeCalculatorTool
            key={prefillKey}
            prefill={agePrefill}
            onClearPrefill={() => setAgePrefill(null)}
          />
        )}
        {routeState.slug === 'dob-window' && <DobWindowTool />}
        {routeState.slug === 'exam-matcher' && (
          <ExamMatcherTool onInspectInAgeCalc={handleInspectExamInAgeCalc} />
        )}
        {routeState.slug === 'typing-test' && <TypingTestTool />}

        {/* Mid hidden ad slot */}
        <div id="ad-slot-below-tool" className="hidden" aria-hidden="true" />

        {/* Tool-Specific 250-word Guide & Collapsible FAQ */}
        <SeoGuideSection config={activeConfig} />
      </main>

      {/* Crawler-Friendly Footer */}
      <footer className="mt-14 bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-8 border-b border-slate-100">
            {/* Brand summary */}
            <div className="lg:col-span-4 space-y-2.5">
              <div className="inline-flex items-center gap-2 text-base font-bold text-slate-900">
                <BrandLogo />
                <span>ExamAge2027Kit</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-xs">
                2027 Govt Exam Age Limit, OBC/SC/ST Relaxation &amp; Reverse DOB Calculator. All date checks execute locally in your browser.
              </p>
            </div>

            {/* 4 Tool Links (Real <a> tags for crawlers) */}
            <div className="lg:col-span-3 space-y-2.5">
              <h3 className="text-xs font-semibold text-slate-900">
                2027 Exam Tools
              </h3>
              <ul className="space-y-2 text-sm text-slate-600">
                {TOOL_ORDER.map((slug) => (
                  <li key={slug}>
                    <a
                      href={`?tool=${slug}`}
                      onClick={(e) => navigateToTool(slug, e)}
                      className="hover:text-emerald-800 transition-colors"
                    >
                      {TOOL_SEO_MAP[slug].shortTitle}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Partner Free Exam Tools */}
            <div className="lg:col-span-3 space-y-2.5">
              <h3 className="text-xs font-semibold text-slate-900">
                Partner Free Exam Tools
              </h3>
              <ul className="space-y-2.5 text-sm">
                {PARTNER_TOOLS.map((tool) => (
                  <li key={tool.name}>
                    <a
                      href={tool.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-1 font-medium text-slate-800 hover:text-emerald-800 transition-colors"
                    >
                      {tool.name}
                      <ExternalLink
                        className="w-3 h-3 text-slate-400 group-hover:text-emerald-700"
                        aria-hidden="true"
                      />
                    </a>
                    <p className="text-xs text-slate-500 mt-0.5 leading-snug">
                      {tool.description}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Legal / Info */}
            <div className="lg:col-span-2 space-y-2.5">
              <h3 className="text-xs font-semibold text-slate-900">
                Information
              </h3>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>
                  <button
                    type="button"
                    onClick={() => setLegalModal('about')}
                    className="hover:text-emerald-800 transition-colors cursor-pointer"
                  >
                    About Us
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setLegalModal('privacy')}
                    className="hover:text-emerald-800 transition-colors cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setLegalModal('contact')}
                    className="hover:text-emerald-800 transition-colors cursor-pointer"
                  >
                    Contact Us
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500">
            <p>© 2027 ExamAge2027Kit. All calculations run locally in your browser.</p>
            <p>
              Support:{' '}
              <a
                href="mailto:support@examage2027kit.in"
                className="text-slate-700 hover:text-emerald-800 transition-colors"
              >
                support@examage2027kit.in
              </a>
            </p>
          </div>
        </div>
      </footer>

      <LegalModal modalType={legalModal} onClose={() => setLegalModal(null)} />
    </div>
  );
}
