import { Link } from 'react-router-dom';
import { ArrowRight, Layers, Shield, Sparkles, VolumeX } from 'lucide-react';
import {
  PageShell,
  RevealBlock,
  RevealImage,
  SectionEyebrow,
} from '../components/motion/MotionPrimitives';
import { SEOHead } from '../components/common/SEOHead';

const EXPERIENCE_PILLARS = [
  {
    icon: Layers,
    title: 'Honest Materiality Studio',
    detail:
      'Honed Italian travertine, hand-dressed sandstone, quarter-sawn smoked walnut, and architectural bronze—curated at 1:1 scale before specification.',
  },
  {
    icon: VolumeX,
    title: '42 dB Acoustic Sanctuary',
    detail:
      'Double-laminated acoustic glazing, floating floor screeds, and insulated service risers ensure urban stillness fifty floors in the sky.',
  },
  {
    icon: Shield,
    title: 'Structural Longevity',
    detail:
      'Post-tensioned column-free floor slabs and marine-grade anodized facade alloys engineered for 75-year coastal durability.',
  },
  {
    icon: Sparkles,
    title: 'Private Preview Lounges',
    detail:
      'Confidential suite walkthroughs, full-scale material mockups, and dedicated architectural briefings by prior appointment.',
  },
];

export function ExperiencePage() {
  return (
    <PageShell>
      <SEOHead
        title="Our Experience — Craftsmanship & Materiality"
        description="Inside AUREVIA’s design philosophy, materiality curation studio, acoustic isolation engineering, and private client lounges."
        canonicalPath="/experience"
      />

      <section className="border-b border-[#F5F1E8]/10 bg-[#101216] pb-20 pt-36">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <RevealBlock>
            <SectionEyebrow label="The Aurevia Experience" />
            <h1 className="mt-5 max-w-4xl font-serif text-5xl font-normal text-[#F5F1E8] sm:text-6xl">
              Where Engineering Rigor Becomes Sensory Calm.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#A5A5A5]">
              Luxury is rarely loud. It is perceived in the weight of a bronze door lever, the hush
              of a private lift lobby, and afternoon light washing across honed limestone.
            </p>
          </RevealBlock>
        </div>
      </section>

      <section className="bg-[#14171D] py-20 lg:py-28">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <RevealImage
                src="/images/material-studio.jpg"
                alt="AUREVIA Materiality Studio travertine and bronze table"
                aspectClass="aspect-[16/10]"
              />
            </div>
            <div className="lg:col-span-5">
              <RevealBlock>
                <SectionEyebrow label="Materiality Atelier" />
                <h2 className="mt-4 font-serif text-4xl text-[#F5F1E8]">
                  Tactile Stone, Timber &amp; Patinated Metal
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#A5A5A5]">
                  Every AUREVIA residence begins inside our materiality archive. Natural slabs are
                  bookmatched by quarry lot, tested for slip resistance and thermal conductivity, and
                  paired with low-VOC architectural finishes.
                </p>
                <Link
                  to="/enquire"
                  className="mt-8 inline-flex items-center gap-2 border border-[#C8A96E] px-6 py-3 text-xs uppercase tracking-[0.2em] text-[#C8A96E] hover:bg-[#C8A96E] hover:text-[#101216]"
                >
                  <span>Book Materiality Lounge Visit</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </RevealBlock>
            </div>
          </div>

          <div className="mt-20 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
            {EXPERIENCE_PILLARS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <RevealBlock
                  key={item.title}
                  delay={idx * 0.08}
                  className="border border-[#F5F1E8]/10 bg-[#101216] p-7"
                >
                  <Icon className="h-6 w-6 text-[#C8A96E]" strokeWidth={1.4} />
                  <h3 className="mt-5 font-serif text-2xl text-[#F5F1E8]">{item.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#A5A5A5]">{item.detail}</p>
                </RevealBlock>
              );
            })}
          </div>
        </div>
      </section>
    </PageShell>
  );
}
