import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { formatIndianNumber } from '../../utils/formatters';

interface AnimatedCounterProps {
  target: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  durationMs?: number;
  delayMs?: number;
  className?: string;
}

/**
 * Counts up from 0 -> target once when scrolled into view using requestAnimationFrame
 * and quintic ease-out, preserving accurate Indian numbering and decimals.
 */
export function AnimatedCounter({
  target,
  decimals = 0,
  prefix = '',
  suffix = '',
  durationMs = 2400,
  delayMs = 0,
  className = '',
}: AnimatedCounterProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const [displayValue, setDisplayValue] = useState<number>(0);
  const [hasCompleted, setHasCompleted] = useState<boolean>(false);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (prefersReducedMotion) {
      hasAnimatedRef.current = true;
      return;
    }

    const node = containerRef.current;
    if (!node) return;

    let rafId = 0;
    let timeoutId = 0;

    const startAnimation = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;

      timeoutId = window.setTimeout(() => {
        const startTime = performance.now();

        const tick = (now: number) => {
          const elapsed = now - startTime;
          const progress = Math.min(elapsed / durationMs, 1);
          // Quintic ease-out for refined, unhurried architectural deceleration
          const eased = 1 - Math.pow(1 - progress, 5);
          const current = target * eased;

          if (progress < 1) {
            setDisplayValue(current);
            rafId = requestAnimationFrame(tick);
          } else {
            setDisplayValue(target);
            setHasCompleted(true);
          }
        };

        rafId = requestAnimationFrame(tick);
      }, delayMs);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            startAnimation();
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
      if (timeoutId) clearTimeout(timeoutId);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [target, durationMs, delayMs, prefersReducedMotion]);

  const activeValue = prefersReducedMotion || hasCompleted ? target : displayValue;
  const rounded =
    decimals > 0
      ? Number(activeValue.toFixed(decimals))
      : Math.round(activeValue);

  return (
    <span ref={containerRef} className={`tabular-nums ${className}`}>
      {prefix}
      {formatIndianNumber(rounded, decimals)}
      {suffix}
    </span>
  );
}
