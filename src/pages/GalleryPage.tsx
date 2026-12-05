import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { dataService } from '../services/dataService';
import type { Project } from '../types';
import { EASE_LUXURY } from '../components/motion/constants';
import { PageShell, RevealBlock, SectionEyebrow } from '../components/motion/MotionPrimitives';
import { SEOHead } from '../components/common/SEOHead';

interface GalleryEntry {
  id: string;
  imageUrl: string;
  caption: string;
  category: 'Exterior' | 'Interiors' | 'Amenities' | 'Arrival' | 'Materiality';
  projectName: string;
  projectSlug: string;
  location: string;
}

const SIGNATURE_CURATION: GalleryEntry[] = [
  {
    id: 'cur-1',
    imageUrl: '/images/hero-skyscraper.jpg',
    caption: 'Cantilevered glass terraces and warm limestone vertical fins at twilight',
    category: 'Exterior',
    projectName: 'AUREVIA CELESTIA',
    projectSlug: 'aurevia-celestia',
    location: 'Worli Sea Face, Mumbai',
  },
  {
    id: 'cur-2',
    imageUrl: '/images/penthouse-living.jpg',
    caption: 'Double-height coastal penthouse salon in travertine and smoked walnut',
    category: 'Interiors',
    projectName: 'AUREVIA SOVEREIGN',
    projectSlug: 'aurevia-sovereign',
    location: 'Pali Hill, Bandra West',
  },
  {
    id: 'cur-3',
    imageUrl: '/images/sky-infinity-pool.jpg',
    caption: '55th-floor cantilevered infinity edge sky-pool overlooking the horizon',
    category: 'Amenities',
    projectName: 'AUREVIA CELESTIA',
    projectSlug: 'aurevia-celestia',
    location: 'Worli Sea Face, Mumbai',
  },
  {
    id: 'cur-4',
    imageUrl: '/images/marble-lobby.jpg',
    caption: 'Monumental bookmatched ivory travertine arrival hall with bronze fins',
    category: 'Arrival',
    projectName: 'AUREVIA CELESTIA',
    projectSlug: 'aurevia-celestia',
    location: 'Worli Sea Face, Mumbai',
  },
  {
    id: 'cur-5',
    imageUrl: '/images/courtyard-estate.jpg',
    caption: 'Sandstone pavilions and mirror-still black basalt reflecting water court',
    category: 'Exterior',
    projectName: 'AUREVIA VERDANT',
    projectSlug: 'aurevia-verdant',
    location: 'Sadashivanagar, Bengaluru',
  },
  {
    id: 'cur-6',
    imageUrl: '/images/commercial-atrium.jpg',
    caption: 'Grade-A commercial headquarters tower with champagne-bronze diagrid facade',
    category: 'Exterior',
    projectName: 'AUREVIA MONOLITH',
    projectSlug: 'aurevia-monolith',
    location: 'Golf Course Road, Gurugram',
  },
  {
    id: 'cur-7',
    imageUrl: '/images/upcoming-towers.jpg',
    caption: 'Twin waterfront residential towers linked by a suspended sky-garden bridge',
    category: 'Exterior',
    projectName: 'AUREVIA HORIZON',
    projectSlug: 'aurevia-horizon',
    location: 'Marine Drive, Kochi',
  },
  {
    id: 'cur-8',
    imageUrl: '/images/material-studio.jpg',
    caption: 'Honed Italian travertine, brushed bronze profiles, and smoked walnut archive',
    category: 'Materiality',
    projectName: 'AUREVIA ATELIER',
    projectSlug: 'aurevia-atelier',
    location: 'Jubilee Hills, Hyderabad',
  },
  {
    id: 'cur-9',
    imageUrl: '/images/spa-sauna.jpg',
    caption: 'Basalt stone vitality plunge pool and glass-enclosed cedar sauna sanctuary',
    category: 'Amenities',
    projectName: 'AUREVIA CELESTIA',
    projectSlug: 'aurevia-celestia',
    location: 'Worli Sea Face, Mumbai',
  },
  {
    id: 'cur-10',
    imageUrl: '/images/rooftop-lounge.jpg',
    caption: 'Rooftop members’ sky club with sunken firepit lounge and skyline dining bar',
    category: 'Amenities',
    projectName: 'AUREVIA SOVEREIGN',
    projectSlug: 'aurevia-sovereign',
    location: 'Pali Hill, Bandra West',
  },
  {
    id: 'cur-11',
    imageUrl: '/images/detail-skyline-terrace.jpg',
    caption: 'Frameless dusk glazing opening toward uninterrupted metropolitan views',
    category: 'Interiors',
    projectName: 'AUREVIA SOVEREIGN',
    projectSlug: 'aurevia-sovereign',
    location: 'Pali Hill, Bandra West',
  },
  {
    id: 'cur-12',
    imageUrl: '/images/detail-pool-cabana.jpg',
    caption: 'Blue-hour infinity pool coping and private sky cabana lounging deck',
    category: 'Amenities',
    projectName: 'AUREVIA HORIZON',
    projectSlug: 'aurevia-horizon',
    location: 'Marine Drive, Kochi',
  },
  {
    id: 'cur-13',
    imageUrl: '/images/detail-travertine-desk.jpg',
    caption: 'Sculptural stone concierge reception framed by fluted bronze louvers',
    category: 'Arrival',
    projectName: 'AUREVIA MONOLITH',
    projectSlug: 'aurevia-monolith',
    location: 'Golf Course Road, Gurugram',
  },
  {
    id: 'cur-14',
    imageUrl: '/images/detail-water-pavilion.jpg',
    caption: 'Floating sandstone pavers suspended across the black basalt water court',
    category: 'Exterior',
    projectName: 'AUREVIA VERDANT',
    projectSlug: 'aurevia-verdant',
    location: 'Sadashivanagar, Bengaluru',
  },
];

export function GalleryPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [category, setCategory] = useState<string>('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    dataService.getProjects().then(setProjects);
  }, []);

  const entries = useMemo<GalleryEntry[]>(() => {
    const seenUrls = new Set<string>(SIGNATURE_CURATION.map((e) => e.imageUrl));
    const extra: GalleryEntry[] = [];

    for (const proj of projects) {
      for (const img of proj.images) {
        if (!seenUrls.has(img.imageUrl)) {
          seenUrls.add(img.imageUrl);
          extra.push({
            id: `${proj.id}-${img.id}`,
            imageUrl: img.imageUrl,
            caption: img.caption || proj.tagline,
            category: img.category,
            projectName: proj.name,
            projectSlug: proj.slug,
            location: proj.location,
          });
        }
      }
    }
    return [...SIGNATURE_CURATION, ...extra];
  }, [projects]);

  const categories = ['All', 'Exterior', 'Interiors', 'Amenities', 'Arrival', 'Materiality'];
  const filtered =
    category === 'All' ? entries : entries.filter((e) => e.category === category);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((prev) => (prev !== null ? (prev + 1) % filtered.length : null));
      if (e.key === 'ArrowLeft')
        setLightboxIdx((prev) => (prev !== null ? (prev - 1 + filtered.length) % filtered.length : null));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, filtered.length]);

  return (
    <PageShell>
      <SEOHead
        title="Architectural Gallery"
        description="Explore AUREVIA’s curated visual archive of luxury residential towers, double-height penthouses, basalt water courts, and travertine arrival halls."
        canonicalPath="/gallery"
      />

      {/* Header */}
      <section className="border-b border-[#F5F1E8]/10 bg-[#101216] pb-14 pt-36">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <RevealBlock>
            <SectionEyebrow label="Visual Archive" />
            <h1 className="mt-4 font-serif text-5xl font-normal text-[#F5F1E8] sm:text-6xl">
              Architectural &amp; Lifestyle Gallery
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#A5A5A5]">
              A curated monograph of AUREVIA facades, sky clubs, arrival galleries, and material
              studies. Select any plate to inspect in full-screen lightbox view.
            </p>

            <div className="mt-8 flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    setLightboxIdx(null);
                  }}
                  className={`border px-4 py-2 text-[11px] uppercase tracking-[0.2em] transition-colors ${
                    category === cat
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

      {/* Editorial Grid */}
      <section className="bg-[#14171D] py-16 lg:py-24">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {filtered.map((item, idx) => (
              <motion.article
                key={item.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: idx * 0.05, ease: EASE_LUXURY }}
                className={`group flex flex-col border border-[#F5F1E8]/10 bg-[#101216] transition-colors hover:border-[#C8A96E]/45 ${
                  idx % 3 === 0 ? 'md:col-span-2' : ''
                }`}
              >
                <div className="relative overflow-hidden bg-[#0D0F13]">
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    className={`block w-full overflow-hidden text-left focus:outline-none ${
                      idx % 3 === 0 ? 'aspect-[21/9]' : 'aspect-[16/10]'
                    }`}
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.caption}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#101216]/80 via-transparent to-transparent opacity-70 transition-opacity group-hover:opacity-90" />
                    <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 border border-[#F5F1E8]/25 bg-[#101216]/80 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-[#F5F1E8] backdrop-blur-md">
                      <Expand className="h-3 w-3 text-[#C8A96E]" />
                      <span>Expand</span>
                    </span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 p-6">
                  <div>
                    <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.22em] text-[#C8A96E]">
                      <span>{item.category}</span>
                      <span className="text-[#A5A5A5]">•</span>
                      <span className="text-[#A5A5A5]">{item.location}</span>
                    </div>
                    <h2 className="mt-1.5 font-serif text-2xl text-[#F5F1E8]">{item.caption}</h2>
                  </div>

                  <Link
                    to={`/projects/${item.projectSlug}`}
                    className="inline-flex items-center gap-1.5 border border-[#C8A96E]/45 px-4 py-2 text-[11px] uppercase tracking-[0.18em] text-[#C8A96E] transition-colors hover:bg-[#C8A96E] hover:text-[#101216]"
                  >
                    <span>{item.projectName}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIdx !== null && filtered[lightboxIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/94 p-4 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              className="absolute right-6 top-6 border border-[#F5F1E8]/25 p-2.5 text-[#F5F1E8] hover:border-[#C8A96E]"
              aria-label="Close lightbox"
            >
              <X className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() =>
                setLightboxIdx((lightboxIdx - 1 + filtered.length) % filtered.length)
              }
              className="mr-4 hidden border border-[#F5F1E8]/25 p-3 text-[#F5F1E8] hover:border-[#C8A96E] sm:inline-flex"
              aria-label="Previous plate"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="max-w-5xl text-center">
              <img
                src={filtered[lightboxIdx].imageUrl}
                alt={filtered[lightboxIdx].caption}
                className="max-h-[76vh] w-auto object-contain"
              />
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-left">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[#C8A96E]">
                    {filtered[lightboxIdx].projectName} • {filtered[lightboxIdx].category}
                  </span>
                  <p className="mt-1 text-sm text-[#F5F1E8]">{filtered[lightboxIdx].caption}</p>
                </div>
                <span className="font-mono text-xs text-[#A5A5A5]">
                  {String(lightboxIdx + 1).padStart(2, '0')} /{' '}
                  {String(filtered.length).padStart(2, '0')}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setLightboxIdx((lightboxIdx + 1) % filtered.length)}
              className="ml-4 hidden border border-[#F5F1E8]/25 p-3 text-[#F5F1E8] hover:border-[#C8A96E] sm:inline-flex"
              aria-label="Next plate"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </PageShell>
  );
}
