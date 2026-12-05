import { useState } from 'react';
import { motion } from 'framer-motion';
import { Compass, ExternalLink, MapPin, Navigation } from 'lucide-react';
import type { NearbyLandmark } from '../../types';

interface InteractiveLocationMapProps {
  projectName: string;
  location: string;
  latitude: number;
  longitude: number;
  landmarks: NearbyLandmark[];
}

export function InteractiveLocationMap({
  projectName,
  location,
  latitude,
  longitude,
  landmarks,
}: InteractiveLocationMapProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeLandmark, setActiveLandmark] = useState<NearbyLandmark | null>(landmarks[0] || null);

  const categories = ['All', ...Array.from(new Set(landmarks.map((l) => l.category)))];
  const visible =
    selectedCategory === 'All'
      ? landmarks
      : landmarks.filter((l) => l.category === selectedCategory);

  const googleMapsUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Interactive Architectural Grid Map */}
      <div className="relative overflow-hidden border border-[#F5F1E8]/12 bg-[#0D0F13] p-5 lg:col-span-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#C8A96E]">
            <Compass className="h-4 w-4" />
            <span>Proximity &amp; Connectivity Grid (Illustrative)</span>
          </div>
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5] hover:text-[#C8A96E]"
          >
            <span>
              {latitude.toFixed(4)}° N, {longitude.toFixed(4)}° E
            </span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        {/* Category Filter Tabs */}
        <div className="mb-4 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`border px-3 py-1 text-[10px] uppercase tracking-[0.18em] transition-colors ${
                selectedCategory === cat
                  ? 'border-[#C8A96E] bg-[#C8A96E] text-[#101216]'
                  : 'border-[#F5F1E8]/15 text-[#A5A5A5] hover:border-[#C8A96E]/50 hover:text-[#F5F1E8]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Map Canvas */}
        <div className="relative h-80 w-full overflow-hidden border border-[#F5F1E8]/10 bg-[#13171E]">
          {/* Subtle Architectural Grid Lines & Concentric Radius Rings */}
          <svg
            className="absolute inset-0 h-full w-full opacity-35"
            viewBox="0 0 800 400"
            preserveAspectRatio="none"
          >
            <defs>
              <pattern id="aurevia-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#C8A96E" strokeOpacity="0.16" strokeWidth="0.7" />
              </pattern>
            </defs>
            <rect width="800" height="400" fill="url(#aurevia-grid)" />
            <circle cx="400" cy="200" r="85" fill="none" stroke="#C8A96E" strokeOpacity="0.25" strokeDasharray="4 4" />
            <circle cx="400" cy="200" r="165" fill="none" stroke="#C8A96E" strokeOpacity="0.15" strokeDasharray="4 6" />
            {/* Connector Line to Active Landmark */}
            {activeLandmark && (
              <line
                x1="400"
                y1="200"
                x2={(activeLandmark.xPercent / 100) * 800}
                y2={(activeLandmark.yPercent / 100) * 400}
                stroke="#C8A96E"
                strokeWidth="1.5"
                strokeOpacity="0.7"
              />
            )}
          </svg>

          {/* Center Pin: Project Site */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
            <div className="relative flex h-10 w-10 items-center justify-center border border-[#C8A96E] bg-[#101216] shadow-[0_0_24px_rgba(200,169,110,0.45)]">
              <span className="font-serif text-base text-[#C8A96E]">A</span>
            </div>
            <span className="mt-1.5 inline-block whitespace-nowrap bg-[#101216]/95 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F5F1E8]">
              {projectName}
            </span>
          </div>

          {/* Landmark Markers */}
          {visible.map((lm) => {
            const isSelected = activeLandmark?.name === lm.name;
            return (
              <motion.button
                key={lm.name}
                type="button"
                whileHover={{ scale: 1.08 }}
                onClick={() => setActiveLandmark(lm)}
                style={{ left: `${lm.xPercent}%`, top: `${lm.yPercent}%` }}
                className="group absolute -translate-x-1/2 -translate-y-1/2 text-left focus:outline-none"
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center border transition-colors ${
                    isSelected
                      ? 'border-[#C8A96E] bg-[#C8A96E] text-[#101216]'
                      : 'border-[#F5F1E8]/35 bg-[#101216]/90 text-[#C8A96E] group-hover:border-[#C8A96E]'
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5" />
                </span>
                <span
                  className={`mt-1 block whitespace-nowrap px-1.5 py-0.5 text-[10px] ${
                    isSelected
                      ? 'bg-[#C8A96E] font-semibold text-[#101216]'
                      : 'bg-[#101216]/85 text-[#F5F1E8]'
                  }`}
                >
                  {lm.name}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Active Landmark Summary Strip */}
        {activeLandmark && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#F5F1E8]/10 pt-3 text-xs">
            <div>
              <span className="text-[10px] uppercase tracking-[0.18em] text-[#C8A96E]">
                {activeLandmark.category}
              </span>
              <p className="font-medium text-[#F5F1E8]">{activeLandmark.name}</p>
            </div>
            <div className="flex items-center gap-4 font-mono text-[#F5F1E8]">
              <span>{activeLandmark.distance}</span>
              <span className="text-[#C8A96E]">{activeLandmark.driveTime} drive</span>
            </div>
          </div>
        )}
      </div>

      {/* Verified Landmarks Directory */}
      <div className="flex flex-col justify-between border border-[#F5F1E8]/12 bg-[#191D24]/60 p-6 lg:col-span-5">
        <div>
          <p className="text-[10px] uppercase tracking-[0.24em] text-[#C8A96E]">
            Address &amp; Connectivity
          </p>
          <h4 className="mt-1 font-serif text-2xl text-[#F5F1E8]">{location}</h4>

          <div className="mt-6 space-y-3">
            {visible.map((lm) => {
              const active = activeLandmark?.name === lm.name;
              return (
                <button
                  key={lm.name}
                  type="button"
                  onClick={() => setActiveLandmark(lm)}
                  className={`flex w-full items-center justify-between border px-4 py-3 text-left transition-colors ${
                    active
                      ? 'border-[#C8A96E] bg-[#101216]'
                      : 'border-[#F5F1E8]/10 bg-[#101216]/40 hover:border-[#F5F1E8]/25'
                  }`}
                >
                  <div>
                    <span className="block text-[10px] uppercase tracking-[0.18em] text-[#C8A96E]">
                      {lm.category}
                    </span>
                    <span className="text-sm text-[#F5F1E8]">{lm.name}</span>
                  </div>
                  <div className="text-right font-mono text-xs">
                    <span className="block text-[#F5F1E8]">{lm.distance}</span>
                    <span className="text-[#A5A5A5]">{lm.driveTime}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex items-center justify-center gap-2 border border-[#C8A96E]/60 py-3 text-xs uppercase tracking-[0.2em] text-[#C8A96E] transition-colors hover:bg-[#C8A96E] hover:text-[#101216]"
        >
          <Navigation className="h-3.5 w-3.5" />
          <span>Open Location Coordinates</span>
        </a>
      </div>
    </div>
  );
}
