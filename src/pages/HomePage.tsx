import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Award,
  Building2,
  Compass,
  Leaf,
  Quote,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { dataService } from '../services/dataService';
import type { Project, SiteStatistic, Testimonial } from '../types';
import { AnimatedCounter } from '../components/motion/AnimatedCounter';
import {
  PageShell,
  ParallaxHeroMedia,
  RevealBlock,
  RevealImage,
  SectionEyebrow,
} from '../components/motion/MotionPrimitives';
import { HeroArchitecturalAura } from '../components/motion/LuxuryAmbientBackground';
import { EASE_LUXURY } from '../components/motion/constants';
import { ProjectCard } from '../components/projects/ProjectCard';
import { EarlyInterestModal } from '../components/projects/EarlyInterestModal';
import { FaqAccordion } from '../components/common/FaqAccordion';
import { AUREVIA_FAQS } from '../data/faqData';
import { SEOHead } from '../components/common/SEOHead';
import { trackEvent } from '../utils/analytics';

const WHY_PILLARS = [
  {
    icon: Compass,
    title: 'Architectural Excellence',
    desc: 'Proportion, natural light, and timeless stone-and-bronze facades engineered alongside international studio partners.',
  },
  {
    icon: ShieldCheck,
    title: 'Construction Rigor',
    desc: 'Post-tensioned column-free floor plates, ultrasonic structural QA, and triple-glazed acoustic envelopes.',
  },
  {
    icon: Award,
    title: 'Enduring Trust',
    desc: 'Disciplined milestone governance and transparent handover dossiers built across 25+ illustrative years.',
  },
  {
    icon: Building2,
    title: 'Complete Transparency',
    desc: 'Clear carpet-area disclosures, itemized cost estimators, and quarterly construction photography.',
  },
  {
    icon: Sparkles,
    title: 'Quiet Innovation',
    desc: 'Biometric private lifts, MERV-14 air purification, and automated building telemetry.',
  },
  {
    icon: Leaf,
    title: 'Sustainable Legacy',
    desc: 'Zero-discharge water loops, native botanical courtyards, and solar-calibrated passive cooling.',
  },
];

export function HomePage() {
  const prefersReducedMotion = useReducedMotion();
  const [projects, setProjects] = useState<Project[]>([]);
  const [stats, setStats] = useState<SiteStatistic[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [activeStoryIndex, setActiveStoryIndex] = useState(0);
  const [interestProject, setInterestProject] = useState<Project | null>(null);

  useEffect(() => {
    Promise.all([
      dataService.getProjects(),
      dataService.getStatistics(),
      dataService.getTestimonials(),
    ]).then(([projData, statData, testData]) => {
      setProjects(projData);
      setStats(statData);
      setTestimonials(testData);
    });
  }, []);

  const featuredProjects = projects.filter((p) => p.featured).slice(0, 4);
  const upcomingProjects = projects.filter((p) => p.status === 'upcoming');
  const activeTestimonial = testimonials[activeStoryIndex];

  return (
    <PageShell>
      <SEOHead
        title="Luxury Real Estate Developments"
        description="AUREVIA Realty & Developments — Building Tomorrow. Creating Legacies. Fictional luxury architectural residences, ongoing landmarks, and upcoming estates."
        canonicalPath="/"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: 'AUREVIA Realty & Developments (Demo)',
          slogan: 'Building Tomorrow. Creating Legacies.',
          url: window.location.origin,
        }}
      />

      {/* 1. CINEMATIC HERO SECTION */}
      <section className="relative flex min-h-screen items-center overflow-hidden bg-[#101216] pt-20">
        <ParallaxHeroMedia
          src="/images/hero-skyscraper.jpg"
          alt="AUREVIA architectural residential tower at twilight"
        />

        {/* Atmospheric Dark Scrims */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#101216]/92 via-[#101216]/65 to-[#101216]/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101216] via-transparent to-[#101216]/50" />
        <HeroArchitecturalAura />

        <div className="relative z-10 mx-auto w-full max-w-[1380px] px-5 py-20 sm:px-8 lg:px-12">
          <div className="max-w-4xl">
            {/* Animated Emblem & Tag */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease: EASE_LUXURY }}
              className="mb-8 flex items-center gap-4"
            >
              <div className="flex h-11 w-11 items-center justify-center border border-[#C8A96E]/70 bg-[#101216]/60 backdrop-blur-md">
                <span className="font-serif text-xl text-[#C8A96E]">A</span>
              </div>
              <div>
                <span className="block text-[11px] uppercase tracking-[0.32em] text-[#C8A96E]">
                  AUREVIA Realty &amp; Developments
                </span>
                <span className="block text-[10px] uppercase tracking-[0.22em] text-[#A5A5A5]">
                  Architectural Residences &amp; Landmark Estates
                </span>
              </div>
            </motion.div>

            {/* Oversized Editorial Headline */}
            <motion.h1
              initial={prefersReducedMotion ? false : { opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.12, ease: EASE_LUXURY }}
              className="font-serif text-5xl font-normal leading-[1.03] tracking-tight text-[#F5F1E8] sm:text-6xl lg:text-[5.25rem]"
            >
              Building Tomorrow.
              <span className="mt-1 block italic text-[#C8A96E]">Creating Legacies.</span>
            </motion.h1>

            {/* Supporting Description */}
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.28, ease: EASE_LUXURY }}
              className="mt-7 max-w-xl text-base leading-relaxed text-[#F5F1E8]/80 sm:text-lg"
            >
              Crafting museum-grade residential towers, tranquil courtyard enclaves, and Grade-A
              corporate headquarters where monumental stonework meets quiet human sanctuary.
            </motion.p>

            {/* Staggered CTAs */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.42, ease: EASE_LUXURY }}
              className="mt-10 flex flex-wrap items-center gap-4"
            >
              <Link
                to="/projects"
                onClick={() => trackEvent('cta_click', 'Hero', 'Explore Projects')}
                className="group inline-flex items-center gap-3 bg-[#C8A96E] px-7 py-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#101216] transition-all duration-300 hover:bg-[#DEC493]"
              >
                <span>Explore Projects</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>

              <Link
                to="/enquire"
                onClick={() => trackEvent('cta_click', 'Hero', 'Enquire Now')}
                className="inline-flex items-center gap-3 border border-[#F5F1E8]/35 bg-[#101216]/50 px-7 py-4 text-xs font-medium uppercase tracking-[0.22em] text-[#F5F1E8] backdrop-blur-md transition-colors duration-300 hover:border-[#C8A96E] hover:text-[#C8A96E]"
              >
                <span>Enquire Now</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <motion.a
          href="#company-intro"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.8 }}
          className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-[#A5A5A5] hover:text-[#C8A96E]"
        >
          <span>Scroll</span>
          <motion.div
            animate={prefersReducedMotion ? undefined : { y: [0, 6, 0] }}
            transition={{ repeat: Infinity, duration: 2.1, ease: 'easeInOut' }}
          >
            <ArrowDown className="h-3.5 w-3.5 text-[#C8A96E]" />
          </motion.div>
        </motion.a>
      </section>

      {/* 2. EDITORIAL COMPANY INTRODUCTION */}
      <section id="company-intro" className="border-t border-[#F5F1E8]/10 bg-[#101216] py-24 lg:py-32">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <RevealBlock>
                <SectionEyebrow label="Corporate Ethos" />
                <h2 className="mt-5 font-serif text-4xl font-normal leading-[1.12] text-[#F5F1E8] sm:text-5xl">
                  Architecture conceived for generational permanence.
                </h2>
                <p className="mt-6 text-base leading-relaxed text-[#A5A5A5]">
                  Founded on the conviction that skylines deserve restraint and materiality, AUREVIA
                  Realty &amp; Developments approaches every site as a singular civic commission.
                  Across residential towers and landscaped estates, we unite structural longevity
                  with serene domestic proportion.
                </p>

                <div className="mt-8 grid grid-cols-1 gap-6 border-y border-[#F5F1E8]/10 py-6 sm:grid-cols-2">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.24em] text-[#C8A96E]">
                      Our Vision
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-[#F5F1E8]/85">
                      To shape India’s most enduring architectural addresses through honest stone,
                      daylight, and low-density urban planning.
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.24em] text-[#C8A96E]">
                      Our Mission
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-[#F5F1E8]/85">
                      Delivering transparent, milestone-verified residences crafted for families and
                      institutional patrons who value quiet excellence.
                    </p>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-6">
                  <Link
                    to="/about"
                    className="group inline-flex items-center gap-3 border border-[#C8A96E] px-6 py-3.5 text-xs uppercase tracking-[0.22em] text-[#C8A96E] transition-colors hover:bg-[#C8A96E] hover:text-[#101216]"
                  >
                    <span>Discover Our Story</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <span className="text-xs uppercase tracking-[0.2em] text-[#A5A5A5]">
                    25+ Years Heritage (Illustrative)
                  </span>
                </div>
              </RevealBlock>
            </div>

            {/* Asymmetrical Architectural Photo Stack */}
            <div className="relative lg:col-span-6">
              <RevealImage
                src="/images/marble-lobby.jpg"
                alt="Monumental travertine arrival hall at AUREVIA"
                aspectClass="aspect-[4/3]"
              />
              <RevealBlock delay={0.18} className="mt-6 sm:ml-auto sm:-mt-20 sm:w-2/3">
                <div className="border border-[#C8A96E]/35 bg-[#191D24] p-3 shadow-2xl">
                  <RevealImage
                    src="/images/penthouse-living.jpg"
                    alt="Penthouse interior overlooking coastal metropolis"
                    aspectClass="aspect-[16/10]"
                    delay={0.25}
                  />
                  <div className="flex items-center justify-between px-2 pt-3 text-[11px] uppercase tracking-[0.18em] text-[#A5A5A5]">
                    <span>Materiality &amp; Proportion</span>
                    <span className="text-[#C8A96E]">01 / Atelier</span>
                  </div>
                </div>
              </RevealBlock>
            </div>
          </div>
        </div>
      </section>

      {/* 3. ANIMATED COMPANY STATISTICS (Count-up from 0) */}
      <section className="border-y border-[#C8A96E]/25 bg-[#191D24] py-20 lg:py-24">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-4 border-b border-[#F5F1E8]/10 pb-8 md:flex-row md:items-end">
            <div>
              <SectionEyebrow label="Measurable Legacy" />
              <h2 className="mt-3 font-serif text-3xl text-[#F5F1E8] sm:text-4xl">
                A Quarter-Century of Architectural Delivery
              </h2>
            </div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#A5A5A5]">
              Illustrative Demonstration Figures • Editable in Admin CRM
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5">
            {stats.map((stat, idx) => (
              <div
                key={stat.id}
                className="border-l border-[#C8A96E]/35 pl-5"
              >
                <div className="font-serif text-4xl font-medium text-[#C8A96E] sm:text-5xl">
                  <AnimatedCounter
                    target={stat.value}
                    decimals={stat.decimals}
                    prefix={stat.prefix}
                    suffix={stat.suffix}
                    durationMs={2400}
                    delayMs={idx * 160}
                  />
                </div>
                <p className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#F5F1E8]">
                  {stat.label}
                </p>
                <p className="mt-1 text-xs text-[#A5A5A5]">{stat.sublabel}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. FEATURED DEVELOPMENTS */}
      <section className="bg-[#101216] py-24 lg:py-32">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <SectionEyebrow label="Curated Portfolio" />
              <h2 className="mt-4 font-serif text-4xl font-normal text-[#F5F1E8] sm:text-5xl">
                Signature Developments
              </h2>
            </div>
            <Link
              to="/projects"
              className="group inline-flex items-center gap-2 border-b border-[#C8A96E] pb-1.5 text-xs uppercase tracking-[0.22em] text-[#C8A96E] hover:text-[#F5F1E8]"
            >
              <span>View All 6 Developments</span>
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
            {featuredProjects.map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. WHY AUREVIA */}
      <section className="border-t border-[#F5F1E8]/10 bg-[#14171D] py-24 lg:py-32">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="max-w-2xl">
            <SectionEyebrow label="The Aurevia Standard" />
            <h2 className="mt-4 font-serif text-4xl text-[#F5F1E8] sm:text-5xl">
              Six Pillars Behind Every Landmark
            </h2>
            <p className="mt-4 text-base text-[#A5A5A5]">
              Every residence is governed by uncompromising structural engineering, material honesty,
              and lifelong stewardship.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-px bg-[#F5F1E8]/10 md:grid-cols-2 lg:grid-cols-3">
            {WHY_PILLARS.map((pillar, i) => {
              const Icon = pillar.icon;
              return (
                <RevealBlock
                  key={pillar.title}
                  delay={i * 0.06}
                  className="bg-[#14171D] p-8 transition-colors duration-300 hover:bg-[#191D24]"
                >
                  <div className="flex items-center justify-between">
                    <Icon className="h-6 w-6 text-[#C8A96E]" strokeWidth={1.4} />
                    <span className="font-mono text-xs text-[#A5A5A5]/60">0{i + 1}</span>
                  </div>
                  <h3 className="mt-6 font-serif text-2xl text-[#F5F1E8]">{pillar.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#A5A5A5]">{pillar.desc}</p>
                </RevealBlock>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. CINEMATIC UPCOMING DEVELOPMENTS */}
      <section className="relative overflow-hidden border-t border-[#C8A96E]/25 bg-[#101216] py-24 lg:py-32">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <SectionEyebrow label="On The Horizon" />
              <h2 className="mt-4 font-serif text-4xl text-[#F5F1E8] sm:text-5xl">
                Upcoming Architectural Concepts
              </h2>
            </div>
            <Link
              to="/projects/upcoming"
              className="text-xs uppercase tracking-[0.22em] text-[#C8A96E] hover:underline"
            >
              Explore Pre-Launch Portfolio →
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
            {upcomingProjects.map((proj, idx) => (
              <RevealBlock
                key={proj.id}
                delay={idx * 0.12}
                className="group relative overflow-hidden border border-[#C8A96E]/30 bg-[#191D24]"
              >
                <div className="aspect-[16/10] overflow-hidden">
                  <img
                    src={proj.heroImage}
                    alt={proj.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-7 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] uppercase tracking-[0.24em] text-[#C8A96E]">
                      {proj.location}
                    </span>
                    <span className="border border-[#F5F1E8]/20 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.18em] text-[#F5F1E8]">
                      Launch: {proj.expectedLaunch}
                    </span>
                  </div>
                  <h3 className="mt-3 font-serif text-3xl text-[#F5F1E8]">{proj.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A5A5A5]">{proj.tagline}</p>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#F5F1E8]/10 pt-5">
                    <div>
                      <span className="block text-[10px] uppercase tracking-[0.18em] text-[#A5A5A5]">
                        Proposed Pricing
                      </span>
                      <span className="text-sm font-medium text-[#C8A96E]">{proj.priceDisplay}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <Link
                        to={`/projects/${proj.slug}`}
                        className="border border-[#F5F1E8]/20 px-4 py-2.5 text-[11px] uppercase tracking-[0.18em] text-[#F5F1E8] hover:border-[#C8A96E]"
                      >
                        Concept Brief
                      </Link>
                      <button
                        type="button"
                        onClick={() => setInterestProject(proj)}
                        className="bg-[#C8A96E] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#101216] transition-colors hover:bg-[#DEC493]"
                      >
                        Register Interest
                      </button>
                    </div>
                  </div>
                </div>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* 7. SAMPLE CUSTOMER STORIES */}
      <section className="border-t border-[#F5F1E8]/10 bg-[#191D24] py-24 lg:py-28">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col items-center text-center">
            <SectionEyebrow label="Sample Homeowner Perspectives" align="center" />
            <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-[#A5A5A5]">
              Clearly Marked Fictional Demonstration Testimonials
            </p>
          </div>

          {activeTestimonial && (
            <motion.div
              key={activeTestimonial.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE_LUXURY }}
              className="mt-12 border border-[#C8A96E]/25 bg-[#101216]/75 p-8 text-center sm:p-14"
            >
              <Quote className="mx-auto h-8 w-8 text-[#C8A96E]/70" strokeWidth={1.2} />
              <blockquote className="mx-auto mt-6 max-w-3xl font-serif text-2xl italic leading-relaxed text-[#F5F1E8] sm:text-3xl">
                “{activeTestimonial.quote}”
              </blockquote>
              <p className="mx-auto mt-5 max-w-2xl text-sm text-[#A5A5A5]">
                {activeTestimonial.story}
              </p>

              <div className="mt-8">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#C8A96E]">
                  {activeTestimonial.customerName}
                </p>
                <p className="mt-1 text-xs text-[#A5A5A5]">
                  {activeTestimonial.designation} • {activeTestimonial.projectName} (
                  {activeTestimonial.residenceType})
                </p>
              </div>
            </motion.div>
          )}

          <div className="mt-8 flex items-center justify-center gap-3">
            {testimonials.map((t, idx) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveStoryIndex(idx)}
                className={`h-2 transition-all duration-300 ${
                  idx === activeStoryIndex ? 'w-10 bg-[#C8A96E]' : 'w-4 bg-[#F5F1E8]/25 hover:bg-[#F5F1E8]/50'
                }`}
                aria-label={`View sample testimonial ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 7.5. FREQUENTLY ASKED QUESTIONS PREVIEW */}
      <section className="border-t border-[#F5F1E8]/10 bg-[#101216] py-24 lg:py-28">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-6 pb-10 md:flex-row md:items-end">
            <div>
              <SectionEyebrow label="Advisory Clarity" />
              <h2 className="mt-4 font-serif text-4xl font-normal text-[#F5F1E8] sm:text-5xl">
                Frequently Asked Questions
              </h2>
            </div>
            <Link
              to="/faq"
              className="group inline-flex items-center gap-2 border-b border-[#C8A96E] pb-1.5 text-xs uppercase tracking-[0.22em] text-[#C8A96E] hover:text-[#F5F1E8]"
            >
              <span>Explore Full FAQ</span>
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          <FaqAccordion items={AUREVIA_FAQS.slice(0, 4)} />
        </div>
      </section>

      {/* 8. CLOSING FULL-WIDTH CINEMATIC CTA */}
      <section className="relative overflow-hidden py-28 lg:py-36">
        <img
          src="/images/sky-infinity-pool.jpg"
          alt="AUREVIA rooftop sky club at dusk"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-[#101216]/80" />

        <div className="relative z-10 mx-auto max-w-[1000px] px-5 text-center sm:px-8">
          <RevealBlock>
            <SectionEyebrow label="Private Advisory" align="center" />
            <h2 className="mt-5 font-serif text-4xl font-normal text-[#F5F1E8] sm:text-6xl">
              Discover Your Next Architectural Address
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base text-[#F5F1E8]/80">
              Schedule a confidential consultation, request floor-plate dossiers, or calculate total
              acquisition estimates with our advisory tools.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/enquire"
                onClick={() => trackEvent('cta_click', 'Closing CTA', 'Begin Private Enquiry')}
                className="bg-[#C8A96E] px-8 py-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#101216] transition-colors hover:bg-[#DEC493]"
              >
                Begin Private Enquiry
              </Link>
              <Link
                to="/tools"
                className="border border-[#F5F1E8]/35 bg-[#101216]/60 px-8 py-4 text-xs uppercase tracking-[0.22em] text-[#F5F1E8] backdrop-blur-md hover:border-[#C8A96E]"
              >
                EMI &amp; Cost Estimator
              </Link>
            </div>
          </RevealBlock>
        </div>
      </section>

      <EarlyInterestModal project={interestProject} onClose={() => setInterestProject(null)} />
    </PageShell>
  );
}
