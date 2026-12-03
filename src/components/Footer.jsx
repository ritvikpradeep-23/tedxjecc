import { eventInfo, navLinks, socialLinks } from "../data/siteData";
import { siteOverrides } from "../data/overrides.js";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="relative bg-tedx-black border-t border-white/10 px-6 sm:px-8 pt-16 pb-10">
      <div className="max-w-7xl mx-auto flex flex-col gap-12">
        <div className="grid grid-cols-1 md:grid-cols-[1.6fr_1fr_1fr] gap-10">
          <div>
            <a href="#hero" aria-label="TEDxJEC Cheruthuruthy — back to top" className="inline-block">
              <Logo className="h-16 w-auto" />
            </a>
            <p className="text-white/50 text-sm mt-4 max-w-xs leading-relaxed">{eventInfo.tagline}.</p>
          </div>

          <div className="flex flex-col gap-2.5">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/40 mb-1">Explore</h2>
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="inline-flex items-center min-h-[40px] text-white/75 text-sm font-medium hover:text-tedx-red transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="flex flex-col gap-2.5">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/40 mb-1">Contact</h2>
            <a
              href={`mailto:${eventInfo.contactEmail}`}
              className="inline-flex items-center min-h-[40px] text-white text-sm font-semibold break-all hover:text-tedx-red transition-colors"
            >
              {eventInfo.contactEmail}
            </a>
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center min-h-[40px] text-white/75 text-sm font-medium hover:text-tedx-red transition-colors"
              >
                {social.label}
              </a>
            ))}
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between text-xs text-white/40">
          <p>{siteOverrides.footerLicence}</p>
          <a
            href="https://www.ted.com/tedx"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center min-h-[40px] text-white/60 hover:text-white transition-colors"
          >
            Learn more about TEDx →
          </a>
        </div>
      </div>
    </footer>
  );
}
