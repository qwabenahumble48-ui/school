import {
  Award,
  Building2,
  HeartHandshake,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { motion } from 'motion/react';
import { schoolConfig, type WhyChooseUsItem } from '../config/schoolConfig';
import { EASE_EDITORIAL, ScrollReveal, StaggerGrid, StaggerItem } from './MotionPrimitives';

function PillarIcon({ name }: { name: WhyChooseUsItem['iconName'] }) {
  const iconClass = 'h-5 w-5 text-[#FFC928]';
  switch (name) {
    case 'Award':
      return <Award className={iconClass} aria-hidden="true" />;
    case 'Users':
      return <Users className={iconClass} aria-hidden="true" />;
    case 'Building2':
      return <Building2 className={iconClass} aria-hidden="true" />;
    case 'HeartHandshake':
      return <HeartHandshake className={iconClass} aria-hidden="true" />;
    case 'ShieldCheck':
      return <ShieldCheck className={iconClass} aria-hidden="true" />;
  }
}

export function WhyChooseUsSection() {
  return (
    <section id="why-choose-us" className="bg-white py-14 sm:py-24 border-b border-slate-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Intro */}
          <ScrollReveal className="lg:col-span-4">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#138A52]">
              {schoolConfig.whyChooseUs.sectionHeading}
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#08265C]">
              {schoolConfig.whyChooseUs.headline}
            </h2>
            <div className="mt-4 h-0.5 w-14 bg-[#FFC928]" aria-hidden="true" />
            <p className="mt-5 text-base leading-relaxed text-slate-600">
              Families across the Greater Accra Region trust Pedal Prestige School for disciplined academics, attentive mentorship, and character formation.
            </p>
            <div className="mt-7 sm:mt-8">
              <motion.a
                href="#contact"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.15, ease: EASE_EDITORIAL }}
                className="inline-flex w-full sm:w-auto items-center justify-center rounded-lg bg-[#FFC928] px-5 py-3 min-h-[44px] text-sm font-semibold text-[#08265C] hover:bg-[#F2B705] transition-colors whitespace-nowrap shadow-xs"
              >
                Book an Admission Enquiry
              </motion.a>
            </div>
          </ScrollReveal>

          {/* Right 5-Pillar Grid */}
          <div className="lg:col-span-8">
            <StaggerGrid staggerDelay={0.07} className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {schoolConfig.whyChooseUs.items.map((item, idx) => (
                <StaggerItem
                  key={item.number}
                  className={idx === 4 ? 'sm:col-span-2' : ''}
                >
                  <motion.div
                    whileHover={{ y: -3 }}
                    transition={{ duration: 0.18, ease: EASE_EDITORIAL }}
                    className="group h-full rounded-2xl border border-slate-200 bg-[#F2F6FC]/55 p-6 transition-colors duration-150 hover:border-[#08265C]/30 hover:bg-[#F2F6FC] hover:shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#08265C] transition-transform duration-200 group-hover:scale-105">
                        <PillarIcon name={item.iconName} />
                      </div>
                      <span className="font-mono text-xs font-medium tabular-nums text-slate-400">
                        {item.number}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-lg font-bold text-[#08265C]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </motion.div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </div>
      </div>
    </section>
  );
}
