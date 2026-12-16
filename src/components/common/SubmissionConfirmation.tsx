import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Clock, ShieldCheck } from 'lucide-react';
import { EASE_LUXURY } from '../motion/constants';

interface SummaryDetail {
  label: string;
  value: string;
}

interface SubmissionConfirmationProps {
  eyebrow?: string;
  title: string;
  subtitle: string;
  referenceId: string;
  advisoryNote?: string;
  details?: SummaryDetail[];
  compact?: boolean;
  primaryCta?: { label: string; to: string };
  secondaryCta?: { label: string; to: string };
  onReset?: () => void;
  resetLabel?: string;
}

/**
 * Executive post-submission confirmation card with animated Champagne-Gold
 * checkmark seal, reference dossier ID, and professional advisory follow-up notes.
 */
export function SubmissionConfirmation({
  eyebrow = 'Private Client Advisory • Received',
  title,
  subtitle,
  referenceId,
  advisoryNote = 'Our Senior Private Client Advisory desk has received your dossier and will connect with you within 2 business hours with tailored floor plans and private viewing options.',
  details = [],
  compact = false,
  primaryCta,
  secondaryCta,
  onReset,
  resetLabel = 'Submit Another Request',
}: SubmissionConfirmationProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.48, ease: EASE_LUXURY }}
      className={`border border-[#C8A96E]/45 bg-[#101216] text-center ${
        compact ? 'p-6 sm:p-7' : 'p-8 sm:p-12'
      }`}
    >
      {/* Animated Champagne-Gold Checkmark Seal */}
      <div className="mx-auto flex items-center justify-center">
        <div
          className={`relative flex items-center justify-center border border-[#C8A96E]/45 bg-[#191D24] ${
            compact ? 'h-14 w-14' : 'h-20 w-20'
          }`}
        >
          <svg
            viewBox="0 0 52 52"
            className={compact ? 'h-9 w-9' : 'h-12 w-12'}
            fill="none"
            aria-hidden="true"
          >
            <motion.circle
              cx="26"
              cy="26"
              r="22"
              stroke="#C8A96E"
              strokeWidth="1.6"
              initial={{ pathLength: 0, opacity: 0.3 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.55, ease: EASE_LUXURY }}
            />
            <motion.path
              d="M16 26.5L23 33.5L36.5 19"
              stroke="#C8A96E"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.45, delay: 0.25, ease: EASE_LUXURY }}
            />
          </svg>
        </div>
      </div>

      <p className="mt-5 text-[10px] font-medium uppercase tracking-[0.26em] text-[#C8A96E]">
        {eyebrow}
      </p>

      <h2
        className={`mt-2 font-serif font-normal text-[#F5F1E8] ${
          compact ? 'text-2xl' : 'text-3xl sm:text-4xl'
        }`}
      >
        {title}
      </h2>

      <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#A5A5A5]">{subtitle}</p>

      {/* Reference Tag */}
      <div className="mt-5 inline-flex items-center gap-3 border border-[#C8A96E]/35 bg-[#191D24] px-4 py-2 text-xs">
        <span className="uppercase tracking-[0.18em] text-[#A5A5A5]">Reference ID</span>
        <span className="font-mono font-semibold text-[#C8A96E]">{referenceId}</span>
      </div>

      {/* Details Grid */}
      {details.length > 0 && (
        <div
          className={`mx-auto mt-6 grid max-w-2xl grid-cols-1 gap-3 border-y border-[#F5F1E8]/10 py-5 text-left ${
            details.length >= 2 ? 'sm:grid-cols-2' : ''
          }`}
        >
          {details.map((d) => (
            <div key={d.label} className="bg-[#191D24]/60 px-4 py-3">
              <span className="block text-[10px] uppercase tracking-[0.2em] text-[#A5A5A5]">
                {d.label}
              </span>
              <span className="mt-1 block text-sm font-medium text-[#F5F1E8]">{d.value}</span>
            </div>
          ))}
        </div>
      )}

      {/* Executive Follow-Up Note */}
      <div className="mx-auto mt-6 flex max-w-2xl items-start gap-3 border border-[#F5F1E8]/10 bg-[#191D24]/50 p-4 text-left text-xs leading-relaxed text-[#A5A5A5]">
        <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A96E]" />
        <div>
          <p className="font-medium text-[#F5F1E8]">What Happens Next</p>
          <p className="mt-1">{advisoryNote}</p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-[#A5A5A5]">
        <ShieldCheck className="h-3.5 w-3.5 text-[#C8A96E]" />
        <span>Your contact details are handled strictly under AUREVIA privacy standards.</span>
      </div>

      {/* Actions */}
      {(primaryCta || secondaryCta || onReset) && (
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {primaryCta && (
            <Link
              to={primaryCta.to}
              className="inline-flex items-center gap-2 bg-[#C8A96E] px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#101216] transition-colors hover:bg-[#DEC493]"
            >
              <span>{primaryCta.label}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
          {secondaryCta && (
            <Link
              to={secondaryCta.to}
              className="border border-[#F5F1E8]/25 px-6 py-3 text-xs uppercase tracking-[0.2em] text-[#F5F1E8] transition-colors hover:border-[#C8A96E]"
            >
              {secondaryCta.label}
            </Link>
          )}
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="border border-[#C8A96E]/50 px-5 py-3 text-xs uppercase tracking-[0.18em] text-[#C8A96E] transition-colors hover:bg-[#C8A96E] hover:text-[#101216]"
            >
              {resetLabel}
            </button>
          )}
        </div>
      )}
    </motion.div>
  );
}
