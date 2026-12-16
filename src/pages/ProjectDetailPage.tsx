import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Dumbbell,
  Film,
  Layers,
  MapPin,
  Play,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Waves,
  X,
} from 'lucide-react';
import { SubmissionConfirmation } from '../components/common/SubmissionConfirmation';
import { dataService } from '../services/dataService';
import type { Project } from '../types';
import {
  PageShell,
  ParallaxHeroMedia,
  RevealBlock,
  SectionEyebrow,
} from '../components/motion/MotionPrimitives';
import { EASE_LUXURY } from '../components/motion/constants';
import { InteractiveLocationMap } from '../components/projects/InteractiveLocationMap';
import { SEOHead } from '../components/common/SEOHead';
import { trackEvent } from '../utils/analytics';
import { isValidEmail, isValidIndianMobile, normalizeIndianMobile } from '../utils/formatters';

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [loadedSlug, setLoadedSlug] = useState<string | null>(null);
  const loading = Boolean(slug && loadedSlug !== slug);
  const [activePlanIdx, setActivePlanIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [videoOpen, setVideoOpen] = useState(false);

  // Site Visit Form State
  const [visitorName, setVisitorName] = useState('');
  const [visitorMobile, setVisitorMobile] = useState('');
  const [visitorEmail, setVisitorEmail] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [visitSlot, setVisitSlot] = useState('11:00 AM – 12:30 PM');
  const [guests, setGuests] = useState(2);
  const [visitNotes, setVisitNotes] = useState('');
  const [visitError, setVisitError] = useState('');
  const [visitSubmitting, setVisitSubmitting] = useState(false);
  const [visitRef, setVisitRef] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (slug) {
      dataService.getProjectBySlug(slug).then((p) => {
        if (cancelled) return;
        setProject(p || null);
        setLoadedSlug(slug);
        if (p) {
          trackEvent('project_view', 'Portfolio', p.name);
        }
      });
    }
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const handleSiteVisitSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!project) return;
    if (!visitorName.trim() || !visitDate) {
      return setVisitError('Please provide your name and preferred date.');
    }
    if (!isValidIndianMobile(visitorMobile)) {
      return setVisitError('Please enter a valid 10-digit Indian mobile number.');
    }
    if (!isValidEmail(visitorEmail)) {
      return setVisitError('Please enter a valid email address.');
    }
    setVisitError('');
    setVisitSubmitting(true);
    try {
      const res = await dataService.submitSiteVisit({
        projectId: project.id,
        projectName: project.name,
        visitorName: visitorName.trim(),
        mobile: normalizeIndianMobile(visitorMobile),
        email: visitorEmail.trim(),
        preferredDate: visitDate,
        preferredSlot: visitSlot,
        guests,
        notes: visitNotes,
      });
      trackEvent('site_visit_booked', 'Conversion', project.name);
      setVisitRef(res.referenceId);
    } catch (err) {
      setVisitError(
        err instanceof Error
          ? err.message
          : 'Could not submit your site visit request. Please try again.',
      );
    } finally {
      setVisitSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#101216] text-xs uppercase tracking-[0.26em] text-[#C8A96E]">
        Loading Architectural Dossier...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#101216] px-6 text-center">
        <h1 className="font-serif text-4xl text-[#F5F1E8]">Development Not Found</h1>
        <p className="mt-3 text-sm text-[#A5A5A5]">
          The requested project dossier could not be located.
        </p>
        <Link
          to="/projects"
          className="mt-6 border border-[#C8A96E] px-6 py-3 text-xs uppercase tracking-[0.2em] text-[#C8A96E]"
        >
          Return to Portfolio
        </Link>
      </div>
    );
  }

  const activeFloorPlan = project.floorPlans[activePlanIdx];

  return (
    <PageShell>
      <SEOHead
        title={`${project.name} — ${project.location}`}
        description={project.tagline}
        canonicalPath={`/projects/${project.slug}`}
        image={project.heroImage}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Residence',
          name: project.name,
          description: project.description,
          address: project.location,
        }}
      />

      {/* 1. CINEMATIC HERO */}
      <section className="relative flex min-h-[82vh] items-end overflow-hidden bg-[#101216] pb-16 pt-32">
        <ParallaxHeroMedia src={project.heroImage} alt={project.name} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101216] via-[#101216]/55 to-[#101216]/35" />

        <div className="relative z-10 mx-auto w-full max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <Link
            to="/projects"
            className="mb-8 inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#C8A96E] hover:text-[#F5F1E8]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Portfolio</span>
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <span className="border border-[#C8A96E]/60 bg-[#101216]/85 px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-[#C8A96E]">
              {project.status} • {project.constructionProgress}%
            </span>
            <span className="border border-[#F5F1E8]/25 bg-[#101216]/75 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-[#F5F1E8]">
              {project.propertyType}
            </span>
          </div>

          <h1 className="mt-4 font-serif text-5xl font-normal text-[#F5F1E8] sm:text-6xl lg:text-7xl">
            {project.name}
          </h1>
          <p className="mt-2 flex items-center gap-2 text-sm uppercase tracking-[0.2em] text-[#A5A5A5]">
            <MapPin className="h-4 w-4 text-[#C8A96E]" />
            <span>
              {project.subtitle} — {project.location}
            </span>
          </p>

          {/* Key Fact Strip */}
          <div className="mt-10 grid grid-cols-2 gap-6 border-t border-[#F5F1E8]/15 pt-7 sm:grid-cols-4">
            <div>
              <span className="block text-[10px] uppercase tracking-[0.2em] text-[#A5A5A5]">
                Starting Price
              </span>
              <span className="mt-1 block font-serif text-2xl text-[#C8A96E]">
                {project.priceDisplay}
              </span>
            </div>
            <div>
              <span className="block text-[10px] uppercase tracking-[0.2em] text-[#A5A5A5]">
                Carpet Area
              </span>
              <span className="mt-1 block font-serif text-2xl text-[#F5F1E8]">
                {project.carpetAreaRange}
              </span>
            </div>
            <div>
              <span className="block text-[10px] uppercase tracking-[0.2em] text-[#A5A5A5]">
                Scale
              </span>
              <span className="mt-1 block font-serif text-2xl text-[#F5F1E8]">
                {project.numBuildings} Tower{project.numBuildings > 1 ? 's' : ''} • {project.numUnits}{' '}
                Units
              </span>
            </div>
            <div>
              <span className="block text-[10px] uppercase tracking-[0.2em] text-[#A5A5A5]">
                Timeline
              </span>
              <span className="mt-1 block font-serif text-2xl text-[#F5F1E8]">
                {project.expectedPossession || project.expectedLaunch || project.completionYear}
              </span>
            </div>
          </div>

          {/* Primary Actions: Brochure, Video Reel, Direct Enquire */}
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                dataService.downloadProjectBrochure(project);
                trackEvent('brochure_download', 'Project Detail', project.name);
              }}
              className="inline-flex items-center gap-2 bg-[#C8A96E] px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#101216] hover:bg-[#DEC493]"
            >
              <Download className="h-4 w-4" />
              <span>Download Brochure</span>
            </button>

            <button
              type="button"
              onClick={() => setVideoOpen(true)}
              className="inline-flex items-center gap-2 border border-[#F5F1E8]/35 bg-[#101216]/75 px-6 py-3 text-xs uppercase tracking-[0.2em] text-[#F5F1E8] hover:border-[#C8A96E]"
            >
              <Play className="h-4 w-4 text-[#C8A96E]" />
              <span>Watch Architectural Reel</span>
            </button>

            <a
              href="#schedule-visit"
              className="inline-flex items-center gap-2 border border-[#C8A96E]/55 px-6 py-3 text-xs uppercase tracking-[0.2em] text-[#C8A96E] hover:bg-[#C8A96E] hover:text-[#101216]"
            >
              <Calendar className="h-4 w-4" />
              <span>Schedule Site Visit</span>
            </a>
          </div>
        </div>
      </section>

      {/* 2 & 3. INTRODUCTION & SIGNATURE HIGHLIGHTS */}
      <section className="border-t border-[#F5F1E8]/10 bg-[#101216] py-20 lg:py-28">
        <div className="mx-auto grid max-w-[1380px] grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:px-12">
          <div className="lg:col-span-7">
            <RevealBlock>
              <SectionEyebrow label="Architectural Introduction" />
              <h2 className="mt-4 font-serif text-4xl text-[#F5F1E8]">{project.tagline}</h2>
              <p className="mt-5 text-base leading-relaxed text-[#A5A5A5]">
                {project.description}
              </p>

              {/* RERA & Demo Disclosure */}
              <div className="mt-8 flex items-start gap-3 border border-[#C8A96E]/30 bg-[#191D24] p-4 text-xs text-[#A5A5A5]">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A96E]" />
                <div>
                  <span className="block font-mono text-[#F5F1E8]">{project.reraNumber}</span>
                  <span className="mt-1 block">
                    Illustrative demonstration identifier. No real-world statutory RERA registration
                    or commercial offer is implied.
                  </span>
                </div>
              </div>
            </RevealBlock>
          </div>

          <div className="lg:col-span-5">
            <RevealBlock delay={0.12} className="border border-[#F5F1E8]/10 bg-[#191D24]/70 p-7">
              <p className="text-[10px] uppercase tracking-[0.24em] text-[#C8A96E]">
                Project Highlights
              </p>
              <ul className="mt-5 space-y-4">
                {project.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-[#F5F1E8]/90">
                    <Sparkles className="mt-1 h-4 w-4 shrink-0 text-[#C8A96E]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* 4, 5, 6. CONFIGURATIONS, CARPET AREA & PRICING */}
      <section className="border-t border-[#F5F1E8]/10 bg-[#14171D] py-20">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <SectionEyebrow label="Residences & Carpet Area" />
          <h2 className="mt-3 font-serif text-4xl text-[#F5F1E8]">
            Available Configurations (Illustrative)
          </h2>

          <div className="mt-10 overflow-x-auto border border-[#F5F1E8]/10 bg-[#101216]">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-[#F5F1E8]/10 text-[10px] uppercase tracking-[0.22em] text-[#C8A96E]">
                <tr>
                  <th className="px-6 py-4">Configuration</th>
                  <th className="px-6 py-4">Carpet Area</th>
                  <th className="px-6 py-4">Super Built-Up</th>
                  <th className="px-6 py-4">Orientation</th>
                  <th className="px-6 py-4">Indicative Price</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F1E8]/10">
                {project.configurations.map((cfg) => (
                  <tr key={cfg.id} className="hover:bg-[#191D24]/60">
                    <td className="px-6 py-5 font-serif text-xl text-[#F5F1E8]">{cfg.name}</td>
                    <td className="px-6 py-5 font-mono text-[#F5F1E8]">
                      {cfg.carpetAreaSqft.toLocaleString('en-IN')} sq. ft.
                    </td>
                    <td className="px-6 py-5 font-mono text-[#A5A5A5]">
                      {cfg.superBuiltUpSqft.toLocaleString('en-IN')} sq. ft.
                    </td>
                    <td className="px-6 py-5 text-[#A5A5A5]">{cfg.facing}</td>
                    <td className="px-6 py-5 font-medium text-[#C8A96E]">{cfg.priceDisplay}</td>
                    <td className="px-6 py-5">
                      <span className="border border-[#C8A96E]/35 px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] text-[#F5F1E8]">
                        {cfg.availability}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#A5A5A5]">
            <span>
              Want a full stamp-duty, registration &amp; EMI breakdown for {project.name}?
            </span>
            <Link
              to={`/tools?price=${project.startingPriceInr}&city=${project.city}`}
              className="text-xs uppercase tracking-[0.2em] text-[#C8A96E] hover:underline"
            >
              Open Cost Estimator &amp; EMI Calculator →
            </Link>
          </div>
        </div>
      </section>

      {/* 7. INTERACTIVE FLOOR PLANS */}
      {project.floorPlans.length > 0 && (
        <section className="border-t border-[#F5F1E8]/10 bg-[#101216] py-20 lg:py-24">
          <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <SectionEyebrow label="Spatial Geometry" />
                <h2 className="mt-3 font-serif text-4xl text-[#F5F1E8]">Interactive Floor Plans</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {project.floorPlans.map((fp, idx) => (
                  <button
                    key={fp.id}
                    type="button"
                    onClick={() => setActivePlanIdx(idx)}
                    className={`border px-4 py-2 text-[11px] uppercase tracking-[0.18em] transition-colors ${
                      idx === activePlanIdx
                        ? 'border-[#C8A96E] bg-[#C8A96E] text-[#101216]'
                        : 'border-[#F5F1E8]/15 text-[#A5A5A5] hover:border-[#C8A96E]/50'
                    }`}
                  >
                    {fp.configurationName}
                  </button>
                ))}
              </div>
            </div>

            {activeFloorPlan && (
              <div className="mt-10 grid grid-cols-1 gap-8 border border-[#F5F1E8]/10 bg-[#191D24]/55 p-6 lg:grid-cols-12 lg:p-10">
                {/* Architectural SVG Schematic */}
                <div className="flex flex-col justify-between border border-[#C8A96E]/25 bg-[#0D0F13] p-6 lg:col-span-7">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-[#C8A96E]">
                    <span>Schematic Layout • {activeFloorPlan.wings}</span>
                    <span>Scale: NTS (Illustrative)</span>
                  </div>

                  <svg viewBox="0 0 600 320" className="my-6 w-full">
                    <rect x="20" y="20" width="560" height="280" fill="none" stroke="#C8A96E" strokeWidth="1.5" />
                    <rect x="36" y="36" width="220" height="150" fill="#191D24" stroke="#F5F1E8" strokeOpacity="0.35" />
                    <text x="146" y="114" textAnchor="middle" fill="#F5F1E8" fontSize="12" fontFamily="serif">
                      GRAND LIVING SALON
                    </text>
                    <rect x="268" y="36" width="160" height="150" fill="#14171D" stroke="#F5F1E8" strokeOpacity="0.3" />
                    <text x="348" y="114" textAnchor="middle" fill="#C8A96E" fontSize="11" fontFamily="sans-serif">
                      PRIMARY SUITE
                    </text>
                    <rect x="440" y="36" width="124" height="150" fill="#14171D" stroke="#F5F1E8" strokeOpacity="0.3" />
                    <text x="502" y="114" textAnchor="middle" fill="#A5A5A5" fontSize="11">
                      SUITE II &amp; III
                    </text>
                    <rect x="36" y="198" width="392" height="86" fill="#101216" stroke="#C8A96E" strokeOpacity="0.55" strokeDasharray="4 4" />
                    <text x="232" y="245" textAnchor="middle" fill="#C8A96E" fontSize="11">
                      CANTILEVERED HORIZON DECK ({activeFloorPlan.balconyAreaSqft} sq. ft.)
                    </text>
                    <rect x="440" y="198" width="124" height="86" fill="#191D24" stroke="#F5F1E8" strokeOpacity="0.3" />
                    <text x="502" y="245" textAnchor="middle" fill="#F5F1E8" fontSize="11">
                      PRIVATE LIFT FOYER
                    </text>
                  </svg>

                  <div className="flex flex-wrap gap-6 border-t border-[#F5F1E8]/10 pt-4 text-xs text-[#A5A5A5]">
                    <span>
                      Carpet Area:{' '}
                      <strong className="font-mono text-[#F5F1E8]">
                        {activeFloorPlan.carpetAreaSqft.toLocaleString('en-IN')} sq. ft.
                      </strong>
                    </span>
                    <span>
                      Deck Area:{' '}
                      <strong className="font-mono text-[#C8A96E]">
                        {activeFloorPlan.balconyAreaSqft} sq. ft.
                      </strong>
                    </span>
                  </div>
                </div>

                {/* Room Dimensions */}
                <div className="lg:col-span-5">
                  <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#C8A96E]">
                    <Layers className="h-4 w-4" />
                    <span>Principal Dimensions</span>
                  </div>
                  <h3 className="mt-2 font-serif text-2xl text-[#F5F1E8]">
                    {activeFloorPlan.configurationName}
                  </h3>
                  <div className="mt-6 space-y-3">
                    {activeFloorPlan.rooms.map((room) => (
                      <div
                        key={room.name}
                        className="flex items-center justify-between border-b border-[#F5F1E8]/10 pb-3 text-sm"
                      >
                        <span className="text-[#F5F1E8]/90">{room.name}</span>
                        <span className="font-mono text-xs text-[#C8A96E]">{room.dimensions}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 8. AMENITIES, SERVICES, FACILITIES & WHAT IS INCLUDED IN PRICE */}
      <section className="border-t border-[#F5F1E8]/10 bg-[#14171D] py-20 lg:py-24">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <SectionEyebrow label="Curated Lifestyle" />
          <h2 className="mt-3 font-serif text-4xl text-[#F5F1E8]">
            Amenities, Services &amp; Facilities
          </h2>
          <p className="mt-3 max-w-2xl text-sm text-[#A5A5A5]">
            Complete breakdown of swimming pools, private fitness gyms, spa sanctuaries, concierge
            hospitality, and residence specifications included with ownership.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {project.amenities.map((am) => (
              <div key={am.id} className="border border-[#F5F1E8]/10 bg-[#101216] p-6">
                <span className="text-[10px] uppercase tracking-[0.22em] text-[#C8A96E]">
                  {am.category}
                </span>
                <h3 className="mt-2 font-serif text-2xl text-[#F5F1E8]">{am.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#A5A5A5]">{am.description}</p>
              </div>
            ))}
          </div>

          {/* Categorized Services & Facilities (Pool, Gym, Concierge, Security) */}
          {project.servicesAndFacilities && project.servicesAndFacilities.length > 0 && (
            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
              {project.servicesAndFacilities.map((group) => {
                const Icon =
                  group.category === 'Swimming Pool & Aquatics'
                    ? Waves
                    : group.category === 'Gym, Fitness & Wellness'
                      ? Dumbbell
                      : group.category === 'Concierge & Hospitality'
                        ? Sparkles
                        : ShieldCheck;
                return (
                  <div
                    key={group.category}
                    className="border border-[#C8A96E]/25 bg-[#101216] p-7"
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="h-5 w-5 text-[#C8A96E]" strokeWidth={1.5} />
                      <h3 className="font-serif text-2xl text-[#F5F1E8]">{group.category}</h3>
                    </div>
                    <ul className="mt-5 space-y-3">
                      {group.items.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-3 text-sm text-[#F5F1E8]/85"
                        >
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A96E]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}

          {/* What Is Included in This Price */}
          {project.priceInclusions && project.priceInclusions.length > 0 && (
            <div className="mt-12 border border-[#C8A96E]/35 bg-[#101216] p-8 sm:p-10">
              <div className="flex flex-col justify-between gap-4 border-b border-[#F5F1E8]/10 pb-6 md:flex-row md:items-end">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.26em] text-[#C8A96E]">
                    Value &amp; Specification Transparency
                  </span>
                  <h3 className="mt-2 font-serif text-3xl text-[#F5F1E8]">
                    What You Get In This Price ({project.priceDisplay})
                  </h3>
                </div>
                <Link
                  to={`/tools?price=${project.startingPriceInr}&city=${project.city}`}
                  className="text-xs uppercase tracking-[0.2em] text-[#C8A96E] hover:underline"
                >
                  Calculate Stamp Duty &amp; Total Cost →
                </Link>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {project.priceInclusions.map((inc) => (
                  <div
                    key={inc}
                    className="flex items-start gap-3 border border-[#F5F1E8]/10 bg-[#191D24]/60 p-4 text-sm text-[#F5F1E8]/90"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A96E]" />
                    <span>{inc}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 9 & 10. IMAGE GALLERY & VIDEO PREVIEW */}
      <section className="border-t border-[#F5F1E8]/10 bg-[#101216] py-20 lg:py-24">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <SectionEyebrow label="Visual Archive" />
              <h2 className="mt-3 font-serif text-4xl text-[#F5F1E8]">
                Architectural &amp; Interior Gallery
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setVideoOpen(true)}
              className="inline-flex items-center gap-2 border border-[#C8A96E]/55 px-5 py-2.5 text-xs uppercase tracking-[0.2em] text-[#C8A96E] hover:bg-[#C8A96E] hover:text-[#101216]"
            >
              <Film className="h-4 w-4" />
              <span>{project.videoLabel}</span>
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {project.images.map((img, idx) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="group relative overflow-hidden border border-[#F5F1E8]/10 bg-[#191D24] text-left focus:outline-none"
              >
                <div className="aspect-[16/10] overflow-hidden">
                  <img
                    src={img.imageUrl}
                    alt={img.caption}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="flex items-center justify-between px-5 py-4 text-xs">
                  <span className="text-[#F5F1E8]">{img.caption}</span>
                  <span className="uppercase tracking-[0.18em] text-[#C8A96E]">{img.category}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 11 & 12. LOCATION & NEARBY LANDMARKS */}
      <section className="border-t border-[#F5F1E8]/10 bg-[#14171D] py-20 lg:py-24">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <SectionEyebrow label="Location Intelligence" />
          <h2 className="mb-10 mt-3 font-serif text-4xl text-[#F5F1E8]">
            Connectivity &amp; Neighborhood Landmarks
          </h2>
          <InteractiveLocationMap
            projectName={project.name}
            location={project.location}
            latitude={project.latitude}
            longitude={project.longitude}
            landmarks={project.nearbyLandmarks}
          />
        </div>
      </section>

      {/* 13. CONSTRUCTION UPDATES */}
      <section className="border-t border-[#F5F1E8]/10 bg-[#101216] py-20">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <SectionEyebrow label="Engineering Progress" />
              <h2 className="mt-3 font-serif text-4xl text-[#F5F1E8]">Construction Updates</h2>
              <p className="mt-3 text-sm text-[#A5A5A5]">{project.currentStage}</p>
              <div className="mt-6 border border-[#C8A96E]/30 bg-[#191D24] p-6">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs uppercase tracking-[0.2em] text-[#A5A5A5]">
                    Overall Completion
                  </span>
                  <span className="font-serif text-4xl text-[#C8A96E]">
                    {project.constructionProgress}%
                  </span>
                </div>
                <div className="mt-3 h-1.5 w-full bg-[#101216]">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${project.constructionProgress}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.2, ease: EASE_LUXURY }}
                    className="h-full bg-[#C8A96E]"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-8">
              {project.constructionUpdates.map((upd) => (
                <div
                  key={upd.id}
                  className="border border-[#F5F1E8]/10 bg-[#191D24]/60 p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs text-[#C8A96E]">{upd.updateDate}</span>
                    <span className="border border-[#F5F1E8]/15 px-2.5 py-0.5 font-mono text-[11px] text-[#F5F1E8]">
                      Milestone {upd.progressPercent}%
                    </span>
                  </div>
                  <h3 className="mt-2 font-serif text-2xl text-[#F5F1E8]">{upd.milestoneTitle}</h3>
                  <p className="mt-2 text-sm text-[#A5A5A5]">{upd.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 16 & 17. SCHEDULE A SITE VISIT & ENQUIRY */}
      <section id="schedule-visit" className="border-t border-[#C8A96E]/25 bg-[#191D24] py-20 lg:py-28">
        <div className="mx-auto max-w-[1100px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <SectionEyebrow label="Private Viewing" />
              <h2 className="mt-4 font-serif text-4xl text-[#F5F1E8]">
                Schedule a Site Visit
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#A5A5A5]">
                Experience {project.name} privately with an AUREVIA Advisory Director. Walk the
                materiality gallery, review floor plates, and inspect active structural milestones.
              </p>

              <div className="mt-8 border-t border-[#F5F1E8]/10 pt-6">
                <p className="text-xs uppercase tracking-[0.2em] text-[#C8A96E]">
                  Prefer Full Financial &amp; Configuration Matching?
                </p>
                <Link
                  to={`/enquire?project=${project.slug}`}
                  className="mt-3 inline-block border border-[#C8A96E] px-6 py-3 text-xs uppercase tracking-[0.2em] text-[#C8A96E] hover:bg-[#C8A96E] hover:text-[#101216]"
                >
                  Open Multi-Step Enquiry Portal
                </Link>
              </div>
            </div>

            <div className="border border-[#C8A96E]/30 bg-[#101216] p-7 sm:p-9 lg:col-span-7">
              {visitRef ? (
                <SubmissionConfirmation
                  compact
                  eyebrow="Private Viewing Scheduled"
                  title="We Have Received Your Site Visit Request"
                  subtitle={`Thank you, ${visitorName}. Your private walkthrough request for ${project.name} is logged.`}
                  referenceId={visitRef}
                  advisoryNote="Our gallery concierge will reach out shortly to confirm your slot, private parking/chauffeur arrival, and materiality lounge briefing."
                  details={[
                    { label: 'Preferred Schedule', value: `${visitDate} • ${visitSlot}` },
                    { label: 'Guests', value: `${guests} Guest${guests > 1 ? 's' : ''}` },
                  ]}
                  onReset={() => setVisitRef(null)}
                  resetLabel="Modify / Request Another Slot"
                />
              ) : (
                <form onSubmit={handleSiteVisitSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                        Visitor Name *
                      </label>
                      <input
                        type="text"
                        value={visitorName}
                        onChange={(e) => setVisitorName(e.target.value)}
                        className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3.5 py-2.5 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                        Mobile (India) *
                      </label>
                      <input
                        type="tel"
                        value={visitorMobile}
                        onChange={(e) => setVisitorMobile(e.target.value)}
                        className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3.5 py-2.5 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                        placeholder="+91 98XXX XXXXX"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                        Email *
                      </label>
                      <input
                        type="email"
                        value={visitorEmail}
                        onChange={(e) => setVisitorEmail(e.target.value)}
                        className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3.5 py-2.5 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                        Preferred Date *
                      </label>
                      <input
                        type="date"
                        value={visitDate}
                        onChange={(e) => setVisitDate(e.target.value)}
                        className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3.5 py-2.5 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                        Time Window
                      </label>
                      <select
                        value={visitSlot}
                        onChange={(e) => setVisitSlot(e.target.value)}
                        className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3.5 py-2.5 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                      >
                        <option>10:00 AM – 11:30 AM</option>
                        <option>11:00 AM – 12:30 PM</option>
                        <option>02:30 PM – 04:00 PM</option>
                        <option>04:30 PM – 06:00 PM (Sunset)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                        Number of Guests
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={8}
                        value={guests}
                        onChange={(e) => setGuests(Number(e.target.value) || 1)}
                        className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3.5 py-2.5 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                      Specific Focus (Optional)
                    </label>
                    <input
                      type="text"
                      value={visitNotes}
                      onChange={(e) => setVisitNotes(e.target.value)}
                      placeholder="e.g. Sky Suite mockup, RERA dossier review"
                      className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3.5 py-2.5 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                    />
                  </div>

                  {visitError && <p className="text-xs text-rose-400">{visitError}</p>}

                  <button
                    type="submit"
                    disabled={visitSubmitting}
                    className="w-full bg-[#C8A96E] py-3.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#101216] hover:bg-[#DEC493] disabled:opacity-50"
                  >
                    {visitSubmitting ? 'Submitting Request...' : 'Confirm Site Visit Request'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxIdx !== null && project.images[lightboxIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              className="absolute right-6 top-6 border border-[#F5F1E8]/25 p-2 text-[#F5F1E8] hover:border-[#C8A96E]"
              aria-label="Close gallery"
            >
              <X className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() =>
                setLightboxIdx((lightboxIdx - 1 + project.images.length) % project.images.length)
              }
              className="mr-4 hidden border border-[#F5F1E8]/25 p-3 text-[#F5F1E8] hover:border-[#C8A96E] sm:inline-flex"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="max-w-5xl text-center">
              <img
                src={project.images[lightboxIdx].imageUrl}
                alt={project.images[lightboxIdx].caption}
                className="max-h-[78vh] w-auto object-contain"
              />
              <p className="mt-4 text-sm text-[#F5F1E8]">
                {project.images[lightboxIdx].caption} ({lightboxIdx + 1}/{project.images.length})
              </p>
            </div>

            <button
              type="button"
              onClick={() => setLightboxIdx((lightboxIdx + 1) % project.images.length)}
              className="ml-4 hidden border border-[#F5F1E8]/25 p-3 text-[#F5F1E8] hover:border-[#C8A96E] sm:inline-flex"
              aria-label="Next image"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Architectural Reel Preview Modal */}
      <AnimatePresence>
        {videoOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          >
            <div className="relative w-full max-w-4xl border border-[#C8A96E]/40 bg-[#101216] p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[#C8A96E]">
                    Architectural Cinema Preview
                  </span>
                  <h3 className="font-serif text-2xl text-[#F5F1E8]">{project.videoLabel}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setVideoOpen(false)}
                  className="border border-[#F5F1E8]/20 p-2 text-[#A5A5A5] hover:text-[#F5F1E8]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="relative aspect-video overflow-hidden bg-[#0B0D10]">
                <motion.img
                  src={project.heroImage}
                  alt={project.name}
                  initial={{ scale: 1 }}
                  animate={{ scale: 1.12 }}
                  transition={{ duration: 14, repeat: Infinity, repeatType: 'reverse', ease: 'linear' }}
                  className="h-full w-full object-cover opacity-85"
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/35 p-6 text-center">
                  <span className="border border-[#C8A96E] bg-[#101216]/85 px-4 py-1.5 text-[10px] uppercase tracking-[0.24em] text-[#C8A96E]">
                    Motion Architectural Reel (Simulated Ken Burns Storyboard)
                  </span>
                  <p className="mt-3 max-w-lg font-serif text-2xl italic text-[#F5F1E8]">
                    “{project.tagline}”
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageShell>
  );
}
