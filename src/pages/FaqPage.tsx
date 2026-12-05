import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { FaqAccordion } from '../components/common/FaqAccordion';
import { AUREVIA_FAQS } from '../data/faqData';
import { PageShell, RevealBlock, SectionEyebrow } from '../components/motion/MotionPrimitives';
import { SEOHead } from '../components/common/SEOHead';

export function FaqPage() {
  const [category, setCategory] = useState<string>('All');
  const [query, setQuery] = useState('');

  const categories = [
    'All',
    'Acquisitions & Pricing',
    'Architecture & Engineering',
    'Sustainability',
    'Advisory & Visits',
  ];

  const filteredFaqs = useMemo(() => {
    return AUREVIA_FAQS.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          item.question.toLowerCase().includes(q) ||
          item.answer.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [category, query]);

  return (
    <PageShell>
      <SEOHead
        title="Frequently Asked Questions (FAQ)"
        description="Answers on AUREVIA carpet area transparency, structural engineering, sustainability standards, EMI/stamp duty tools, and private site visits."
        canonicalPath="/faq"
      />

      {/* Header */}
      <section className="border-b border-[#F5F1E8]/10 bg-[#101216] pb-14 pt-36">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-8 lg:px-12">
          <RevealBlock>
            <SectionEyebrow label="Client Knowledge Base" />
            <h1 className="mt-4 font-serif text-5xl font-normal text-[#F5F1E8] sm:text-6xl">
              Frequently Asked Questions
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#A5A5A5]">
              Clear answers regarding AUREVIA’s architectural specifications, illustrative pricing
              transparency, sustainability engineering, and private advisory process.
            </p>

            {/* Search & Category Controls */}
            <div className="mt-8 flex flex-col gap-5">
              <div className="relative max-w-md">
                <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-[#A5A5A5]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search questions (e.g. Carpet Area, EMI, RERA, Acoustic)..."
                  className="w-full border border-[#F5F1E8]/15 bg-[#191D24] py-3 pl-10 pr-4 text-xs text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`border px-4 py-2 text-[11px] uppercase tracking-[0.18em] transition-colors ${
                      category === cat
                        ? 'border-[#C8A96E] bg-[#C8A96E] text-[#101216]'
                        : 'border-[#F5F1E8]/15 text-[#A5A5A5] hover:border-[#C8A96E]/50 hover:text-[#F5F1E8]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Accordion */}
      <section className="bg-[#14171D] py-16 lg:py-24">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-8 lg:px-12">
          {filteredFaqs.length === 0 ? (
            <div className="border border-[#F5F1E8]/10 bg-[#101216] p-12 text-center">
              <p className="font-serif text-3xl text-[#F5F1E8]">No Matching Questions Found</p>
              <p className="mt-2 text-sm text-[#A5A5A5]">
                Clear the search keyword or reach our advisory desk directly.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategory('All');
                }}
                className="mt-6 border border-[#C8A96E] px-5 py-2.5 text-xs uppercase tracking-[0.2em] text-[#C8A96E]"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <FaqAccordion items={filteredFaqs} />
          )}

          {/* Bottom Advisory Banner */}
          <div className="mt-14 flex flex-col items-start justify-between gap-6 border border-[#C8A96E]/30 bg-[#101216] p-8 sm:flex-row sm:items-center sm:p-10">
            <div>
              <span className="text-[10px] uppercase tracking-[0.24em] text-[#C8A96E]">
                Private Consultation
              </span>
              <h2 className="mt-1 font-serif text-3xl text-[#F5F1E8]">
                Have a Project-Specific Question?
              </h2>
              <p className="mt-2 text-sm text-[#A5A5A5]">
                Speak with an AUREVIA Relationship Director or explore our EMI &amp; Stamp Duty
                calculators.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/tools"
                className="border border-[#F5F1E8]/25 px-5 py-3 text-xs uppercase tracking-[0.2em] text-[#F5F1E8] hover:border-[#C8A96E]"
              >
                Calculators
              </Link>
              <Link
                to="/enquire"
                className="inline-flex items-center gap-2 bg-[#C8A96E] px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#101216] hover:bg-[#DEC493]"
              >
                <span>Enquire Now</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
