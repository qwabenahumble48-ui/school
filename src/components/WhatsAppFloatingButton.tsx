import { Check, Copy, MessageCircle, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { schoolConfig } from '../config/schoolConfig';
import { EASE_EDITORIAL } from './MotionPrimitives';

export function WhatsAppFloatingButton() {
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const { phoneNumber, isConfigured, prefilledMessage } = schoolConfig.contact.whatsapp;
  const cleanNumber = phoneNumber.replace(/[^\d]/g, '');
  const isReady = isConfigured && cleanNumber.length >= 10;
  const waHref = isReady
    ? `https://wa.me/${cleanNumber}?text=${encodeURIComponent(prefilledMessage)}`
    : undefined;

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(prefilledMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 flex flex-col items-end gap-3">
      <AnimatePresence>
        {popoverOpen && !isReady && (
          <motion.div
            role="dialog"
            aria-label="WhatsApp Enquiry Information"
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
            className="w-[calc(100vw-2rem)] max-w-80 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl text-left"
          >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#138A52]">
                WhatsApp Enquiry
              </p>
              <h4 className="mt-1 font-display text-base font-bold text-[#08265C]">
                Confirm WhatsApp Number
              </h4>
            </div>
            <button
              type="button"
              onClick={() => setPopoverOpen(false)}
              aria-label="Close WhatsApp notice"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
            An official WhatsApp number has not yet been confirmed by Pedal Prestige School (flyer phone lines are not assumed to support WhatsApp).
          </p>

          <div className="mt-3 rounded-lg border border-slate-200 bg-[#F2F6FC] p-3">
            <p className="text-[11px] font-medium text-slate-500">Prefilled Enquiry Message:</p>
            <p className="mt-1 text-xs text-[#08265C] italic">&ldquo;{prefilledMessage}&rdquo;</p>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyMessage}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#08265C] hover:bg-slate-50"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#138A52]" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Message
                </>
              )}
            </button>
            <a
              href="#contact"
              onClick={() => setPopoverOpen(false)}
              className="inline-flex flex-1 items-center justify-center rounded-lg bg-[#FFC928] px-3 py-2 text-xs font-semibold text-[#08265C] hover:bg-[#F2B705]"
            >
              Use Contact Form
            </a>
          </div>
          </motion.div>
        )}
      </AnimatePresence>

      {isReady && waHref ? (
        <motion.a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with Pedal Prestige School on WhatsApp"
          initial={{ opacity: 0, y: 16, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.5, ease: EASE_EDITORIAL }}
          whileHover={{ scale: 1.04, y: -2 }}
          whileTap={{ scale: 0.96 }}
          className="inline-flex items-center gap-2.5 rounded-full bg-[#138A52] px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-[#0f7243] min-h-[48px]"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          <span className="hidden sm:inline">WhatsApp Us</span>
        </motion.a>
      ) : (
        <motion.button
          type="button"
          onClick={() => setPopoverOpen((prev) => !prev)}
          aria-label="WhatsApp enquiry options"
          aria-expanded={popoverOpen}
          initial={{ opacity: 0, y: 16, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.5, ease: EASE_EDITORIAL }}
          whileHover={{ scale: 1.04, y: -2 }}
          whileTap={{ scale: 0.96 }}
          className="inline-flex items-center gap-2.5 rounded-full bg-[#138A52] px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-[#0f7243] min-h-[48px] cursor-pointer"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          <span className="hidden sm:inline">WhatsApp</span>
        </motion.button>
      )}
    </div>
  );
}
