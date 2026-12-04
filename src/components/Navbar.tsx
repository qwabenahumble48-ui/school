import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { useEffect, useState } from 'react';
import { schoolConfig } from '../config/schoolConfig';
import { EASE_EDITORIAL } from './MotionPrimitives';
import { SchoolCrest } from './SchoolCrest';

const NAV_ITEMS = [
  { label: 'Home', href: '#home' },
  { label: 'About Us', href: '#about' },
  { label: 'Academics', href: '#academics' },
  { label: 'Why Choose Us', href: '#why-choose-us' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Contact Us', href: '#contact' },
] as const;

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  return (
    <header
      className={`sticky top-0 z-40 w-full bg-[#08265C] border-b border-white/15 text-white transition-shadow duration-200 ${
        isScrolled ? 'shadow-lg shadow-[#05193E]/25' : ''
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 sm:gap-6 px-4 py-3 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Title */}
        <a
          href="#home"
          onClick={handleLinkClick}
          className="flex min-w-0 items-center gap-2.5 sm:gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC928] rounded-md"
        >
          <span className="shrink-0 transition-transform duration-200 group-hover:scale-105">
            <SchoolCrest size={36} />
          </span>
          <span className="font-display text-base sm:text-xl font-bold tracking-tight text-white truncate">
            {schoolConfig.identity.name}
          </span>
        </a>

        {/* Zone 2: Desktop Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-white/90"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 whitespace-nowrap shrink-0 hover:text-[#FFC928] transition-colors duration-150 after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 after:bg-[#FFC928] after:transition-all after:duration-200 hover:after:w-full"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Primary CTA + Mobile Hamburger */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <motion.a
            href="#contact"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.15, ease: EASE_EDITORIAL }}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#FFC928] px-5 py-2.5 text-sm font-semibold text-[#08265C] hover:bg-[#F2B705] transition-colors duration-150 whitespace-nowrap shrink-0 shadow-sm"
          >
            Enquire Now
          </motion.a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex lg:hidden items-center justify-center rounded-lg border border-white/20 p-2.5 min-h-[44px] min-w-[44px] text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Subtle Scroll Reading Progress Line */}
      <motion.div
        style={{ scaleX }}
        aria-hidden="true"
        className="h-[2px] w-full origin-left bg-[#FFC928]"
      />

      {/* Collapsible Mobile Menu */}
      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.nav
            id="mobile-navigation"
            aria-label="Mobile Navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
            className="lg:hidden border-t border-white/15 bg-[#05193E] px-4 py-4 sm:px-6 max-h-[calc(100dvh-68px)] overflow-y-auto"
          >
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item, idx) => (
                <motion.a
                  key={item.href}
                  href={item.href}
                  onClick={handleLinkClick}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2, delay: idx * 0.03, ease: EASE_EDITORIAL }}
                  className="flex items-center min-h-[44px] rounded-lg px-3 py-2 text-base font-medium text-white/90 hover:bg-white/10 hover:text-[#FFC928] transition-colors"
                >
                  {item.label}
                </motion.a>
              ))}
              <div className="pt-3 mt-2 border-t border-white/10">
                <a
                  href="#contact"
                  onClick={handleLinkClick}
                  className="flex w-full items-center justify-center min-h-[44px] rounded-lg bg-[#FFC928] px-5 py-2.5 text-sm font-semibold text-[#08265C] hover:bg-[#F2B705] transition-colors"
                >
                  Enquire Now
                </a>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
