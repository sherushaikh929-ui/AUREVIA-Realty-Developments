import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import { dataService } from '../services/dataService';
import type { Project } from '../types';
import { PageShell, RevealBlock, SectionEyebrow } from '../components/motion/MotionPrimitives';
import { EASE_LUXURY } from '../components/motion/constants';
import { SEOHead } from '../components/common/SEOHead';
import { SubmissionConfirmation } from '../components/common/SubmissionConfirmation';
import { isValidEmail, isValidIndianMobile, normalizeIndianMobile } from '../utils/formatters';
import { trackEvent } from '../utils/analytics';

const STEPS = [
  { id: 1, title: 'Personal Profile', subtitle: 'Essential contact details' },
  { id: 2, title: 'Professional Context', subtitle: 'Optional advisory context' },
  { id: 3, title: 'Residence Preferences', subtitle: 'Project, scale & horizon' },
  { id: 4, title: 'Review & Consent', subtitle: 'Verify & submit securely' },
];

export function EnquirePage() {
  const [searchParams] = useSearchParams();
  const preselectedSlug = searchParams.get('project') || '';
  const mountTimeRef = useRef<number>(0);

  useEffect(() => {
    mountTimeRef.current = Date.now();
  }, []);

  const [projects, setProjects] = useState<Project[]>([]);
  const [step, setStep] = useState(1);
  const [honeypot, setHoneypot] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [referenceId, setReferenceId] = useState<string | null>(null);

  // Step 1: Personal
  const [fullName, setFullName] = useState('');
  const [ageRange, setAgeRange] = useState('');
  const [gender, setGender] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [currentCity, setCurrentCity] = useState('');

  // Step 2: Professional (optional)
  const [occupation, setOccupation] = useState('');
  const [employmentType, setEmploymentType] = useState('');
  const [annualIncomeRange, setAnnualIncomeRange] = useState('');
  const [companyName, setCompanyName] = useState('');

  // Step 3: Property preferences
  const [interestedProjectId, setInterestedProjectId] = useState('');
  const [preferredLocation, setPreferredLocation] = useState('Mumbai');
  const [configuration, setConfiguration] = useState('4 BHK Sky Suite');
  const [budgetRange, setBudgetRange] = useState('₹10 Cr – ₹18 Cr');
  const [purchasePurpose, setPurchasePurpose] = useState('Self-Use Primary Residence');
  const [purchaseTimeline, setPurchaseTimeline] = useState('3–6 Months');
  const [financingPreference, setFinancingPreference] = useState('Self-Funded + Home Loan');
  const [additionalNotes, setAdditionalNotes] = useState('');

  // Step 4: Consent
  const [privacyConsent, setPrivacyConsent] = useState(false);

  useEffect(() => {
    dataService.getProjects().then((list) => {
      setProjects(list);
      const match = list.find((p) => p.slug === preselectedSlug) || list[0];
      if (match) {
        setInterestedProjectId(match.id);
        setPreferredLocation(match.city);
        if (match.configurations[0]) setConfiguration(match.configurations[0].name);
      }
    });
  }, [preselectedSlug]);

  const selectedProject = projects.find((p) => p.id === interestedProjectId);

  const validateStep = (currentStep: number): boolean => {
    setError('');
    if (currentStep === 1) {
      if (!fullName.trim() || fullName.trim().length < 2) {
        setError('Please enter your full name.');
        return false;
      }
      if (!isValidIndianMobile(mobile)) {
        setError('Please enter a valid 10-digit Indian mobile number (e.g. +91 98200 12345).');
        return false;
      }
      if (!isValidEmail(email)) {
        setError('Please enter a valid email address.');
        return false;
      }
      if (!currentCity.trim()) {
        setError('Please enter your current city.');
        return false;
      }
    }
    if (currentStep === 4) {
      if (!privacyConsent) {
        setError('Explicit Privacy Policy consent is required before submission.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(4, s + 1));
    }
  };

  const handleSubmit = async () => {
    if (honeypot) return;
    if (Date.now() - mountTimeRef.current < 1200) {
      setError('Submission blocked by automated spam protection. Please try again.');
      return;
    }
    if (!validateStep(4)) return;

    setSubmitting(true);
    try {
      const res = await dataService.submitEnquiry({
        fullName: fullName.trim(),
        ageRange: ageRange || undefined,
        gender: gender || undefined,
        mobile: normalizeIndianMobile(mobile),
        email: email.trim(),
        currentCity: currentCity.trim(),
        occupation: occupation.trim() || undefined,
        employmentType: employmentType || undefined,
        annualIncomeRange: annualIncomeRange || undefined,
        companyName: companyName.trim() || undefined,
        interestedProjectId: selectedProject?.id,
        interestedProjectName: selectedProject?.name || 'Portfolio Advisory',
        preferredLocation,
        configuration,
        budgetRange,
        purchasePurpose,
        purchaseTimeline,
        financingPreference,
        message: additionalNotes.trim() || undefined,
        privacyConsent: true,
        source: 'Multi-Step Enquiry Portal',
      });
      trackEvent('lead_submit', 'Conversion', selectedProject?.name || 'Portfolio');
      setReferenceId(res.referenceId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to submit your enquiry right now. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageShell>
      <SEOHead
        title="Enquire Now — Private Consultation"
        description="Submit a confidential multi-step residence enquiry with AUREVIA Realty & Developments."
        canonicalPath="/enquire"
      />

      <section className="border-b border-[#F5F1E8]/10 bg-[#101216] pb-12 pt-36">
        <div className="mx-auto max-w-[980px] px-5 sm:px-8">
          <RevealBlock>
            <SectionEyebrow label="Private Client Advisory" />
            <h1 className="mt-4 font-serif text-5xl text-[#F5F1E8]">Enquire Now</h1>
            <p className="mt-3 max-w-2xl text-sm text-[#A5A5A5]">
              Share only what is comfortable. Personal details are protected under strict consent
              and purpose limitation; professional background fields are entirely optional.
            </p>
          </RevealBlock>
        </div>
      </section>

      <section className="bg-[#14171D] py-16 lg:py-24">
        <div className="mx-auto max-w-[980px] px-5 sm:px-8">
          {referenceId ? (
            <SubmissionConfirmation
              eyebrow="Private Client Advisory • Enquiry Received"
              title={`Thank You for Your Interest, ${fullName}`}
              subtitle={`We have received your confidential enquiry for ${selectedProject?.name || 'AUREVIA Realty & Developments'}.`}
              referenceId={referenceId}
              advisoryNote="Your residence preferences and contact dossier have been assigned to a Senior Private Client Advisor, who will reach out within 2 business hours with tailored floor plates, indicative availability, and private viewing options."
              details={[
                { label: 'Client Name', value: fullName },
                { label: 'Development', value: `${selectedProject?.name || 'Portfolio Advisory'} (${preferredLocation})` },
                { label: 'Preferred Suite', value: `${configuration} • ${budgetRange}` },
                { label: 'Contact', value: `${normalizeIndianMobile(mobile)} • ${email}` },
              ]}
              primaryCta={{ label: 'Explore More Projects', to: '/projects' }}
              secondaryCta={{ label: 'Estimate EMI & Stamp Duty', to: '/tools' }}
              onReset={() => {
                setReferenceId(null);
                setStep(1);
                setAdditionalNotes('');
              }}
              resetLabel="Submit Another Enquiry"
            />
          ) : (
            <div className="border border-[#F5F1E8]/12 bg-[#101216] p-6 sm:p-10">
              {/* Step Progress Bar */}
              <div className="grid grid-cols-2 gap-3 border-b border-[#F5F1E8]/10 pb-8 sm:grid-cols-4">
                {STEPS.map((s) => {
                  const active = s.id === step;
                  const completed = s.id < step;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => s.id < step && setStep(s.id)}
                      disabled={s.id > step}
                      className={`border-t-2 pt-3 text-left transition-colors ${
                        active
                          ? 'border-[#C8A96E]'
                          : completed
                            ? 'border-[#C8A96E]/55'
                            : 'border-[#F5F1E8]/10'
                      }`}
                    >
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C8A96E]">
                        Step 0{s.id}
                      </span>
                      <p
                        className={`mt-1 text-xs font-semibold uppercase tracking-[0.12em] ${
                          active || completed ? 'text-[#F5F1E8]' : 'text-[#A5A5A5]'
                        }`}
                      >
                        {s.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#A5A5A5]">{s.subtitle}</p>
                    </button>
                  );
                })}
              </div>

              {/* Honeypot */}
              <input
                type="text"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="hidden"
                tabIndex={-1}
                aria-hidden="true"
              />

              <AnimatePresence mode="wait">
                {step === 1 && (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.3, ease: EASE_LUXURY }}
                    className="mt-8 space-y-5"
                  >
                    <h2 className="font-serif text-3xl text-[#F5F1E8]">Personal Information</h2>
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="e.g. Siddharth Nair"
                          className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-4 py-3 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                          Mobile Number (India) *
                        </label>
                        <input
                          type="tel"
                          value={mobile}
                          onChange={(e) => setMobile(e.target.value)}
                          placeholder="+91 98200 12345"
                          className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-4 py-3 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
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
                          placeholder="name@domain.com"
                          className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-4 py-3 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                          Current City *
                        </label>
                        <input
                          type="text"
                          value={currentCity}
                          onChange={(e) => setCurrentCity(e.target.value)}
                          placeholder="Mumbai / Bengaluru / Delhi NCR"
                          className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-4 py-3 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                          Age Range (Optional)
                        </label>
                        <select
                          value={ageRange}
                          onChange={(e) => setAgeRange(e.target.value)}
                          className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-4 py-3 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                        >
                          <option value="">Prefer not to specify</option>
                          <option value="25–34">25–34 Years</option>
                          <option value="35–44">35–44 Years</option>
                          <option value="45–54">45–54 Years</option>
                          <option value="55+">55+ Years</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                          Gender (Optional)
                        </label>
                        <select
                          value={gender}
                          onChange={(e) => setGender(e.target.value)}
                          className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-4 py-3 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                        >
                          <option value="">Prefer not to specify</option>
                          <option value="Female">Female</option>
                          <option value="Male">Male</option>
                          <option value="Non-Binary">Non-Binary</option>
                        </select>
                      </div>
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.3, ease: EASE_LUXURY }}
                    className="mt-8 space-y-5"
                  >
                    <div>
                      <h2 className="font-serif text-3xl text-[#F5F1E8]">
                        Professional Context (Optional)
                      </h2>
                      <p className="mt-1 text-xs text-[#A5A5A5]">
                        Every field on this step is optional and helps tailor financing or corporate
                        structuring options if desired.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                          Occupation / Role
                        </label>
                        <input
                          type="text"
                          value={occupation}
                          onChange={(e) => setOccupation(e.target.value)}
                          placeholder="e.g. Managing Director, Surgeon, Architect"
                          className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-4 py-3 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                          Employment Type
                        </label>
                        <select
                          value={employmentType}
                          onChange={(e) => setEmploymentType(e.target.value)}
                          className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-4 py-3 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                        >
                          <option value="">Select (Optional)</option>
                          <option value="Business Owner / Founder">Business Owner / Founder</option>
                          <option value="Corporate Executive">Corporate Executive</option>
                          <option value="Self-Employed Professional">Self-Employed Professional</option>
                          <option value="Family Office / Institutional">
                            Family Office / Institutional
                          </option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                          Annual Income Range
                        </label>
                        <select
                          value={annualIncomeRange}
                          onChange={(e) => setAnnualIncomeRange(e.target.value)}
                          className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-4 py-3 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                        >
                          <option value="">Prefer not to specify</option>
                          <option value="₹1 Cr – ₹2 Cr">₹1 Cr – ₹2 Cr</option>
                          <option value="₹2 Cr – ₹5 Cr">₹2 Cr – ₹5 Cr</option>
                          <option value="₹5 Cr+">₹5 Cr+</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                          Company / Practice Name
                        </label>
                        <input
                          type="text"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          placeholder="Optional"
                          className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-4 py-3 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div
                    key="step-3"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.3, ease: EASE_LUXURY }}
                    className="mt-8 space-y-5"
                  >
                    <h2 className="font-serif text-3xl text-[#F5F1E8]">Property Preferences</h2>
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                          Interested Project
                        </label>
                        <select
                          value={interestedProjectId}
                          onChange={(e) => {
                            const proj = projects.find((p) => p.id === e.target.value);
                            setInterestedProjectId(e.target.value);
                            if (proj) {
                              setPreferredLocation(proj.city);
                              if (proj.configurations[0]) {
                                setConfiguration(proj.configurations[0].name);
                              }
                            }
                          }}
                          className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-4 py-3 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                        >
                          {projects.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} ({p.city})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                          Preferred Location
                        </label>
                        <input
                          type="text"
                          value={preferredLocation}
                          onChange={(e) => setPreferredLocation(e.target.value)}
                          className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-4 py-3 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                          Configuration
                        </label>
                        <input
                          type="text"
                          value={configuration}
                          onChange={(e) => setConfiguration(e.target.value)}
                          className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-4 py-3 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                          Budget Horizon (Illustrative)
                        </label>
                        <select
                          value={budgetRange}
                          onChange={(e) => setBudgetRange(e.target.value)}
                          className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-4 py-3 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                        >
                          <option value="₹7 Cr – ₹10 Cr">₹7 Cr – ₹10 Cr</option>
                          <option value="₹10 Cr – ₹18 Cr">₹10 Cr – ₹18 Cr</option>
                          <option value="₹18 Cr – ₹30 Cr">₹18 Cr – ₹30 Cr</option>
                          <option value="₹30 Cr+">₹30 Cr+</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                          Purchase Purpose
                        </label>
                        <select
                          value={purchasePurpose}
                          onChange={(e) => setPurchasePurpose(e.target.value)}
                          className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-4 py-3 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                        >
                          <option>Self-Use Primary Residence</option>
                          <option>Second Home / Sanctuary</option>
                          <option>Long-Term Legacy Investment</option>
                          <option>Corporate Headquarters</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                          Purchase Timeline
                        </label>
                        <select
                          value={purchaseTimeline}
                          onChange={(e) => setPurchaseTimeline(e.target.value)}
                          className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-4 py-3 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                        >
                          <option>Immediate (0–3 Months)</option>
                          <option>3–6 Months</option>
                          <option>6–12 Months</option>
                          <option>Exploratory / Pre-Launch</option>
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                          Financing Preference
                        </label>
                        <select
                          value={financingPreference}
                          onChange={(e) => setFinancingPreference(e.target.value)}
                          className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-4 py-3 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                        >
                          <option>Self-Funded + Home Loan</option>
                          <option>100% Self-Funded / Equity</option>
                          <option>Bank Home Loan Preferred</option>
                          <option>NRI / Institutional Structuring</option>
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                          Specific Requirements or Message (Optional)
                        </label>
                        <textarea
                          rows={3}
                          value={additionalNotes}
                          onChange={(e) => setAdditionalNotes(e.target.value)}
                          placeholder="e.g. Higher floor preference, private lounge visit timing, or financing questions"
                          className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-4 py-3 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

                {step === 4 && (
                  <motion.div
                    key="step-4"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.3, ease: EASE_LUXURY }}
                    className="mt-8 space-y-6"
                  >
                    <h2 className="font-serif text-3xl text-[#F5F1E8]">Review &amp; Consent</h2>

                    <div className="grid grid-cols-1 gap-4 border border-[#F5F1E8]/10 bg-[#191D24]/70 p-6 text-xs sm:grid-cols-2">
                      <div>
                        <span className="uppercase tracking-[0.18em] text-[#C8A96E]">Client</span>
                        <p className="mt-1 text-sm text-[#F5F1E8]">{fullName}</p>
                        <p className="text-[#A5A5A5]">
                          {normalizeIndianMobile(mobile)} • {email}
                        </p>
                        <p className="text-[#A5A5A5]">City: {currentCity}</p>
                      </div>
                      <div>
                        <span className="uppercase tracking-[0.18em] text-[#C8A96E]">
                          Residence Selection
                        </span>
                        <p className="mt-1 text-sm text-[#F5F1E8]">
                          {selectedProject?.name} ({preferredLocation})
                        </p>
                        <p className="text-[#A5A5A5]">
                          {configuration} • {budgetRange}
                        </p>
                        <p className="text-[#A5A5A5]">
                          {purchasePurpose} • {purchaseTimeline}
                        </p>
                      </div>
                    </div>

                    <label className="flex items-start gap-3 border border-[#C8A96E]/30 bg-[#191D24]/40 p-4 text-xs leading-relaxed text-[#A5A5A5]">
                      <input
                        type="checkbox"
                        checked={privacyConsent}
                        onChange={(e) => setPrivacyConsent(e.target.checked)}
                        className="mt-1 accent-[#C8A96E]"
                      />
                      <span>
                        I explicitly consent to AUREVIA Realty &amp; Developments collecting and
                        storing the submitted details solely to respond to this property enquiry in
                        accordance with the{' '}
                        <Link to="/privacy-policy" className="text-[#C8A96E] underline">
                          Privacy Policy
                        </Link>
                        .
                      </span>
                    </label>

                    <div className="flex items-center gap-2 text-[11px] text-[#A5A5A5]">
                      <ShieldCheck className="h-4 w-4 text-[#C8A96E]" />
                      <span>Protected by anti-spam verification &amp; write-only lead ingestion.</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {error && <p className="mt-5 text-xs text-rose-400">{error}</p>}

              {/* Navigation Buttons */}
              <div className="mt-8 flex items-center justify-between border-t border-[#F5F1E8]/10 pt-6">
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.max(1, s - 1))}
                  disabled={step === 1}
                  className="inline-flex items-center gap-2 border border-[#F5F1E8]/20 px-5 py-3 text-xs uppercase tracking-[0.2em] text-[#F5F1E8] disabled:opacity-30"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Previous</span>
                </button>

                {step < 4 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 bg-[#C8A96E] px-7 py-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#101216] hover:bg-[#DEC493]"
                  >
                    <span>Continue</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSubmit}
                    className="bg-[#C8A96E] px-8 py-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#101216] hover:bg-[#DEC493] disabled:opacity-50"
                  >
                    {submitting ? 'Submitting...' : 'Submit Confidential Enquiry'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </PageShell>
  );
}
