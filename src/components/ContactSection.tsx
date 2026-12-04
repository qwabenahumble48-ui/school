import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Facebook,
  Info,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { schoolConfig } from '../config/schoolConfig';
import { EASE_EDITORIAL, ScrollReveal, StaggerGrid, StaggerItem } from './MotionPrimitives';
import { SchoolLocationMap } from './SchoolLocationMap';

interface ContactSectionProps {
  prefillMessage?: string;
  prefillType?: string;
}

interface FormState {
  fullName: string;
  email: string;
  phone: string;
  enquiryType: string;
  message: string;
  website: string; // Honeypot field for spam protection
}

interface FieldErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  enquiryType?: string;
  message?: string;
}

interface SubmissionSuccess {
  referenceCode: string;
  emailSent: boolean;
  emailProvider: string;
}

const INITIAL_FORM: FormState = {
  fullName: '',
  email: '',
  phone: '',
  enquiryType: 'General Enquiry',
  message: '',
  website: '',
};

export function ContactSection({ prefillMessage, prefillType }: ContactSectionProps) {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<SubmissionSuccess | null>(null);
  const formStartTimestampRef = useRef<number>(Date.now());

  useEffect(() => {
    if (prefillMessage || prefillType) {
      setForm((prev) => ({
        ...prev,
        message: prefillMessage || prev.message,
        enquiryType: prefillType || prev.enquiryType,
      }));
      setSubmitSuccess(null);
    }
  }, [prefillMessage, prefillType]);

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    const fullName = form.fullName.trim();
    const email = form.email.trim();
    const phone = form.phone.trim();
    const message = form.message.trim();

    if (fullName.length < 2) {
      next.fullName = 'Please enter your full name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      next.email = 'Please enter a valid email address.';
    }
    if (phone.length < 7 || !/^[+\d\s()-]{7,30}$/.test(phone)) {
      next.phone = 'Please enter a valid phone number.';
    }
    if (!form.enquiryType) {
      next.enquiryType = 'Please select an enquiry type.';
    }
    if (message.length < 10) {
      next.message = 'Please enter a message of at least 10 characters.';
    }

    return next;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitError(null);
    setSubmitSuccess(null);

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          enquiryType: form.enquiryType,
          message: form.message.trim(),
          website: form.website,
          formDwellMs: Date.now() - formStartTimestampRef.current,
        }),
      });

      const data = (await response.json()) as {
        error?: string;
        saved?: boolean;
        referenceCode?: string;
        emailSent?: boolean;
        emailProvider?: string;
      };

      if (!response.ok || !data.saved) {
        setSubmitError(
          data.error ||
            'Unable to deliver your enquiry right now. Please try again or contact the school directly.'
        );
        return;
      }

      let emailSent = Boolean(data.emailSent);
      let emailProvider = data.emailProvider || 'none';

      // Single client-side fallback to Formspree if server forwarding did not succeed
      if (!emailSent && schoolConfig.contact.formspreeEndpoint) {
        try {
          const formspreeRes = await fetch(schoolConfig.contact.formspreeEndpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify({
              name: form.fullName.trim(),
              email: form.email.trim(),
              _replyto: form.email.trim(),
              phone: form.phone.trim(),
              enquiryType: form.enquiryType,
              _subject: `[Pedal Prestige Enquiry] ${form.enquiryType} — ${form.fullName.trim()}`,
              message: form.message.trim(),
              referenceCode: data.referenceCode || '',
            }),
          });
          if (formspreeRes.ok) {
            emailSent = true;
            emailProvider = 'formspree';
          }
        } catch {
          // Keep emailSent false so UI reflects accurate delivery state
        }
      }

      setSubmitSuccess({
        referenceCode: data.referenceCode || 'SAVED',
        emailSent,
        emailProvider,
      });
      setForm(INITIAL_FORM);
      formStartTimestampRef.current = Date.now();
    } catch {
      setSubmitError(
        'Network error while submitting your enquiry. Please check your connection and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="bg-white py-14 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#138A52]">
            Admissions &amp; Enquiries
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#08265C]">
            {schoolConfig.contact.heading}
          </h2>
          <p className="mt-4 text-base text-slate-600 leading-relaxed">
            Reach out to Pedal Prestige School regarding admissions, academic programmes, or general information.
          </p>
        </ScrollReveal>

        <div className="mt-10 sm:mt-12 grid grid-cols-1 gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Contact Cards & Interactive Location Map */}
          <div className="lg:col-span-5 space-y-6">
            {!schoolConfig.contact.isFlyerDetailsVerified && (
              <ScrollReveal>
                <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-950">
                  <Info className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" aria-hidden="true" />
                  <p>{schoolConfig.contact.verificationNotice}</p>
                </div>
              </ScrollReveal>
            )}

            <StaggerGrid staggerDelay={0.07} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {/* Phone Card */}
              <StaggerItem>
                <div className="rounded-xl border border-slate-200 bg-[#F2F6FC]/60 p-4 sm:p-5 transition-colors duration-150 hover:border-[#08265C]/25">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#08265C] text-[#FFC928]">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#08265C]">Phone</h3>
                    <p className="text-xs text-slate-500">From school flyer (unverified)</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-col gap-1.5 sm:pl-[52px]">
                  {schoolConfig.contact.phones.map((phone) => (
                    <a
                      key={phone.tel}
                      href={`tel:${phone.tel}`}
                      className="text-sm font-semibold tabular-nums text-[#08265C] hover:text-[#138A52] hover:underline w-fit py-0.5"
                    >
                      {phone.display}
                    </a>
                  ))}
                </div>
                </div>
              </StaggerItem>

              {/* Email Card */}
              <StaggerItem>
                <div className="rounded-xl border border-slate-200 bg-[#F2F6FC]/60 p-4 sm:p-5 transition-colors duration-150 hover:border-[#08265C]/25">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#08265C] text-[#FFC928]">
                      <Mail className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-[#08265C]">Email</h3>
                      <p className="text-xs text-slate-500">From school flyer (unverified)</p>
                    </div>
                  </div>
                  <div className="mt-3 sm:pl-[52px]">
                    <a
                      href={`mailto:${schoolConfig.contact.email}`}
                      className="text-sm font-semibold text-[#08265C] hover:text-[#138A52] hover:underline break-all"
                    >
                      {schoolConfig.contact.email}
                    </a>
                  </div>
                </div>
              </StaggerItem>

              {/* Location Card */}
              <StaggerItem>
                <div className="rounded-xl border border-slate-200 bg-[#F2F6FC]/60 p-4 sm:p-5 transition-colors duration-150 hover:border-[#08265C]/25">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#08265C] text-[#FFC928]">
                      <MapPin className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-[#08265C]">Location</h3>
                      <p className="text-xs text-slate-500">Greater Accra Region, Ghana</p>
                    </div>
                  </div>
                  <div className="mt-3 sm:pl-[52px]">
                    <a
                      href={schoolConfig.contact.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-start gap-1.5 text-sm font-semibold text-[#08265C] hover:text-[#138A52] hover:underline"
                    >
                      <span>{schoolConfig.contact.location}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 mt-1" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </StaggerItem>

              {/* Facebook Card */}
              <StaggerItem>
                <div className="rounded-xl border border-slate-200 bg-[#F2F6FC]/60 p-4 sm:p-5 transition-colors duration-150 hover:border-[#08265C]/25">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#08265C] text-[#FFC928]">
                      <Facebook className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-[#08265C]">Facebook</h3>
                      <p className="text-xs text-slate-500">Official school page reference</p>
                    </div>
                  </div>
                  <div className="mt-3 sm:pl-[52px]">
                    <a
                      href={schoolConfig.contact.facebook.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#08265C] hover:text-[#138A52] hover:underline"
                    >
                      {schoolConfig.contact.facebook.name}
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </StaggerItem>
            </StaggerGrid>

            {/* Interactive Google Map for Pedal Prestige School */}
            <div>
              <SchoolLocationMap />
            </div>
          </div>

          {/* Right Column: Functional Contact Form */}
          <ScrollReveal delay={0.1} className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 shadow-sm">
              <h3 className="font-display text-2xl font-bold text-[#08265C]">
                Send Us a Message
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Complete the form below to reach Pedal Prestige School administration. All fields marked with * are required.
              </p>

              <AnimatePresence>
                {submitSuccess && (
                  <motion.div
                    role="status"
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
                    className="mt-6 rounded-xl border border-[#138A52]/30 bg-[#138A52]/5 p-5 text-sm text-slate-800"
                  >
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="h-5 w-5 text-[#138A52] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="space-y-1.5">
                      <p className="font-semibold text-[#08265C]">
                        Enquiry Received (Reference:{' '}
                        <span className="font-mono tabular-nums">
                          {submitSuccess.referenceCode}
                        </span>
                        )
                      </p>
                      <p className="text-slate-700 leading-relaxed">
                        Thank you for contacting Pedal Prestige School. Your message has been securely saved to the school administration inbox.
                      </p>
                      {submitSuccess.emailSent ? (
                        <p className="text-xs font-medium text-[#138A52]">
                          Your enquiry has been forwarded to the Pedal Prestige School email inbox
                          {submitSuccess.emailProvider === 'formspree'
                            ? ' via Formspree.'
                            : '.'}
                        </p>
                      ) : (
                        <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2.5 mt-2">
                          Note: Your message is stored in the school Admin Portal, but external email forwarding could not be completed right now. Please confirm the Formspree activation email or call the school directly.
                        </p>
                      )}
                    </div>
                  </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {submitError && (
                  <motion.div
                    role="alert"
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
                    className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
                  >
                    <AlertCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" aria-hidden="true" />
                    <p>{submitError}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                {/* Honeypot anti-spam field */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="website">Website</label>
                  <input
                    id="website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={(e) => setForm((prev) => ({ ...prev, website: e.target.value }))}
                  />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="fullName"
                      className="block text-sm font-medium text-[#08265C]"
                    >
                      Full Name <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      required
                      value={form.fullName}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, fullName: e.target.value }));
                        if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                      }}
                      placeholder="e.g. Kwame Mensah"
                      className={`mt-1.5 block w-full rounded-lg border px-3.5 py-2.5 text-base sm:text-sm text-[#08265C] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FFC928] ${
                        errors.fullName ? 'border-red-500 bg-red-50/30' : 'border-slate-300 bg-white'
                      }`}
                    />
                    {errors.fullName && (
                      <p className="mt-1.5 text-xs text-red-600">{errors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-medium text-[#08265C]"
                    >
                      Email Address <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, email: e.target.value }));
                        if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder="parent@example.com"
                      className={`mt-1.5 block w-full rounded-lg border px-3.5 py-2.5 text-base sm:text-sm text-[#08265C] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FFC928] ${
                        errors.email ? 'border-red-500 bg-red-50/30' : 'border-slate-300 bg-white'
                      }`}
                    />
                    {errors.email && (
                      <p className="mt-1.5 text-xs text-red-600">{errors.email}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-sm font-medium text-[#08265C]"
                    >
                      Phone Number <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, phone: e.target.value }));
                        if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                      }}
                      placeholder="e.g. 024 000 0000"
                      className={`mt-1.5 block w-full rounded-lg border px-3.5 py-2.5 text-base sm:text-sm text-[#08265C] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FFC928] ${
                        errors.phone ? 'border-red-500 bg-red-50/30' : 'border-slate-300 bg-white'
                      }`}
                    />
                    {errors.phone && (
                      <p className="mt-1.5 text-xs text-red-600">{errors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="enquiryType"
                      className="block text-sm font-medium text-[#08265C]"
                    >
                      Enquiry Type <span className="text-red-600">*</span>
                    </label>
                    <select
                      id="enquiryType"
                      name="enquiryType"
                      required
                      value={form.enquiryType}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, enquiryType: e.target.value }));
                        if (errors.enquiryType)
                          setErrors((prev) => ({ ...prev, enquiryType: undefined }));
                      }}
                      className={`mt-1.5 block w-full rounded-lg border px-3.5 py-2.5 text-base sm:text-sm text-[#08265C] focus:outline-none focus:ring-2 focus:ring-[#FFC928] ${
                        errors.enquiryType ? 'border-red-500 bg-red-50/30' : 'border-slate-300 bg-white'
                      }`}
                    >
                      {schoolConfig.contact.enquiryTypes.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                    {errors.enquiryType && (
                      <p className="mt-1.5 text-xs text-red-600">{errors.enquiryType}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="message"
                    className="block text-sm font-medium text-[#08265C]"
                  >
                    Message <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={5}
                    required
                    value={form.message}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, message: e.target.value }));
                      if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                    }}
                    placeholder="Write your question or enquiry details here..."
                    className={`mt-1.5 block w-full rounded-lg border px-3.5 py-2.5 text-base sm:text-sm text-[#08265C] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FFC928] ${
                      errors.message ? 'border-red-500 bg-red-50/30' : 'border-slate-300 bg-white'
                    }`}
                  />
                  {errors.message && (
                    <p className="mt-1.5 text-xs text-red-600">{errors.message}</p>
                  )}
                </div>

                <div className="pt-2">
                  <motion.button
                    type="submit"
                    disabled={isSubmitting}
                    whileHover={isSubmitting ? undefined : { y: -1 }}
                    whileTap={isSubmitting ? undefined : { scale: 0.98 }}
                    transition={{ duration: 0.15, ease: EASE_EDITORIAL }}
                    className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#FFC928] px-7 py-3.5 text-sm font-semibold text-[#08265C] hover:bg-[#F2B705] disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-150 cursor-pointer min-h-[48px] sm:min-h-[44px] shadow-xs"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        Sending Message...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" aria-hidden="true" />
                        Send Message
                      </>
                    )}
                  </motion.button>
                </div>
              </form>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
