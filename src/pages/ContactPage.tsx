import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { PageShell, RevealBlock, SectionEyebrow } from '../components/motion/MotionPrimitives';
import { SEOHead } from '../components/common/SEOHead';
import { SubmissionConfirmation } from '../components/common/SubmissionConfirmation';
import { dataService } from '../services/dataService';
import { isValidEmail, isValidIndianMobile, normalizeIndianMobile } from '../utils/formatters';
import { trackEvent } from '../utils/analytics';

const OFFICES = [
  {
    city: 'Mumbai — Corporate Flagship (Demo)',
    address: 'Level 18, One Aurevia Plaza, Dr. Annie Besant Road, Worli, Mumbai 400018',
    phone: '+91 22 6900 1000 (Illustrative)',
    email: 'advisory.mumbai@aurevia-demo.example',
    hours: 'Mon – Sun • 10:00 AM – 7:30 PM',
  },
  {
    city: 'Bengaluru — Botanical Pavilion (Demo)',
    address: '24 Sankey Road, Sadashivanagar, Bengaluru 560080',
    phone: '+91 80 6900 2000 (Illustrative)',
    email: 'advisory.bengaluru@aurevia-demo.example',
    hours: 'Mon – Sun • 10:00 AM – 7:00 PM',
  },
  {
    city: 'Gurugram — NCR Executive Gallery (Demo)',
    address: 'Level 9, Horizon Commercial Boulevard, Golf Course Road, Gurugram 122002',
    phone: '+91 124 6900 3000 (Illustrative)',
    email: 'advisory.ncr@aurevia-demo.example',
    hours: 'Mon – Sat • 10:00 AM – 7:00 PM',
  },
];

export function ContactPage() {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Mumbai');
  const [notes, setNotes] = useState('');
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [referenceId, setReferenceId] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (honeypot) return;
    if (!name.trim()) return setError('Please enter your name.');
    if (!isValidIndianMobile(mobile)) return setError('Please enter a valid 10-digit Indian mobile number.');
    if (!isValidEmail(email)) return setError('Please enter a valid email address.');
    if (!consent) return setError('Please accept the privacy consent checkbox.');

    setError('');
    setSubmitting(true);
    try {
      const trimmedNotes = notes.trim();
      const res = await dataService.submitEnquiry({
        fullName: name.trim(),
        mobile: normalizeIndianMobile(mobile),
        email: email.trim(),
        currentCity: city,
        interestedProjectName: 'General Corporate Desk',
        preferredLocation: city,
        configuration: 'Private Consultation',
        budgetRange: 'Advisory Discussion',
        purchasePurpose: trimmedNotes ? trimmedNotes.slice(0, 120) : 'General Inquiry',
        purchaseTimeline: 'To be discussed',
        financingPreference: 'To be discussed',
        message: trimmedNotes || undefined,
        privacyConsent: true,
        source: 'Contact Us Page',
      });
      trackEvent('contact_form_submit', 'Lead Generation', city);
      setReferenceId(res.referenceId);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to send your message right now. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageShell>
      <SEOHead
        title="Contact Us — Private Galleries"
        description="Connect with AUREVIA Realty & Developments across Mumbai, Bengaluru, and Gurugram private preview galleries."
        canonicalPath="/contact"
      />

      <section className="border-b border-[#F5F1E8]/10 bg-[#101216] pb-16 pt-36">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <RevealBlock>
            <SectionEyebrow label="Private Galleries" />
            <h1 className="mt-4 font-serif text-5xl text-[#F5F1E8] sm:text-6xl">
              Connect With Our Advisory Desk
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#A5A5A5]">
              Arrange a private briefing at any of our architectural galleries or use the formal
              multi-step{' '}
              <Link to="/enquire" className="text-[#C8A96E] underline">
                Enquire Now
              </Link>{' '}
              portal for tailored residence matching.
            </p>
          </RevealBlock>
        </div>
      </section>

      <section className="bg-[#14171D] py-20 lg:py-28">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Offices */}
            <div className="space-y-6 lg:col-span-6">
              {OFFICES.map((office, idx) => (
                <RevealBlock
                  key={office.city}
                  delay={idx * 0.08}
                  className="border border-[#F5F1E8]/10 bg-[#101216] p-7"
                >
                  <h2 className="font-serif text-2xl text-[#C8A96E]">{office.city}</h2>
                  <div className="mt-4 space-y-2.5 text-sm text-[#A5A5A5]">
                    <p className="flex items-start gap-2.5">
                      <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#C8A96E]" />
                      <span>{office.address}</span>
                    </p>
                    <p className="flex items-center gap-2.5">
                      <Phone className="h-4 w-4 shrink-0 text-[#C8A96E]" />
                      <span>{office.phone}</span>
                    </p>
                    <p className="flex items-center gap-2.5">
                      <Mail className="h-4 w-4 shrink-0 text-[#C8A96E]" />
                      <span>{office.email}</span>
                    </p>
                    <p className="flex items-center gap-2.5">
                      <Clock className="h-4 w-4 shrink-0 text-[#C8A96E]" />
                      <span>{office.hours}</span>
                    </p>
                  </div>
                </RevealBlock>
              ))}
            </div>

            {/* Direct Concierge Message */}
            <div className="lg:col-span-6">
              <div className="border border-[#C8A96E]/30 bg-[#101216] p-8 sm:p-10">
                {referenceId ? (
                  <SubmissionConfirmation
                    compact
                    eyebrow="Advisory Callback Logged"
                    title="We Have Received Your Message"
                    subtitle={`Thank you for reaching out, ${name}. Your inquiry for our ${city} gallery has been received.`}
                    referenceId={referenceId}
                    advisoryNote="An AUREVIA Private Client Advisor will review your message and contact you shortly to arrange your requested briefing."
                    details={[
                      { label: 'Gallery Preference', value: city },
                      { label: 'Contact', value: `${normalizeIndianMobile(mobile)}` },
                    ]}
                    onReset={() => {
                      setReferenceId(null);
                      setNotes('');
                    }}
                    resetLabel="Send Another Message"
                  />
                ) : (
                  <>
                    <p className="text-[10px] uppercase tracking-[0.24em] text-[#C8A96E]">
                      Direct Dispatch
                    </p>
                    <h3 className="mt-2 font-serif text-3xl text-[#F5F1E8]">
                      Request a Callback
                    </h3>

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
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3.5 py-2.5 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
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
                            Email *
                          </label>
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3.5 py-2.5 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                          Preferred Gallery
                        </label>
                        <select
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3.5 py-2.5 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                        >
                          <option value="Mumbai">Mumbai Flagship House</option>
                          <option value="Bengaluru">Bengaluru Botanical Pavilion</option>
                          <option value="Gurugram">Gurugram Executive Gallery</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                          Message (Optional)
                        </label>
                        <textarea
                          rows={3}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3.5 py-2.5 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                        />
                      </div>

                      <label className="flex items-start gap-2.5 text-xs text-[#A5A5A5]">
                        <input
                          type="checkbox"
                          checked={consent}
                          onChange={(e) => setConsent(e.target.checked)}
                          className="mt-0.5 accent-[#C8A96E]"
                        />
                        <span>
                          I consent to AUREVIA processing my contact details in accordance with the{' '}
                          <Link to="/privacy-policy" className="text-[#C8A96E] underline">
                            Privacy Policy
                          </Link>
                          .
                        </span>
                      </label>

                      {error && <p className="text-xs text-rose-400">{error}</p>}

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-[#C8A96E] py-3.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#101216] hover:bg-[#DEC493] disabled:opacity-50"
                      >
                        {submitting ? 'Sending Message...' : 'Send Message'}
                      </button>
                    </form>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
