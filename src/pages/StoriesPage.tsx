import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Quote, Star } from 'lucide-react';
import { dataService } from '../services/dataService';
import type { Testimonial } from '../types';
import { PageShell, RevealBlock, SectionEyebrow } from '../components/motion/MotionPrimitives';
import { SEOHead } from '../components/common/SEOHead';

export function StoriesPage() {
  const [stories, setStories] = useState<Testimonial[]>([]);
  const [filterProject, setFilterProject] = useState('All');

  useEffect(() => {
    dataService.getTestimonials().then(setStories);
  }, []);

  const projectNames = ['All', ...Array.from(new Set(stories.map((s) => s.projectName)))];
  const filtered =
    filterProject === 'All' ? stories : stories.filter((s) => s.projectName === filterProject);

  return (
    <PageShell>
      <SEOHead
        title="Customer Stories (Sample Perspectives)"
        description="Illustrative sample homeowner and patron testimonials for AUREVIA Realty & Developments."
        canonicalPath="/stories"
      />

      <section className="border-b border-[#F5F1E8]/10 bg-[#101216] pb-16 pt-36">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <RevealBlock>
            <SectionEyebrow label="Patron Perspectives" />
            <h1 className="mt-4 font-serif text-5xl text-[#F5F1E8] sm:text-6xl">
              Customer Stories
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#A5A5A5]">
              Note: All resident stories and ratings displayed on this page are fictional
              demonstration testimonials created for portfolio presentation.
            </p>

            <div className="mt-8 flex flex-wrap gap-2">
              {projectNames.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setFilterProject(name)}
                  className={`border px-4 py-2 text-[11px] uppercase tracking-[0.2em] transition-colors ${
                    filterProject === name
                      ? 'border-[#C8A96E] bg-[#C8A96E] text-[#101216]'
                      : 'border-[#F5F1E8]/15 text-[#A5A5A5] hover:border-[#C8A96E]/50 hover:text-[#F5F1E8]'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </RevealBlock>
        </div>
      </section>

      <section className="bg-[#14171D] py-20 lg:py-28">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {filtered.map((story, idx) => (
              <RevealBlock
                key={story.id}
                delay={idx * 0.08}
                className="flex flex-col justify-between border border-[#C8A96E]/25 bg-[#101216] p-8"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <Quote className="h-7 w-7 text-[#C8A96E]/70" strokeWidth={1.3} />
                    <span className="border border-[#F5F1E8]/15 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.18em] text-[#A5A5A5]">
                      Sample Story
                    </span>
                  </div>

                  <p className="mt-6 font-serif text-2xl italic leading-relaxed text-[#F5F1E8]">
                    “{story.quote}”
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-[#A5A5A5]">{story.story}</p>
                </div>

                <div className="mt-8 border-t border-[#F5F1E8]/10 pt-5">
                  <div className="flex items-center gap-1 text-[#C8A96E]">
                    {Array.from({ length: story.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-[#C8A96E]" />
                    ))}
                  </div>
                  <p className="mt-3 text-sm font-semibold text-[#F5F1E8]">{story.customerName}</p>
                  <p className="text-xs text-[#A5A5A5]">{story.designation}</p>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-[#C8A96E]">
                    {story.projectName} • {story.residenceType}
                  </p>
                </div>
              </RevealBlock>
            ))}
          </div>

          <div className="mt-14 text-center">
            <Link
              to="/enquire"
              className="inline-block border border-[#C8A96E] px-8 py-3.5 text-xs uppercase tracking-[0.22em] text-[#C8A96E] hover:bg-[#C8A96E] hover:text-[#101216]"
            >
              Schedule a Private Residence Viewing
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
