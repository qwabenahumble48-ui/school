import { Camera, ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { type GalleryPhoto, schoolConfig } from '../config/schoolConfig';
import { EASE_EDITORIAL, ScrollReveal } from './MotionPrimitives';

export function GallerySection() {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filteredPhotos = useMemo<GalleryPhoto[]>(() => {
    if (activeCategory === 'All') {
      return [...schoolConfig.gallery.items];
    }
    return schoolConfig.gallery.items.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const activePhoto = lightboxIndex !== null ? filteredPhotos[lightboxIndex] ?? null : null;

  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredPhotos.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredPhotos.length) % filteredPhotos.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, filteredPhotos.length]);

  return (
    <section id="gallery" className="bg-[#F2F6FC] py-14 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#138A52]">
              Campus &amp; Community
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#08265C]">
              {schoolConfig.gallery.heading}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {schoolConfig.gallery.disclaimer}
            </p>
          </div>
        </ScrollReveal>

        {/* Category Filter Buttons (swipeable row on mobile, wrapping grid on larger screens) */}
        <ScrollReveal delay={0.08}>
          <div
            role="tablist"
            aria-label="Gallery categories"
            className="mt-7 sm:mt-8 -mx-4 px-4 sm:mx-0 sm:px-0 flex sm:flex-wrap items-center gap-2 overflow-x-auto pb-2 sm:pb-0"
          >
            {schoolConfig.gallery.categories.map((category) => {
              const isSelected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setActiveCategory(category);
                    setLightboxIndex(null);
                  }}
                  className={`relative rounded-lg px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 min-h-[40px] ${
                    isSelected
                      ? 'text-white'
                      : 'bg-white text-slate-700 border border-slate-200 hover:border-[#08265C]/40 hover:text-[#08265C]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="gallery-active-tab"
                      transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
                      className="absolute inset-0 rounded-lg bg-[#08265C] shadow-xs"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        {/* Responsive Photo Grid */}
        <motion.div
          layout
          className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filteredPhotos.map((photo, index) => (
              <motion.button
                key={photo.id}
                layout
                type="button"
                initial={{ opacity: 0, y: 16, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{
                  duration: 0.35,
                  delay: Math.min(index * 0.05, 0.25),
                  ease: EASE_EDITORIAL,
                }}
                whileHover={{ y: -4 }}
                onClick={() => setLightboxIndex(index)}
                className="group text-left overflow-hidden rounded-2xl border border-slate-200 bg-white transition-shadow duration-200 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC928] cursor-pointer"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#08265C]/5">
                  {!failedImages[photo.id] ? (
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [photo.id]: true }))
                      }
                      className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center bg-[#08265C] text-white">
                      <Camera className="h-8 w-8 text-[#FFC928] mb-2" />
                      <span className="text-xs font-medium">{photo.category}</span>
                    </div>
                  )}

                  <div
                    className="absolute inset-0 bg-[#08265C]/0 group-hover:bg-[#08265C]/25 transition-colors duration-200 flex items-center justify-center"
                    aria-hidden="true"
                  >
                    <span className="opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-all duration-200 rounded-lg bg-white/95 p-2.5 text-[#08265C] shadow-md">
                      <Expand className="h-4 w-4" />
                    </span>
                  </div>
                </div>

                <div className="p-4">
                  <p className="text-xs font-medium text-slate-500">
                    <span className="text-[#138A52]">{photo.category}</span>
                    <span aria-hidden="true" className="mx-1.5">
                      ·
                    </span>
                    <span>Sample campus photo</span>
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-[#08265C] line-clamp-2">
                    {photo.caption}
                  </p>
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activePhoto && lightboxIndex !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.caption}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#05193E]/90 p-2 sm:p-4 backdrop-blur-xs"
            onClick={() => setLightboxIndex(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
              className="relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-[#08265C] border border-white/15 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5 sm:py-3.5 text-white shrink-0">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#FFC928] truncate">
                    {activePhoto.category} · Sample Photograph
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  aria-label="Close lightbox"
                  className="rounded-lg p-2 text-white/80 hover:bg-white/10 hover:text-white min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="relative bg-black/40 aspect-[4/3] sm:aspect-[16/10] w-full flex items-center justify-center overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activePhoto.id}
                    src={activePhoto.src}
                    alt={activePhoto.alt}
                    referrerPolicy="no-referrer"
                    initial={{ opacity: 0.3, scale: 0.99 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.3 }}
                    transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
                    className="max-h-[60dvh] sm:max-h-[70vh] w-full object-contain"
                  />
                </AnimatePresence>

                {filteredPhotos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex(
                          (lightboxIndex - 1 + filteredPhotos.length) % filteredPhotos.length
                        )
                      }
                      aria-label="Previous photo"
                      className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 rounded-lg bg-[#08265C]/85 p-2 sm:p-2.5 text-white hover:bg-[#FFC928] hover:text-[#08265C] transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center border border-white/20 cursor-pointer"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex((lightboxIndex + 1) % filteredPhotos.length)
                      }
                      aria-label="Next photo"
                      className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 rounded-lg bg-[#08265C]/85 p-2 sm:p-2.5 text-white hover:bg-[#FFC928] hover:text-[#08265C] transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center border border-white/20 cursor-pointer"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4 px-4 py-3.5 sm:px-5 sm:py-4 text-white shrink-0">
                <p className="text-xs sm:text-sm text-white/90">{activePhoto.caption}</p>
                <span className="font-mono text-xs tabular-nums text-white/65 shrink-0">
                  {lightboxIndex + 1} / {filteredPhotos.length}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
