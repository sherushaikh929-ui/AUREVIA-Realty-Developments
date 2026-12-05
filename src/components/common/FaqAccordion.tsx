import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { EASE_LUXURY } from '../motion/constants';
import type { FaqItem } from '../../data/faqData';

interface FaqAccordionProps {
  items: FaqItem[];
}

export function FaqAccordion({ items }: FaqAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className="divide-y divide-[#F5F1E8]/10 border-y border-[#F5F1E8]/10">
      {items.map((item, idx) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id} className="bg-[#101216]/60 transition-colors hover:bg-[#191D24]/60">
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              aria-expanded={isOpen}
              className="flex w-full items-start justify-between gap-6 px-5 py-6 text-left sm:px-8"
            >
              <div className="flex items-start gap-5">
                <span className="mt-1 font-mono text-xs text-[#C8A96E]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.22em] text-[#C8A96E]">
                    {item.category}
                  </span>
                  <h3 className="mt-1.5 font-serif text-2xl font-normal text-[#F5F1E8]">
                    {item.question}
                  </h3>
                </div>
              </div>

              <span
                className={`mt-2 flex h-8 w-8 shrink-0 items-center justify-center border transition-transform duration-300 ${
                  isOpen
                    ? 'rotate-45 border-[#C8A96E] bg-[#C8A96E] text-[#101216]'
                    : 'border-[#F5F1E8]/20 text-[#C8A96E]'
                }`}
              >
                <Plus className="h-4 w-4" />
              </span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.32, ease: EASE_LUXURY }}
                  className="overflow-hidden"
                >
                  <div className="px-5 pb-7 pl-14 text-sm leading-relaxed text-[#A5A5A5] sm:px-8 sm:pl-18">
                    {item.answer}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
