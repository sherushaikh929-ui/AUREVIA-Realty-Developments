import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, X } from 'lucide-react';
import type { Project } from '../../types';
import { dataService } from '../../services/dataService';
import { isValidEmail, isValidIndianMobile, normalizeIndianMobile } from '../../utils/formatters';
import { trackEvent } from '../../utils/analytics';
import { EASE_LUXURY } from '../motion/constants';

interface EarlyInterestModalProps {
  project: Project | null;
  onClose: () => void;
}

export function EarlyInterestModal({ project, onClose }: EarlyInterestModalProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [city, setCity] = useState('');
  const [configuration, setConfiguration] = useState('');
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [referenceId, setReferenceId] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!project) return;
    if (honeypot) return;

    if (!fullName.trim() || !city.trim()) {
      setError('Please enter your full name and current city.');
      return;
    }
    if (!isValidIndianMobile(mobile)) {
      setError('Please enter a valid 10-digit Indian mobile number (+91 optional).');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!consent) {
      setError('Please acknowledge the Privacy Policy consent to proceed.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const res = await dataService.submitEnquiry({
        fullName: fullName.trim(),
        mobile: normalizeIndianMobile(mobile),
        email: email.trim(),
        currentCity: city.trim(),
        interestedProjectId: project.id,
        interestedProjectName: project.name,
        preferredLocation: project.city,
        configuration: configuration || project.configurations[0]?.name || 'Priority Suite',
        budgetRange: project.priceDisplay,
        purchasePurpose: 'Pre-Launch Priority Access',
        purchaseTimeline: 'Pre-Launch Registration',
        financingPreference: 'To be discussed',
        privacyConsent: true,
        source: 'Upcoming Development — Early Interest Modal',
      });
      trackEvent('early_interest_register', 'Lead Generation', project.name);
      setReferenceId(res.referenceId);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to register interest right now. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.35, ease: EASE_LUXURY }}
            className="relative w-full max-w-lg border border-[#C8A96E]/35 bg-[#101216] p-7 sm:p-9"
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-5 top-5 text-[#A5A5A5] hover:text-[#F5F1E8]"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" />
            </button>

            {referenceId ? (
              <div className="py-6 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-[#C8A96E]" />
                <p className="mt-4 text-[11px] uppercase tracking-[0.26em] text-[#C8A96E]">
                  Priority Registry Confirmed
                </p>
                <h3 className="mt-2 font-serif text-3xl text-[#F5F1E8]">{project.name}</h3>
                <p className="mt-3 text-sm text-[#A5A5A5]">
                  Your early registration reference is{' '}
                  <span className="font-mono text-[#F5F1E8]">{referenceId}</span>. Our advisory
                  director will share private concept dossiers ahead of public launch.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-8 bg-[#C8A96E] px-6 py-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#101216]"
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <p className="text-[10px] uppercase tracking-[0.26em] text-[#C8A96E]">
                  Pre-Launch Priority Registry
                </p>
                <h3 className="mt-1 font-serif text-3xl text-[#F5F1E8]">{project.name}</h3>
                <p className="mt-1 text-xs text-[#A5A5A5]">
                  {project.location} • Proposed Launch: {project.expectedLaunch}
                </p>

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <input
                    type="text"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    className="hidden"
                    tabIndex={-1}
                    aria-hidden="true"
                  />

                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3.5 py-2.5 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                      placeholder="e.g. Arjun Mehra"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                        Mobile (India) *
                      </label>
                      <input
                        type="tel"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3.5 py-2.5 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                        placeholder="+91 98XXX XXXXX"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3.5 py-2.5 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                        placeholder="name@domain.com"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                        Current City *
                      </label>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3.5 py-2.5 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                        placeholder="Mumbai / Bengaluru / NRI"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                        Preferred Suite
                      </label>
                      <select
                        value={configuration}
                        onChange={(e) => setConfiguration(e.target.value)}
                        className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3.5 py-2.5 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                      >
                        {project.configurations.map((cfg) => (
                          <option key={cfg.id} value={cfg.name}>
                            {cfg.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <label className="flex items-start gap-2.5 pt-1 text-xs text-[#A5A5A5]">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 accent-[#C8A96E]"
                    />
                    <span>
                      I consent to AUREVIA contacting me regarding this pre-launch concept under the
                      Privacy Policy.
                    </span>
                  </label>

                  {error && <p className="text-xs text-rose-400">{error}</p>}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-[#C8A96E] py-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#101216] transition-colors hover:bg-[#DEC493] disabled:opacity-50"
                  >
                    {submitting ? 'Registering...' : 'Register Early Interest'}
                  </button>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
