import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Briefcase, CheckCircle2, MapPin, X } from 'lucide-react';
import {
  PageShell,
  RevealBlock,
  SectionEyebrow,
} from '../components/motion/MotionPrimitives';
import { EASE_LUXURY } from '../components/motion/constants';
import { SEOHead } from '../components/common/SEOHead';
import { dataService } from '../services/dataService';
import { isValidEmail } from '../utils/formatters';

interface RoleOpening {
  id: string;
  title: string;
  department: string;
  location: string;
  experience: string;
  summary: string;
}

const OPENINGS: RoleOpening[] = [
  {
    id: 'role-1',
    title: 'Senior Design Architect — High-Rise Facades',
    department: 'Architecture & Design',
    location: 'Mumbai HQ',
    experience: '8–12 Years',
    summary:
      'Lead unitized curtain-wall detailing, stone cladding coordination, and penthouse proportioning alongside international consultants.',
  },
  {
    id: 'role-2',
    title: 'Director — Private Client Advisory',
    department: 'Luxury Sales & Advisory',
    location: 'Mumbai / Bengaluru',
    experience: '7–10 Years',
    summary:
      'Represent AUREVIA’s ultra-prime residential allocations to UHNW families, family offices, and global diaspora patrons.',
  },
  {
    id: 'role-3',
    title: 'Principal Structural & MEP QA Engineer',
    department: 'Engineering & Delivery',
    location: 'Gurugram',
    experience: '10+ Years',
    summary:
      'Govern post-tensioned structural execution, seismic safety, and LEED/IGBC sustainability benchmarks on Grade-A towers.',
  },
  {
    id: 'role-4',
    title: 'Materiality & Interior Curation Specialist',
    department: 'Atelier Studio',
    location: 'Bengaluru',
    experience: '5–8 Years',
    summary:
      'Curate quarry-lot stone blocks, acoustic timbers, and architectural hardware mockups inside AUREVIA experience lounges.',
  },
];

export function CareersPage() {
  const [selectedRole, setSelectedRole] = useState<RoleOpening | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleApply = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedRole) return;
    if (!name.trim() || !isValidEmail(email)) {
      setError('Please provide your full name and a valid email address.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await dataService.submitCareerApplication({
        roleTitle: selectedRole.title,
        fullName: name.trim(),
        email: email.trim(),
        portfolioUrl: portfolioUrl.trim() || undefined,
        coverNote: note.trim() || undefined,
      });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageShell>
      <SEOHead
        title="Careers — Join the Practice"
        description="Explore open architectural, structural engineering, and luxury advisory careers at AUREVIA Realty & Developments."
        canonicalPath="/careers"
      />

      <section className="border-b border-[#F5F1E8]/10 bg-[#101216] pb-16 pt-36">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <RevealBlock>
            <SectionEyebrow label="Careers at AUREVIA" />
            <h1 className="mt-4 font-serif text-5xl text-[#F5F1E8] sm:text-6xl">
              Build Landmarks With Craftspeople &amp; Visionaries.
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#A5A5A5]">
              Our teams unite structural engineers, studio architects, sustainability researchers, and
              discreet private client advisors. (Illustrative demonstration career board.)
            </p>
          </RevealBlock>
        </div>
      </section>

      <section className="bg-[#14171D] py-20 lg:py-28">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {OPENINGS.map((role, idx) => (
              <RevealBlock
                key={role.id}
                delay={idx * 0.08}
                className="flex flex-col justify-between border border-[#F5F1E8]/10 bg-[#101216] p-8"
              >
                <div>
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[#C8A96E]">
                    {role.department}
                  </span>
                  <h2 className="mt-2 font-serif text-3xl text-[#F5F1E8]">{role.title}</h2>
                  <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#A5A5A5]">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#C8A96E]" />
                      {role.location}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Briefcase className="h-3.5 w-3.5 text-[#C8A96E]" />
                      {role.experience}
                    </span>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#A5A5A5]">{role.summary}</p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedRole(role);
                    setSubmitted(false);
                    setError('');
                  }}
                  className="mt-7 w-fit border border-[#C8A96E] px-6 py-2.5 text-xs uppercase tracking-[0.2em] text-[#C8A96E] transition-colors hover:bg-[#C8A96E] hover:text-[#101216]"
                >
                  Apply for Role
                </button>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      <AnimatePresence>
        {selectedRole && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.3, ease: EASE_LUXURY }}
              className="relative w-full max-w-lg border border-[#C8A96E]/35 bg-[#101216] p-8"
            >
              <button
                type="button"
                onClick={() => setSelectedRole(null)}
                className="absolute right-5 top-5 text-[#A5A5A5] hover:text-[#F5F1E8]"
                aria-label="Close application form"
              >
                <X className="h-5 w-5" />
              </button>

              {submitted ? (
                <div className="py-6 text-center">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-[#C8A96E]" />
                  <h3 className="mt-4 font-serif text-3xl text-[#F5F1E8]">Application Logged</h3>
                  <p className="mt-2 text-sm text-[#A5A5A5]">
                    Thank you, {name}. Your demonstration interest for{' '}
                    <span className="text-[#F5F1E8]">{selectedRole.title}</span> has been recorded.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedRole(null)}
                    className="mt-6 bg-[#C8A96E] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#101216]"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <>
                  <p className="text-[10px] uppercase tracking-[0.24em] text-[#C8A96E]">
                    Candidate Dossier
                  </p>
                  <h3 className="mt-1 font-serif text-2xl text-[#F5F1E8]">{selectedRole.title}</h3>
                  <form onSubmit={handleApply} className="mt-6 space-y-4">
                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="mt-1 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3.5 py-2.5 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                        Email *
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3.5 py-2.5 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                        LinkedIn / Portfolio URL (Optional)
                      </label>
                      <input
                        type="url"
                        value={portfolioUrl}
                        onChange={(e) => setPortfolioUrl(e.target.value)}
                        className="mt-1 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3.5 py-2.5 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                        Brief Cover Note
                      </label>
                      <textarea
                        rows={3}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        className="mt-1 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3.5 py-2.5 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                      />
                    </div>
                    {error && <p className="text-xs text-rose-400">{error}</p>}
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full bg-[#C8A96E] py-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#101216] disabled:opacity-50"
                    >
                      {submitting ? 'Submitting...' : 'Submit Application'}
                    </button>
                  </form>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageShell>
  );
}
