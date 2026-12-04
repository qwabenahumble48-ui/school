import { BookOpen, Check, UserCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { schoolConfig } from '../config/schoolConfig';
import { EASE_EDITORIAL, ScrollReveal, StaggerGrid, StaggerItem } from './MotionPrimitives';

export function AboutSection() {
  const [imageError, setImageError] = useState(false);
  const [adminImageError, setAdminImageError] = useState(false);

  return (
    <section id="about" className="bg-white py-14 sm:py-24 border-b border-slate-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 sm:gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Narrative & Commitments */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <ScrollReveal>
              <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#138A52]">
                {schoolConfig.identity.region}
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#08265C]">
                {schoolConfig.about.heading}
              </h2>
              <div className="mt-4 h-0.5 w-14 bg-[#FFC928]" aria-hidden="true" />

              <p className="mt-6 text-base sm:text-lg leading-relaxed text-slate-700 max-w-prose">
                {schoolConfig.about.description}
              </p>
            </ScrollReveal>

            {/* Clean Hairline Pillars List */}
            <StaggerGrid
              staggerDelay={0.07}
              className="mt-8 divide-y divide-slate-200 border-t border-b border-slate-200"
            >
              {schoolConfig.about.pillars.map((pillar) => (
                <StaggerItem key={pillar}>
                  <div className="flex items-center gap-3.5 py-3.5 group">
                    <span
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#F2F6FC] text-[#138A52] transition-transform duration-150 group-hover:scale-110"
                      aria-hidden="true"
                    >
                      <Check className="h-4 w-4 stroke-[2.5]" />
                    </span>
                    <span className="text-sm sm:text-base font-medium text-[#08265C]">
                      {pillar}
                    </span>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>

          {/* Right Classroom Image */}
          <ScrollReveal delay={0.12} className="lg:col-span-6 flex flex-col">
            <figure className="flex-1 flex flex-col">
              <div className="group relative flex-1 aspect-[4/3] sm:aspect-auto sm:min-h-[360px] overflow-hidden rounded-2xl border border-slate-200 bg-[#F2F6FC]">
                {!imageError ? (
                  <img
                    src={schoolConfig.about.image}
                    alt={schoolConfig.about.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() => setImageError(true)}
                    className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
                    <BookOpen className="h-10 w-10 text-[#08265C] mb-3" />
                    <p className="font-display text-lg font-semibold text-[#08265C]">
                      {schoolConfig.identity.name}
                    </p>
                    <p className="text-sm text-slate-600 mt-1">
                      Teaching &amp; Holistic Learning Environment
                    </p>
                  </div>
                )}
              </div>
              <figcaption className="mt-3 text-xs text-slate-500">
                {schoolConfig.about.imageCaption}
              </figcaption>
            </figure>
          </ScrollReveal>
        </div>

        {/* School Leadership / Administrator Feature */}
        <ScrollReveal delay={0.08} className="mt-12 sm:mt-16 pt-10 sm:pt-14 border-t border-slate-200">
          <div className="grid grid-cols-1 items-center gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-12 rounded-2xl border border-slate-200 bg-[#F2F6FC]/65 p-5 sm:p-8">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, ease: EASE_EDITORIAL }}
              className="lg:col-span-4 flex justify-center lg:justify-start"
            >
              <div className="group relative aspect-[4/5] w-full max-w-[210px] sm:max-w-[260px] overflow-hidden rounded-2xl border border-slate-200 bg-[#08265C] shadow-sm">
                {!adminImageError ? (
                  <img
                    src={schoolConfig.about.administrator.image}
                    alt={schoolConfig.about.administrator.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() => setAdminImageError(true)}
                    className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-white">
                    <UserCheck className="h-10 w-10 text-[#FFC928] mb-2" aria-hidden="true" />
                    <p className="font-display text-base font-semibold">
                      {schoolConfig.about.administrator.role}
                    </p>
                  </div>
                )}
              </div>
            </motion.div>

            <div className="lg:col-span-8 text-center lg:text-left">
              <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#138A52]">
                School Leadership
              </p>
              <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#08265C]">
                {schoolConfig.about.administrator.role}
              </h3>
              <p className="mt-1 text-sm font-medium text-slate-500">
                {schoolConfig.about.administrator.schoolLabel}
                <span aria-hidden="true" className="mx-2">
                  ·
                </span>
                <span>{schoolConfig.identity.tagline}</span>
              </p>
              <div className="mt-4 mx-auto lg:mx-0 h-0.5 w-12 bg-[#FFC928]" aria-hidden="true" />
              <blockquote className="mt-5 font-display italic text-base sm:text-xl leading-relaxed text-[#08265C]/90 max-w-2xl mx-auto lg:mx-0">
                &ldquo;{schoolConfig.about.administrator.message}&rdquo;
              </blockquote>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
