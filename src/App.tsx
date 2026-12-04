/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MotionConfig } from 'motion/react';
import { useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { AcademicsSection } from './components/AcademicsSection';
import { AdminPortalModal } from './components/AdminPortalModal';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { GallerySection } from './components/GallerySection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { WhatsAppFloatingButton } from './components/WhatsAppFloatingButton';
import { WhyChooseUsSection } from './components/WhyChooseUsSection';

export default function App() {
  const [adminOpen, setAdminOpen] = useState(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const [contactPrefill, setContactPrefill] = useState<{
    message?: string;
    type?: string;
  }>({});

  useEffect(() => {
    const handleQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  const handleEnquireProgramme = (programmeTitle: string) => {
    setContactPrefill({
      type: 'Admission Enquiry',
      message: `I would like to enquire about admission for ${programmeTitle}.`,
    });
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-white text-[#08265C]">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Navbar />

      <main className="flex-1">
        <HeroSection />
        <AboutSection />
        <AcademicsSection onEnquireProgramme={handleEnquireProgramme} />
        <WhyChooseUsSection />
        <GallerySection />
        <ContactSection
          prefillMessage={contactPrefill.message}
          prefillType={contactPrefill.type}
        />
      </main>

      <Footer onOpenAdmin={() => setAdminOpen(true)} />
      <WhatsAppFloatingButton />
      <AdminPortalModal isOpen={adminOpen} onClose={() => setAdminOpen(false)} />
      </div>
    </MotionConfig>
  );
}
