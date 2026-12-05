import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Clock, X } from 'lucide-react';
import { BLOG_ARTICLES } from '../data/seedData';
import type { BlogArticle } from '../types';
import {
  PageShell,
  RevealBlock,
  SectionEyebrow,
} from '../components/motion/MotionPrimitives';
import { EASE_LUXURY } from '../components/motion/constants';
import { SEOHead } from '../components/common/SEOHead';

export function InsightsPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeArticle, setActiveArticle] = useState<BlogArticle | null>(null);

  const categories = ['All', 'Architecture', 'Sustainability', 'Market Intelligence', 'Craftsmanship'];
  const filtered =
    selectedCategory === 'All'
      ? BLOG_ARTICLES
      : BLOG_ARTICLES.filter((a) => a.category === selectedCategory);

  return (
    <PageShell>
      <SEOHead
        title="Insights & Architectural Journal"
        description="Essays and perspectives on luxury coastal architecture, sustainable urbanism, materiality, and prime Indian real estate."
        canonicalPath="/insights"
      />

      <section className="border-b border-[#F5F1E8]/10 bg-[#101216] pb-16 pt-36">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <RevealBlock>
            <SectionEyebrow label="Editorial Journal" />
            <h1 className="mt-4 font-serif text-5xl text-[#F5F1E8] sm:text-6xl">
              Architectural Insights
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#A5A5A5]">
              Perspectives from AUREVIA’s design directors, structural engineers, and advisory
              practice. (Sample editorial articles for demonstration.)
            </p>

            <div className="mt-8 flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`border px-4 py-2 text-[11px] uppercase tracking-[0.2em] transition-colors ${
                    selectedCategory === cat
                      ? 'border-[#C8A96E] bg-[#C8A96E] text-[#101216]'
                      : 'border-[#F5F1E8]/15 text-[#A5A5A5] hover:border-[#C8A96E]/50 hover:text-[#F5F1E8]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </RevealBlock>
        </div>
      </section>

      <section className="bg-[#14171D] py-20 lg:py-28">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {filtered.map((article, idx) => (
              <RevealBlock
                key={article.id}
                delay={idx * 0.08}
                className="group flex flex-col border border-[#F5F1E8]/10 bg-[#101216] transition-colors hover:border-[#C8A96E]/45"
              >
                <div className="aspect-[16/9] overflow-hidden">
                  <img
                    src={article.coverImage}
                    alt={article.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-7">
                  <div>
                    <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-[#C8A96E]">
                      <span>{article.category}</span>
                      <span className="flex items-center gap-1 text-[#A5A5A5]">
                        <Clock className="h-3 w-3" />
                        {article.readTime}
                      </span>
                    </div>
                    <h2 className="mt-3 font-serif text-3xl leading-snug text-[#F5F1E8]">
                      {article.title}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-[#A5A5A5]">{article.excerpt}</p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#F5F1E8]/10 pt-5">
                    <div className="text-xs">
                      <p className="font-medium text-[#F5F1E8]">{article.author}</p>
                      <p className="text-[#A5A5A5]">{article.publishedDate}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveArticle(article)}
                      className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-[#C8A96E] hover:text-[#F5F1E8]"
                    >
                      <span>Read Essay</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* Essay Reader Modal */}
      <AnimatePresence>
        {activeArticle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          >
            <motion.article
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.35, ease: EASE_LUXURY }}
              className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-[#C8A96E]/35 bg-[#101216] p-7 sm:p-12"
            >
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                className="sticky float-right top-0 border border-[#F5F1E8]/20 bg-[#101216] p-2 text-[#A5A5A5] hover:text-[#F5F1E8]"
                aria-label="Close article"
              >
                <X className="h-4 w-4" />
              </button>

              <p className="text-[11px] uppercase tracking-[0.24em] text-[#C8A96E]">
                {activeArticle.category} • {activeArticle.readTime}
              </p>
              <h2 className="mt-3 font-serif text-3xl leading-tight text-[#F5F1E8] sm:text-4xl">
                {activeArticle.title}
              </h2>
              <p className="mt-3 text-xs text-[#A5A5A5]">
                By {activeArticle.author} — {activeArticle.authorRole} ({activeArticle.publishedDate})
              </p>

              <img
                src={activeArticle.coverImage}
                alt={activeArticle.title}
                className="my-8 aspect-[16/9] w-full object-cover"
              />

              <div className="space-y-5 text-base leading-relaxed text-[#F5F1E8]/85">
                {activeArticle.content.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>
    </PageShell>
  );
}
