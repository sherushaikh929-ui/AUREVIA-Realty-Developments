import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle, Send, X } from 'lucide-react';
import { EASE_LUXURY } from '../motion/constants';
import { trackEvent } from '../../utils/analytics';

export function WhatsAppConcierge() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState(
    'Hello AUREVIA Private Advisory, I would like to arrange a confidential project briefing.',
  );

  if (location.pathname.startsWith('/admin')) return null;

  const whatsappNumber = (import.meta.env.VITE_WHATSAPP_NUMBER as string) || '919800000000';
  const whatsappUrl = `https://wa.me/${whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(
    message,
  )}`;

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.28, ease: EASE_LUXURY }}
            className="mb-3 w-80 border border-[#C8A96E]/35 bg-[#101216]/98 p-5 shadow-2xl backdrop-blur-xl"
          >
            <div className="flex items-start justify-between border-b border-[#F5F1E8]/10 pb-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#C8A96E]">
                  Private Advisory Desk
                </p>
                <p className="mt-0.5 font-serif text-lg text-[#F5F1E8]">
                  AUREVIA WhatsApp Concierge
                </p>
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

            <p className="mt-3 text-xs leading-relaxed text-[#A5A5A5]">
              Connect directly with our relationship desk for availability dossiers or private lounge
              appointments.
            </p>

            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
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
