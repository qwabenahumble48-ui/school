import { ExternalLink, Facebook, Lock, Mail, MapPin, Phone } from 'lucide-react';
import { schoolConfig } from '../config/schoolConfig';
import { StaggerGrid, StaggerItem } from './MotionPrimitives';
import { SchoolCrest } from './SchoolCrest';

interface FooterProps {
  onOpenAdmin: () => void;
}

export function Footer({ onOpenAdmin }: FooterProps) {
  return (
    <footer className="bg-[#08265C] text-white border-t border-[#FFC928]/40">
      <div className="mx-auto max-w-7xl px-4 pt-12 pb-24 sm:py-14 sm:px-6 lg:px-8">
        <StaggerGrid staggerDelay={0.07} className="grid grid-cols-1 gap-8 sm:gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* School Identity */}
          <StaggerItem className="lg:col-span-4">
            <div className="flex items-center gap-3.5">
              <SchoolCrest size={48} />
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  {schoolConfig.identity.name}
                </h2>
                <p className="text-xs font-medium text-[#FFC928]">
                  {schoolConfig.identity.tagline}
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-white/80 max-w-sm">
              Committed to quality education and the holistic academic, moral, and social development of learners in the Greater Accra Region, Ghana.
            </p>
          </StaggerItem>

          {/* Quick Navigation */}
          <StaggerItem className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FFC928]">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>
                <a href="#home" className="hover:text-[#FFC928] transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-[#FFC928] transition-colors">
                  About Us
                </a>
              </li>
              <li>
                <a href="#why-choose-us" className="hover:text-[#FFC928] transition-colors">
                  Why Choose Us
                </a>
              </li>
              <li>
                <a href="#gallery" className="hover:text-[#FFC928] transition-colors">
                  Gallery
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-[#FFC928] transition-colors">
                  Contact Us
                </a>
              </li>
            </ul>
          </StaggerItem>

          {/* Academic Programmes */}
          <StaggerItem className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FFC928]">
              Academic Programmes
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              {schoolConfig.programmes.map((prog) => (
                <li key={prog.id}>
                  <a href="#academics" className="hover:text-[#FFC928] transition-colors">
                    {prog.shortLabel}
                  </a>
                </li>
              ))}
            </ul>
          </StaggerItem>

          {/* Contact Information */}
          <StaggerItem className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FFC928]">
              Contact Details
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-white/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#FFC928] shrink-0 mt-0.5" aria-hidden="true" />
                <a
                  href={schoolConfig.contact.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FFC928] transition-colors"
                >
                  {schoolConfig.contact.location}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 text-[#FFC928] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex flex-col gap-1 tabular-nums">
                  {schoolConfig.contact.phones.map((phone) => (
                    <a
                      key={phone.tel}
                      href={`tel:${phone.tel}`}
                      className="hover:text-[#FFC928] transition-colors"
                    >
                      {phone.display}
                    </a>
                  ))}
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="h-4 w-4 text-[#FFC928] shrink-0 mt-0.5" aria-hidden="true" />
                <a
                  href={`mailto:${schoolConfig.contact.email}`}
                  className="hover:text-[#FFC928] transition-colors break-all"
                >
                  {schoolConfig.contact.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Facebook className="h-4 w-4 text-[#FFC928] shrink-0 mt-0.5" aria-hidden="true" />
                <a
                  href={schoolConfig.contact.facebook.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#FFC928] transition-colors"
                >
                  {schoolConfig.contact.facebook.name}
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </StaggerItem>
        </StaggerGrid>

        <div className="mt-10 sm:mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-8 sm:flex-row sm:items-center">
          <p className="text-xs text-white/70">
            &copy; {schoolConfig.identity.copyrightYear} {schoolConfig.identity.name}. All Rights Reserved.
          </p>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1.5 min-h-[40px] py-1 text-xs text-white/65 hover:text-[#FFC928] transition-colors cursor-pointer"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            Staff Admin Portal
          </button>
        </div>
      </div>
    </footer>
  );
}
