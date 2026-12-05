import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';

import { EASE_LUXURY } from './constants';

export function AureviaLoadingCurtain() {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState<boolean>(() => {
    if (prefersReducedMotion) return false;
    try {
      return !sessionStorage.getItem('aurevia_intro_seen');
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => {
      setVisible(false);
      try {
        sessionStorage.setItem('aurevia_intro_seen', '1');
      } catch {
        // ignore
      }
    }, 1550);
    return () => clearTimeout(timer);
  }, [visible]);

  const dismiss = () => {
    setVisible(false);
    try {
      sessionStorage.setItem('aurevia_intro_seen', '1');
    } catch {
      // ignore
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.8, ease: EASE_LUXURY }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#101216] px-6"
          aria-label="Aurevia introductory reveal"
        >
          <div className="flex flex-col items-center">
            <svg width="68" height="68" viewBox="0 0 64 64" fill="none" className="mb-6">
              <motion.rect
                x="6"
                y="6"
                width="52"
                height="52"
                stroke="#C8A96E"
                strokeWidth="1.2"
                initial={{ pathLength: 0, opacity: 0.3 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.9, ease: EASE_LUXURY }}
              />
              <motion.path
                d="M19 47L32 16L45 47"
                stroke="#F5F1E8"
                strokeWidth="1.5"
                strokeLinecap="square"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.85, delay: 0.15, ease: EASE_LUXURY }}
              />
              <motion.path
                d="M23.5 37H40.5"
                stroke="#C8A96E"
                strokeWidth="1.4"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.55, delay: 0.45, ease: EASE_LUXURY }}
              />
            </svg>

            <motion.div
              initial={{ opacity: 0, letterSpacing: '0.45em' }}
              animate={{ opacity: 1, letterSpacing: '0.32em' }}
              transition={{ duration: 0.8, delay: 0.25, ease: EASE_LUXURY }}
              className="font-serif text-2xl sm:text-3xl tracking-[0.32em] text-[#F5F1E8]"
            >
              AUREVIA
            </motion.div>
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5, ease: EASE_LUXURY }}
              className="mt-3 text-[11px] uppercase tracking-[0.28em] text-[#C8A96E]"
            >
              Building Tomorrow. Creating Legacies.
            </motion.p>
          </div>

          <button
            type="button"
            onClick={dismiss}
            className="mt-12 text-[10px] uppercase tracking-[0.25em] text-[#A5A5A5] transition-colors hover:text-[#F5F1E8]"
          >
            Enter
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface RevealBlockProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}

export function RevealBlock({ children, delay = 0, className = '', y = 24 }: RevealBlockProps) {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.75, delay, ease: EASE_LUXURY }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface RevealImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  delay?: number;
}

export function RevealImage({
  src,
  alt,
  className = '',
  aspectClass = 'aspect-[16/10]',
  delay = 0,
}: RevealImageProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className={`relative overflow-hidden bg-[#191D24] ${aspectClass} ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        initial={
          prefersReducedMotion
            ? { opacity: 1 }
            : { opacity: 0.2, scale: 1.08, clipPath: 'inset(8% 0% 8% 0%)' }
        }
        whileInView={{ opacity: 1, scale: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 1.05, delay, ease: EASE_LUXURY }}
        className="h-full w-full object-cover"
      />
    </div>
  );
}

interface ParallaxHeroMediaProps {
  src: string;
  alt: string;
  className?: string;
}

export function ParallaxHeroMedia({ src, alt, className = '' }: ParallaxHeroMediaProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '16%']);

  return (
    <div ref={ref} className={`absolute inset-0 overflow-hidden ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        style={prefersReducedMotion ? undefined : { y }}
        initial={prefersReducedMotion ? undefined : { scale: 1.12 }}
        animate={prefersReducedMotion ? undefined : { scale: 1.03 }}
        transition={{ duration: 10, ease: 'easeOut' }}
        className="h-full w-full object-cover will-change-transform"
      />
    </div>
  );
}

export function PageShell({ children }: { children: ReactNode }) {
  const prefersReducedMotion = useReducedMotion();
  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReducedMotion ? undefined : { opacity: 0 }}
      transition={{ duration: 0.45, ease: EASE_LUXURY }}
    >
      {children}
    </motion.div>
  );
}

interface SectionEyebrowProps {
  label: string;
  align?: 'left' | 'center';
}

export function SectionEyebrow({ label, align = 'left' }: SectionEyebrowProps) {
  return (
    <div
      className={`flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] text-[#C8A96E] ${
        align === 'center' ? 'justify-center' : ''
      }`}
    >
      <span className="h-px w-8 bg-[#C8A96E]/60" />
      <span>{label}</span>
      {align === 'center' && <span className="h-px w-8 bg-[#C8A96E]/60" />}
    </div>
  );
}
