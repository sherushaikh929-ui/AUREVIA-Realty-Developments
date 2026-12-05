import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { dataService } from '../services/dataService';
import type { Project, ProjectStatus } from '../types';
import { PageShell, RevealBlock, SectionEyebrow } from '../components/motion/MotionPrimitives';
import { EASE_LUXURY } from '../components/motion/constants';
import { ProjectCard } from '../components/projects/ProjectCard';
import { EarlyInterestModal } from '../components/projects/EarlyInterestModal';
import { SEOHead } from '../components/common/SEOHead';

interface ProjectsPageProps {
  fixedStatus?: ProjectStatus;
}

const STATUS_META: Record<string, { eyebrow: string; title: string; subtitle: string }> = {
  all: {
    eyebrow: 'Complete Portfolio',
    title: 'Our Developments',
    subtitle:
      'Explore completed landmarks, actively rising towers, and upcoming architectural concepts across India.',
  },
  completed: {
    eyebrow: 'Delivered Landmarks',
    title: 'Completed Projects',
    subtitle:
      'Handed-over residential sanctuaries and estates showcasing AUREVIA’s enduring stone and courtyard craft.',
  },
  ongoing: {
    eyebrow: 'Under Construction',
    title: 'Ongoing Developments',
    subtitle:
      'Active high-rise residential and Grade-A commercial towers with live milestone progress tracking.',
  },
  upcoming: {
    eyebrow: 'Pre-Launch Concepts',
    title: 'Upcoming Projects',
    subtitle:
      'Forthcoming sky-bridge towers and hillside ateliers open for early priority registration.',
  },
};

export function ProjectsPage({ fixedStatus }: ProjectsPageProps) {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>(fixedStatus || 'all');
  const [cityFilter, setCityFilter] = useState<string>('All');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [budgetFilter, setBudgetFilter] = useState<string>('All');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [interestProject, setInterestProject] = useState<Project | null>(null);

  const effectiveStatus = fixedStatus || statusFilter;

  useEffect(() => {
    dataService.getProjects().then(setProjects);
  }, []);

  const cities = useMemo(
    () => ['All', ...Array.from(new Set(projects.map((p) => p.city)))],
    [projects],
  );
  const propertyTypes = [
    'All',
    'Sky Residences',
    'Luxury Penthouses',
    'Integrated Estate',
    'Commercial Tower',
  ];

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      if (effectiveStatus !== 'all' && p.status !== effectiveStatus) return false;
      if (cityFilter !== 'All' && p.city !== cityFilter) return false;
      if (typeFilter !== 'All' && p.propertyType !== typeFilter) return false;
      if (budgetFilter === 'under10' && p.startingPriceInr >= 100000000) return false;
      if (
        budgetFilter === '10to18' &&
        (p.startingPriceInr < 100000000 || p.startingPriceInr > 180000000)
      ) {
        return false;
      }
      if (budgetFilter === '18plus' && p.startingPriceInr <= 180000000) return false;
      return true;
    });
  }, [projects, effectiveStatus, cityFilter, typeFilter, budgetFilter]);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const resetFilters = () => {
    if (!fixedStatus) setStatusFilter('all');
    setCityFilter('All');
    setTypeFilter('All');
    setBudgetFilter('All');
  };

  const meta = STATUS_META[fixedStatus || statusFilter] || STATUS_META.all;

  return (
    <PageShell>
      <SEOHead
        title={meta.title}
        description={meta.subtitle}
        canonicalPath={fixedStatus ? `/projects/${fixedStatus}` : '/projects'}
      />

      {/* Header */}
      <section className="border-b border-[#F5F1E8]/10 bg-[#101216] pb-14 pt-36">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <RevealBlock>
            <SectionEyebrow label={meta.eyebrow} />
            <h1 className="mt-4 font-serif text-5xl font-normal text-[#F5F1E8] sm:text-6xl">
              {meta.title}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#A5A5A5]">{meta.subtitle}</p>

            {/* Quick Category Nav */}
            <div className="mt-8 flex flex-wrap gap-2">
              {[
                { label: 'All Developments', path: '/projects', key: 'all' },
                { label: 'Completed', path: '/projects/completed', key: 'completed' },
                { label: 'Ongoing', path: '/projects/ongoing', key: 'ongoing' },
                { label: 'Upcoming', path: '/projects/upcoming', key: 'upcoming' },
              ].map((tab) => {
                const active = (fixedStatus || statusFilter) === tab.key;
                return (
                  <Link
                    key={tab.key}
                    to={tab.path}
                    className={`border px-4 py-2 text-[11px] uppercase tracking-[0.2em] transition-colors ${
                      active
                        ? 'border-[#C8A96E] bg-[#C8A96E] text-[#101216]'
                        : 'border-[#F5F1E8]/15 text-[#A5A5A5] hover:border-[#C8A96E]/50 hover:text-[#F5F1E8]'
                    }`}
                  >
                    {tab.label}
                  </Link>
                );
              })}
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="border-b border-[#F5F1E8]/10 bg-[#14171D] py-6">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {!fixedStatus && (
              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-[#A5A5A5]">
                  Status
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#101216] px-3 py-2.5 text-xs text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                >
                  <option value="all">All Statuses</option>
                  <option value="completed">Completed</option>
                  <option value="ongoing">Ongoing</option>
                  <option value="upcoming">Upcoming</option>
                </select>
              </div>
            )}

            <div>
              <label className="block text-[10px] uppercase tracking-[0.2em] text-[#A5A5A5]">
                Location
              </label>
              <select
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#101216] px-3 py-2.5 text-xs text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
              >
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c === 'All' ? 'All Cities' : c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.2em] text-[#A5A5A5]">
                Property Type
              </label>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#101216] px-3 py-2.5 text-xs text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
              >
                {propertyTypes.map((t) => (
                  <option key={t} value={t}>
                    {t === 'All' ? 'All Typologies' : t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.2em] text-[#A5A5A5]">
                Indicative Budget
              </label>
              <select
                value={budgetFilter}
                onChange={(e) => setBudgetFilter(e.target.value)}
                className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#101216] px-3 py-2.5 text-xs text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
              >
                <option value="All">All Budgets</option>
                <option value="under10">Under ₹10 Cr</option>
                <option value="10to18">₹10 Cr – ₹18 Cr</option>
                <option value="18plus">₹18 Cr+</option>
              </select>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs text-[#A5A5A5]">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#C8A96E]" />
                {filteredProjects.length} Result{filteredProjects.length === 1 ? '' : 's'}
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#C8A96E] hover:text-[#F5F1E8]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Grid */}
      <section className="bg-[#101216] py-16 lg:py-24">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          {filteredProjects.length === 0 ? (
            <div className="border border-[#F5F1E8]/10 bg-[#191D24]/60 p-14 text-center">
              <h2 className="font-serif text-3xl text-[#F5F1E8]">
                No Developments Match Selected Criteria
              </h2>
              <p className="mt-2 text-sm text-[#A5A5A5]">
                Adjust your location, typology, or budget filter to view additional AUREVIA
                residences.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 border border-[#C8A96E] px-6 py-2.5 text-xs uppercase tracking-[0.2em] text-[#C8A96E]"
              >
                Show All Developments
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {filteredProjects.map((project, index) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  index={index}
                  isCompared={compareIds.includes(project.id)}
                  onToggleCompare={toggleCompare}
                  onRegisterInterest={setInterestProject}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Compare Tray */}
      <AnimatePresence>
        {compareIds.length > 0 && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE_LUXURY }}
            className="fixed bottom-5 left-1/2 z-40 flex w-[92%] max-w-2xl -translate-x-1/2 items-center justify-between gap-4 border border-[#C8A96E]/60 bg-[#101216]/96 px-5 py-3.5 shadow-2xl backdrop-blur-xl"
          >
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="uppercase tracking-[0.2em] text-[#C8A96E]">
                Compare ({compareIds.length}/3):
              </span>
              {compareIds.map((id) => {
                const p = projects.find((item) => item.id === id);
                return (
                  <span
                    key={id}
                    className="inline-flex items-center gap-1.5 border border-[#F5F1E8]/15 bg-[#191D24] px-2.5 py-1 text-[11px] text-[#F5F1E8]"
                  >
                    {p?.name}
                    <button
                      type="button"
                      onClick={() => toggleCompare(id)}
                      className="text-[#A5A5A5] hover:text-[#F5F1E8]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => navigate(`/tools?tab=compare&ids=${compareIds.join(',')}`)}
              className="inline-flex shrink-0 items-center gap-2 bg-[#C8A96E] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#101216]"
            >
              <span>Compare Now</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <EarlyInterestModal project={interestProject} onClose={() => setInterestProject(null)} />
    </PageShell>
  );
}
