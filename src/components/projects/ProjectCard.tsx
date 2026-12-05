import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Check, MapPin, Plus } from 'lucide-react';
import type { Project } from '../../types';
import { EASE_LUXURY } from '../motion/constants';

interface ProjectCardProps {
  project: Project;
  index?: number;
  isCompared?: boolean;
  onToggleCompare?: (projectId: string) => void;
  onRegisterInterest?: (project: Project) => void;
}

export function ProjectCard({
  project,
  index = 0,
  isCompared = false,
  onToggleCompare,
  onRegisterInterest,
}: ProjectCardProps) {
  const statusLabel =
    project.status === 'completed'
      ? `Completed ${project.completionYear || ''}`
      : project.status === 'ongoing'
        ? `Ongoing • ${project.constructionProgress}%`
        : `Upcoming • ${project.expectedLaunch || 'Pre-Launch'}`;

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.7, delay: (index % 3) * 0.09, ease: EASE_LUXURY }}
      className="group flex flex-col border border-[#F5F1E8]/10 bg-[#191D24]/65 transition-colors duration-500 hover:border-[#C8A96E]/45"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-[#101216]">
        <Link to={`/projects/${project.slug}`} className="block h-full w-full">
          <img
            src={project.heroImage}
            alt={`${project.name} in ${project.location}`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101216]/90 via-[#101216]/15 to-transparent" />
        </Link>

        {/* Top Bar Overlay */}
        <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
          <span className="border border-[#C8A96E]/45 bg-[#101216]/85 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-[#C8A96E] backdrop-blur-md">
            {statusLabel}
          </span>
          <span className="bg-[#101216]/75 px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-[#F5F1E8]/85 backdrop-blur-md">
            {project.propertyType}
          </span>
        </div>

        {/* Bottom Caption Overlay */}
        <div className="pointer-events-none absolute inset-x-5 bottom-4 flex items-end justify-between">
          <div>
            <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-[#F5F1E8]/80">
              <MapPin className="h-3 w-3 text-[#C8A96E]" />
              <span>{project.location}</span>
            </p>
          </div>
          {onToggleCompare && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onToggleCompare(project.id);
              }}
              className={`pointer-events-auto inline-flex items-center gap-1.5 border px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] backdrop-blur-md transition-colors ${
                isCompared
                  ? 'border-[#C8A96E] bg-[#C8A96E] text-[#101216]'
                  : 'border-[#F5F1E8]/25 bg-[#101216]/80 text-[#F5F1E8] hover:border-[#C8A96E]'
              }`}
            >
              {isCompared ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
              <span>{isCompared ? 'Comparing' : 'Compare'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <Link to={`/projects/${project.slug}`}>
            <h3 className="font-serif text-2xl font-medium tracking-wide text-[#F5F1E8] transition-colors group-hover:text-[#C8A96E]">
              {project.name}
            </h3>
          </Link>
          <p className="mt-1 text-xs uppercase tracking-[0.16em] text-[#A5A5A5]">
            {project.subtitle}
          </p>
          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[#A5A5A5]">
            {project.tagline}
          </p>

          {project.servicesAndFacilities && project.servicesAndFacilities.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {project.servicesAndFacilities.slice(0, 3).map((grp) => (
                <span
                  key={grp.category}
                  className="border border-[#F5F1E8]/12 bg-[#101216]/70 px-2 py-0.5 text-[10px] text-[#A5A5A5]"
                >
                  {grp.category.split(' & ')[0]}
                </span>
              ))}
            </div>
          )}

          {project.status === 'ongoing' && (
            <div className="mt-4">
              <div className="flex items-center justify-between text-[11px] text-[#A5A5A5]">
                <span>Construction Progress</span>
                <span className="font-mono text-[#C8A96E]">{project.constructionProgress}%</span>
              </div>
              <div className="mt-1.5 h-1 w-full bg-[#101216]">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${project.constructionProgress}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.1, ease: EASE_LUXURY }}
                  className="h-full bg-[#C8A96E]"
                />
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 border-t border-[#F5F1E8]/10 pt-4">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="block text-[10px] uppercase tracking-[0.18em] text-[#A5A5A5]">
                Configurations
              </span>
              <span className="mt-0.5 block font-medium text-[#F5F1E8]">
                {project.carpetAreaRange}
              </span>
            </div>
            <div>
              <span className="block text-[10px] uppercase tracking-[0.18em] text-[#A5A5A5]">
                Indicative Price
              </span>
              <span className="mt-0.5 block font-medium text-[#C8A96E]">
                {project.priceDisplay}
              </span>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3">
            <Link
              to={`/projects/${project.slug}`}
              className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-[#F5F1E8] transition-colors hover:text-[#C8A96E]"
            >
              <span>View Project</span>
              <ArrowUpRight className="h-4 w-4 text-[#C8A96E] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>

            {project.status === 'upcoming' && onRegisterInterest && (
              <button
                type="button"
                onClick={() => onRegisterInterest(project)}
                className="border border-[#C8A96E]/60 px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] text-[#C8A96E] transition-colors hover:bg-[#C8A96E] hover:text-[#101216]"
              >
                Register Interest
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
