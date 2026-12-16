import { useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, MessageCircle, Send, X } from 'lucide-react';
import { EASE_LUXURY } from '../motion/constants';
import { dataService } from '../../services/dataService';
import { isValidEmail, isValidIndianMobile, normalizeIndianMobile } from '../../utils/formatters';
import { trackEvent } from '../../utils/analytics';

export function WhatsAppConcierge() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'message' | 'whatsapp'>('message');

  // Direct message state
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [quickMessage, setQuickMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [referenceId, setReferenceId] = useState<string | null>(null);

  // WhatsApp message state
  const [waMessage, setWaMessage] = useState(
    'Hello AUREVIA Private Advisory, I would like to arrange a confidential project briefing.',
  );

  if (location.pathname.startsWith('/admin')) return null;

  const whatsappNumber = (import.meta.env.VITE_WHATSAPP_NUMBER as string) || '919800000000';
  const whatsappUrl = `https://wa.me/${whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(
    waMessage,
  )}`;

  const handleDirectSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return setError('Please enter your name.');
    if (!isValidIndianMobile(mobile)) return setError('Enter a valid 10-digit Indian mobile number.');
    if (!isValidEmail(email)) return setError('Enter a valid email address.');
    if (!quickMessage.trim()) return setError('Please enter a short message.');
    if (!consent) return setError('Please accept the privacy consent checkbox.');

    setError('');
    setSubmitting(true);
    try {
      const res = await dataService.submitEnquiry({
        fullName: fullName.trim(),
        mobile: normalizeIndianMobile(mobile),
        email: email.trim(),
        currentCity: 'Concierge Widget',
        interestedProjectName: 'Private Advisory Desk',
        preferredLocation: 'Direct Message',
        configuration: 'Concierge Inquiry',
        budgetRange: 'Advisory Discussion',
        purchasePurpose: quickMessage.trim().slice(0, 120),
        purchaseTimeline: 'To be discussed',
        financingPreference: 'To be discussed',
        message: quickMessage.trim(),
        privacyConsent: true,
        source: 'Floating Concierge Widget',
      });
      trackEvent('concierge_message_submit', 'Lead Generation', 'Floating Concierge');
      setReferenceId(res.referenceId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.28, ease: EASE_LUXURY }}
            className="mb-3 w-80 sm:w-96 border border-[#C8A96E]/35 bg-[#101216]/98 p-5 shadow-2xl backdrop-blur-xl"
          >
            <div className="flex items-start justify-between border-b border-[#F5F1E8]/10 pb-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#C8A96E]">
                  Private Advisory Desk
                </p>
                <p className="mt-0.5 font-serif text-lg text-[#F5F1E8]">AUREVIA Concierge</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-[#A5A5A5] hover:text-[#F5F1E8]"
                aria-label="Close concierge widget"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Tabs */}
            <div className="mt-3 grid grid-cols-2 gap-1.5 border border-[#F5F1E8]/10 bg-[#191D24] p-1 text-[10px] uppercase tracking-[0.16em]">
              <button
                type="button"
                onClick={() => setMode('message')}
                className={`py-2 transition-colors ${
                  mode === 'message'
                    ? 'bg-[#C8A96E] font-semibold text-[#101216]'
                    : 'text-[#A5A5A5] hover:text-[#F5F1E8]'
                }`}
              >
                Direct Message
              </button>
              <button
                type="button"
                onClick={() => setMode('whatsapp')}
                className={`py-2 transition-colors ${
                  mode === 'whatsapp'
                    ? 'bg-[#C8A96E] font-semibold text-[#101216]'
                    : 'text-[#A5A5A5] hover:text-[#F5F1E8]'
                }`}
              >
                WhatsApp Chat
              </button>
            </div>

            {mode === 'message' ? (
              referenceId ? (
                <div className="py-6 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-[#C8A96E]" />
                  <p className="mt-3 font-serif text-xl text-[#F5F1E8]">Message Delivered</p>
                  <p className="mt-1.5 text-xs text-[#A5A5A5]">
                    Reference <span className="font-mono text-[#F5F1E8]">{referenceId}</span> has
                    been saved for our advisory team.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setReferenceId(null);
                      setQuickMessage('');
                    }}
                    className="mt-4 border border-[#C8A96E]/50 px-4 py-1.5 text-[10px] uppercase tracking-[0.18em] text-[#C8A96E]"
                  >
                    Send Another
                  </button>
                </div>
              ) : (
                <form onSubmit={handleDirectSubmit} className="mt-3 space-y-2.5">
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Full Name *"
                    className="w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3 py-2 text-xs text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="tel"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="+91 Mobile *"
                      className="w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3 py-2 text-xs text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                    />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email *"
                      className="w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3 py-2 text-xs text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={quickMessage}
                    onChange={(e) => setQuickMessage(e.target.value)}
                    placeholder="How can our advisory desk assist you? *"
                    className="w-full border border-[#F5F1E8]/15 bg-[#191D24] p-2.5 text-xs text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                  />
                  <label className="flex items-start gap-2 text-[11px] text-[#A5A5A5]">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 accent-[#C8A96E]"
                    />
                    <span>I consent to be contacted under the Privacy Policy.</span>
                  </label>
                  {error && <p className="text-[11px] text-rose-400">{error}</p>}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 bg-[#C8A96E] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#101216] transition-colors hover:bg-[#DEC493] disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                  </button>
                </form>
              )
            ) : (
              <>
                <p className="mt-3 text-xs leading-relaxed text-[#A5A5A5]">
                  Connect via WhatsApp for availability dossiers or private lounge appointments.
                </p>

                <textarea
                  rows={3}
                  value={waMessage}
                  onChange={(e) => setWaMessage(e.target.value)}
                  className="mt-3 w-full border border-[#F5F1E8]/15 bg-[#191D24] p-2.5 text-xs text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                />

                <div className="mt-3 flex flex-col gap-2">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackEvent('whatsapp_concierge_click', 'Concierge', 'WhatsApp Launch')}
                    className="inline-flex items-center justify-center gap-2 bg-[#C8A96E] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#101216] transition-colors hover:bg-[#DEC493]"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Open WhatsApp Chat</span>
                  </a>
                  <Link
                    to="/enquire"
                    onClick={() => setOpen(false)}
                    className="inline-flex items-center justify-center border border-[#F5F1E8]/15 px-4 py-2 text-[11px] uppercase tracking-[0.18em] text-[#F5F1E8] hover:border-[#C8A96E]"
                  >
                    Use Formal Enquiry Portal
                  </Link>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="group flex items-center gap-2.5 border border-[#C8A96E]/55 bg-[#101216]/95 px-4 py-3 text-xs uppercase tracking-[0.2em] text-[#F5F1E8] shadow-xl backdrop-blur-md transition-all duration-300 hover:border-[#C8A96E] hover:bg-[#191D24]"
        aria-label="Open AUREVIA Private Concierge"
      >
        <MessageCircle className="h-4 w-4 text-[#C8A96E] transition-transform duration-300 group-hover:scale-110" />
        <span className="hidden sm:inline">Concierge</span>
      </button>
    </div>
  );
}
