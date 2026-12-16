import { motion, useReducedMotion } from 'framer-motion';

const DUST_MOTES = [
  { left: '9%', top: '78%', size: 2, duration: 19, delay: 0 },
  { left: '16%', top: '62%', size: 1.5, duration: 23, delay: 2 },
  { left: '24%', top: '85%', size: 2.5, duration: 21, delay: 4 },
  { left: '34%', top: '70%', size: 1.5, duration: 25, delay: 1 },
  { left: '43%', top: '88%', size: 2, duration: 18, delay: 5 },
  { left: '54%', top: '65%', size: 2, duration: 22, delay: 3 },
  { left: '63%', top: '82%', size: 1.5, duration: 26, delay: 1.5 },
  { left: '72%', top: '74%', size: 2.5, duration: 20, delay: 4.5 },
  { left: '81%', top: '89%', size: 1.5, duration: 24, delay: 2.5 },
  { left: '89%', top: '68%', size: 2, duration: 19, delay: 0.5 },
  { left: '29%', top: '42%', size: 1.5, duration: 24, delay: 6 },
  { left: '68%', top: '48%', size: 2, duration: 21, delay: 3.5 },
];

const DRAFTING_LINES = [
  { left: '14%', duration: 16, delay: 0 },
  { left: '50%', duration: 22, delay: 4 },
  { left: '86%', duration: 18, delay: 8 },
];

/**
 * Restrained architectural ambient layer: drifting champagne light washes,
 * ultra-fine structural elevation hairlines, and slow sunbeam micro-motes.
 */
export function LuxuryAmbientBackground() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[2] overflow-hidden"
    >
      {/* 1. Slow Champagne Light Washes */}
      <motion.div
        animate={
          prefersReducedMotion
            ? undefined
            : {
                x: ['-6%', '8%', '-4%'],
                y: ['-4%', '6%', '-4%'],
                scale: [1, 1.08, 1],
              }
        }
        transition={{ duration: 30, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -left-1/4 -top-1/4 h-[65vh] w-[65vw] rounded-full bg-[radial-gradient(circle,rgba(200,169,110,0.075)_0%,rgba(200,169,110,0)_68%)] blur-3xl"
      />

      <motion.div
        animate={
          prefersReducedMotion
            ? undefined
            : {
                x: ['6%', '-8%', '6%'],
                y: ['4%', '-7%', '4%'],
                scale: [1.04, 0.96, 1.04],
              }
        }
        transition={{ duration: 36, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-1/4 -right-1/4 h-[70vh] w-[70vw] rounded-full bg-[radial-gradient(circle,rgba(222,196,147,0.055)_0%,rgba(222,196,147,0)_70%)] blur-3xl"
      />

      {/* 2. Architectural Proportion Lines & Gliding Light Filaments */}
      {DRAFTING_LINES.map((line) => (
        <div
          key={line.left}
          style={{ left: line.left }}
          className="absolute inset-y-0 w-px bg-[#C8A96E]/[0.045]"
        >
          {!prefersReducedMotion && (
            <motion.div
              initial={{ y: '-20vh', opacity: 0 }}
              animate={{ y: '115vh', opacity: [0, 0.7, 0.7, 0] }}
              transition={{
                duration: line.duration,
                delay: line.delay,
                repeat: Infinity,
                ease: 'linear',
              }}
              className="h-32 w-px bg-gradient-to-b from-transparent via-[#C8A96E]/45 to-transparent"
            />
          )}
        </div>
      ))}

      {/* Subtle Horizontal Architectural Datum Line */}
      <div className="absolute inset-x-0 top-[38%] h-px bg-[#F5F1E8]/[0.03]" />

      {/* 3. Subtle Sunbeam Champagne Micro-Motes */}
      {!prefersReducedMotion &&
        DUST_MOTES.map((mote, i) => (
          <motion.span
            key={i}
            style={{
              left: mote.left,
              top: mote.top,
              width: mote.size,
              height: mote.size,
            }}
            animate={{
              y: [0, -140, -260],
              x: [0, i % 2 === 0 ? 14 : -14, 0],
              opacity: [0, 0.35, 0],
            }}
            transition={{
              duration: mote.duration,
              delay: mote.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute rounded-full bg-[#C8A96E] shadow-[0_0_8px_rgba(200,169,110,0.45)]"
          />
        ))}
    </div>
  );
}

/**
 * Refined geometric architectural compass rings for the cinematic hero backdrop.
 */
export function HeroArchitecturalAura() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute right-[-12%] top-1/2 z-[1] hidden -translate-y-1/2 lg:block"
    >
      <motion.svg
        width="640"
        height="640"
        viewBox="0 0 640 640"
        fill="none"
        animate={prefersReducedMotion ? undefined : { rotate: 360 }}
        transition={{ duration: 140, repeat: Infinity, ease: 'linear' }}
        className="opacity-30"
      >
        <circle
          cx="320"
          cy="320"
          r="290"
          stroke="#C8A96E"
          strokeOpacity="0.22"
          strokeWidth="0.8"
          strokeDasharray="6 14"
        />
        <circle
          cx="320"
          cy="320"
          r="210"
          stroke="#F5F1E8"
          strokeOpacity="0.12"
          strokeWidth="0.7"
        />
        <rect
          x="150"
          y="150"
          width="340"
          height="340"
          stroke="#C8A96E"
          strokeOpacity="0.14"
          strokeWidth="0.7"
        />
      </motion.svg>
    </div>
  );
}
