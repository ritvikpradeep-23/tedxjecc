import { eventInfo, navLinks, socialLinks } from "../data/siteData";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="relative bg-tedx-black border-t border-white/10 px-6 sm:px-8 pt-16 pb-10">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
          <div className="md:col-span-5">
            <a href="#hero" aria-label="TEDxJEC Cheruthuruthy — back to top" className="text-2xl sm:text-3xl">
              <Logo className="h-16 w-auto" />
            </a>
            <p className="text-white/50 text-sm mt-5 max-w-xs leading-relaxed">{eventInfo.tagline}.</p>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/40">Explore</h2>
            <ul className="mt-4 flex flex-col gap-2.5">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="inline-flex items-center min-h-[44px] text-white/75 text-sm font-medium hover:text-tedx-red transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/40">Contact</h2>
            <a
              href={`mailto:${eventInfo.contactEmail}`}
              className="inline-flex items-center min-h-[44px] mt-2 text-white text-sm font-semibold hover:text-tedx-red transition-colors break-all"
            >
              {eventInfo.contactEmail}
            </a>
            <ul className="mt-5 flex flex-wrap gap-2">
              {socialLinks.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target={social.href.startsWith("http") ? "_blank" : undefined}
                    rel={social.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="inline-flex items-center min-h-[44px] rounded-md border border-white/15 px-4 text-white/70 text-xs font-semibold hover:border-tedx-red hover:text-white transition-colors"
                  >
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-white/10 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between text-xs text-white/40">
          <p>This independent TEDx event is operated under license from TED.</p>
          <a
            href="https://www.ted.com/tedx"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white transition-colors"
          >
            <span className="inline-flex items-center min-h-[44px]">Learn more about TEDx →</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
