import { ArrowRight, BookOpenCheck, CheckCircle2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { type AcademicProgramme, schoolConfig } from '../config/schoolConfig';
import { EASE_EDITORIAL, ScrollReveal, StaggerGrid, StaggerItem } from './MotionPrimitives';

interface AcademicsSectionProps {
  onEnquireProgramme: (programmeTitle: string) => void;
}

export function AcademicsSection({ onEnquireProgramme }: AcademicsSectionProps) {
  const [selectedProgramme, setSelectedProgramme] = useState<AcademicProgramme | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!selectedProgramme) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProgramme(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedProgramme]);

  return (
    <section id="academics" className="bg-[#F2F6FC] py-14 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#138A52]">
            Academic Pathway
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#08265C]">
            Our Academic Programmes
          </h2>
          <p className="mt-4 text-base text-slate-600 leading-relaxed">
            From foundational early childhood curiosity through Junior High School readiness, every division upholds high academic and moral standards.
          </p>
        </ScrollReveal>

        {/* 2 Programme Cards */}
        <StaggerGrid staggerDelay={0.12} className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
          {schoolConfig.programmes.map((programme, idx) => (
            <StaggerItem key={programme.id} className="flex">
              <motion.article
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
                className="group flex flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition-shadow duration-200 hover:shadow-lg"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#08265C]/5">
                  {!failedImages[programme.id] ? (
                    <img
                      src={programme.image}
                      alt={programme.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [programme.id]: true }))
                      }
                      className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center bg-[#08265C] text-white">
                      <BookOpenCheck className="h-9 w-9 text-[#FFC928] mb-2" />
                      <span className="font-display text-base font-semibold">
                        {programme.title}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <p className="text-xs font-medium text-slate-500">
                    <span className="font-mono tabular-nums text-[#138A52] font-semibold">
                      0{idx + 1}
                    </span>
                    <span aria-hidden="true" className="mx-2">
                      ·
                    </span>
                    <span>{programme.ageRange}</span>
                  </p>

                  <h3 className="mt-2 font-display text-xl font-bold text-[#08265C]">
                    {programme.title}
                  </h3>

                  <p className="mt-3 flex-1 text-sm sm:text-base leading-relaxed text-slate-600">
                    {programme.description}
                  </p>

                  <div className="mt-6 pt-4 border-t border-slate-100">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSelectedProgramme(programme)}
                      className="group/btn inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#08265C] px-4 py-3 sm:py-2.5 min-h-[44px] text-sm font-semibold text-white hover:bg-[#05193E] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Learn More
                      <ArrowRight
                        className="h-4 w-4 text-[#FFC928] transition-transform duration-150 group-hover/btn:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </motion.button>
                  </div>
                </div>
              </motion.article>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </div>

      {/* Programme Detail Modal */}
      <AnimatePresence>
        {selectedProgramme && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="programme-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#05193E]/70 p-2.5 sm:p-4 backdrop-blur-xs"
            onClick={() => setSelectedProgramme(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
              className="relative w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-200 max-h-[92dvh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-[#08265C] px-4 py-4 sm:px-6 sm:py-5 text-white">
                <div>
                  <p className="text-xs font-medium text-[#FFC928]">
                    {selectedProgramme.ageRange}
                  </p>
                  <h3
                    id="programme-modal-title"
                    className="mt-1 font-display text-lg sm:text-2xl font-bold"
                  >
                    {selectedProgramme.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProgramme(null)}
                  aria-label="Close programme details"
                  className="rounded-lg p-2 text-white/80 hover:bg-white/10 hover:text-white transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="overflow-y-auto p-4 sm:p-6 space-y-5">
                <p className="text-sm sm:text-base leading-relaxed text-slate-700">
                  {selectedProgramme.curriculumFocus}
                </p>

                <div>
                  <h4 className="text-sm font-semibold uppercase tracking-wider text-[#08265C]">
                    Key Programme Highlights
                  </h4>
                  <ul className="mt-3 space-y-2.5">
                    {selectedProgramme.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <CheckCircle2
                          className="h-4 w-4 text-[#138A52] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 sm:gap-3 border-t border-slate-200 bg-[#F2F6FC] px-4 py-3.5 sm:px-6 sm:py-4">
                <button
                  type="button"
                  onClick={() => setSelectedProgramme(null)}
                  className="w-full sm:w-auto rounded-lg border border-slate-300 bg-white px-4 py-2.5 min-h-[44px] text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const title = selectedProgramme.shortLabel;
                    setSelectedProgramme(null);
                    onEnquireProgramme(title);
                  }}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#FFC928] px-5 py-2.5 min-h-[44px] text-sm font-semibold text-[#08265C] hover:bg-[#F2B705] transition-colors cursor-pointer"
                >
                  Enquire About Admissions
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
