import { ArrowRight, GraduationCap } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { schoolConfig } from '../config/schoolConfig';
import { EASE_EDITORIAL } from './MotionPrimitives';
import { SchoolCrest } from './SchoolCrest';

export function HeroSection() {
  const [imageError, setImageError] = useState(false);

  return (
    <section id="home" className="relative bg-[#08265C] text-white overflow-hidden">
      {/* Main Hero Canvas */}
      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 items-stretch gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Statement */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05, ease: EASE_EDITORIAL }}
              className="flex items-center gap-3 sm:gap-3.5 mb-5 sm:mb-6"
            >
              <span className="shrink-0">
                <SchoolCrest size={48} />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs font-semibold tracking-[0.16em] sm:tracking-[0.18em] uppercase text-[#FFC928]">
                  {schoolConfig.identity.name}
                </p>
                <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-sm font-medium text-white/85 mt-0.5">
                  <span>{schoolConfig.identity.tagline}</span>
                  <span aria-hidden="true" className="text-[#FFC928]">
                    ·
                  </span>
                  <span className="text-white/75">{schoolConfig.identity.region}</span>
                </p>
              </div>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.58, delay: 0.12, ease: EASE_EDITORIAL }}
              className="font-display text-3xl sm:text-5xl lg:text-[3.35rem] font-bold leading-[1.12] tracking-tight text-white max-w-xl"
            >
              {schoolConfig.hero.headline}
            </motion.h1>

            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.5, delay: 0.22, ease: EASE_EDITORIAL }}
              className="mt-4 sm:mt-5 h-0.5 w-16 origin-left bg-[#FFC928]"
              aria-hidden="true"
            />

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.25, ease: EASE_EDITORIAL }}
              className="mt-5 sm:mt-6 text-base sm:text-lg leading-relaxed text-white/90 max-w-xl"
            >
              {schoolConfig.hero.supportingText}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.32, ease: EASE_EDITORIAL }}
              className="mt-7 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4"
            >
              <motion.a
                href="#about"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.15, ease: EASE_EDITORIAL }}
                className="group inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#FFC928] px-6 py-3.5 min-h-[48px] text-sm sm:text-base font-semibold text-[#08265C] hover:bg-[#F2B705] transition-colors duration-150 whitespace-nowrap shrink-0 shadow-sm"
              >
                Explore Our School
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </motion.a>
              <motion.a
                href="#contact"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.15, ease: EASE_EDITORIAL }}
                className="inline-flex w-full sm:w-auto items-center justify-center rounded-lg border border-white/35 bg-white/5 px-6 py-3.5 min-h-[48px] text-sm sm:text-base font-semibold text-white hover:bg-white/15 hover:border-white/60 transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                Contact Us
              </motion.a>
            </motion.div>
          </div>

          {/* Right Photographic Focal Frame */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.18, ease: EASE_EDITORIAL }}
            className="lg:col-span-6 flex flex-col"
          >
            <div className="group relative flex-1 aspect-[4/3] sm:aspect-auto sm:min-h-[360px] lg:min-h-[430px] overflow-hidden rounded-2xl border border-white/15 bg-[#05193E] shadow-xl">
              {!imageError ? (
                <img
                  src={schoolConfig.hero.image}
                  alt={schoolConfig.hero.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#08265C] to-[#05193E]">
                  <GraduationCap className="h-12 w-12 text-[#FFC928] mb-3" />
                  <p className="font-display text-xl font-semibold text-white">
                    {schoolConfig.identity.name}
                  </p>
                  <p className="text-sm text-white/75 mt-1">{schoolConfig.identity.tagline}</p>
                </div>
              )}
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08265C]/75 via-[#08265C]/15 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6">
                <p className="text-xs font-medium text-[#FFC928]">
                  Representative Campus Scene · {schoolConfig.identity.region}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Institutional Academic Divisions Ribbon */}
      <div className="border-t border-white/15 bg-[#05193E]">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:divide-x sm:divide-white/15">
            {schoolConfig.programmes.map((prog, index) => (
              <motion.a
                key={prog.id}
                href="#academics"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.45,
                  delay: 0.36 + index * 0.08,
                  ease: EASE_EDITORIAL,
                }}
                className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-4 first:sm:pl-0 last:sm:pr-0 py-1.5 group"
              >
                <div>
                  <span className="text-xs font-mono tabular-nums text-[#FFC928]">
                    0{index + 1}.
                  </span>{' '}
                  <span className="text-sm font-semibold text-white group-hover:text-[#FFC928] transition-colors">
                    {prog.shortLabel}
                  </span>
                </div>
                <span className="text-xs text-white/65 pl-6 sm:pl-0 transition-colors group-hover:text-white/90">
                  {prog.ageRange}
                </span>
              </motion.a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
