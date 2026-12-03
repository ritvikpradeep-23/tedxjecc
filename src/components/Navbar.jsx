import { useEffect, useState } from "react";
import { navLinks } from "../data/siteData";
import Button from "./Button";
import Logo from "./Logo";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeHref, setActiveHref] = useState("");

  useEffect(() => {
    const sections = navLinks
      .map((link) => document.querySelector(link.href))
      .filter(Boolean);

    const onScroll = () => {
      setScrolled(window.scrollY > 40);

      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(scrollable > 0 ? Math.min(100, (window.scrollY / scrollable) * 100) : 0);

      const activationLine = window.innerHeight * 0.4;
      let current = "";
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= activationLine) {
          current = `#${section.id}`;
        }
      }
      setActiveHref(current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 px-6 sm:px-8 transition-all duration-300 ${
        scrolled || menuOpen ? "bg-tedx-black/90 backdrop-blur-md border-b border-white/10" : "bg-transparent border-b border-transparent"
      }`}
    >
      <nav className="max-w-7xl mx-auto flex items-center justify-between h-16">
        <a href="#hero" aria-label="TEDxJEC Cheruthuruthy — back to top" className="text-lg sm:text-xl">
          <Logo />
        </a>

        <ul className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className={`relative text-sm font-semibold transition-colors duration-200 after:absolute after:left-0 after:-bottom-1.5 after:h-0.5 after:bg-tedx-red after:transition-all after:duration-300 ${
                  activeHref === link.href
                    ? "text-white after:w-full"
                    : "text-white/65 hover:text-white after:w-0 hover:after:w-full"
                }`}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden md:block">
          <Button as="a" href="#tickets" variant="primary" className="!px-5 !py-2.5">
            Get Tickets
          </Button>
        </div>

        <button
          type="button"
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
          className="md:hidden flex flex-col gap-1.5 p-2"
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span className={`block h-0.5 w-6 bg-white transition-transform ${menuOpen ? "translate-y-2 rotate-45" : ""}`} />
          <span className={`block h-0.5 w-6 bg-white transition-opacity ${menuOpen ? "opacity-0" : ""}`} />
          <span className={`block h-0.5 w-6 bg-white transition-transform ${menuOpen ? "-translate-y-2 -rotate-45" : ""}`} />
        </button>
      </nav>

      {menuOpen && (
        <div className="md:hidden absolute top-full inset-x-0 h-[calc(100dvh-4rem)] overflow-y-auto bg-tedx-black px-6 pb-10 pt-4 flex flex-col">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={closeMenu}
              className={`text-2xl font-bold tracking-tight py-3 border-b border-white/10 transition-colors ${
                activeHref === link.href ? "text-tedx-red" : "text-white hover:text-tedx-red"
              }`}
            >
              {link.label}
            </a>
          ))}
          <Button as="a" href="#tickets" variant="primary" onClick={closeMenu} className="w-full mt-6">
            Get Tickets
          </Button>
        </div>
      )}

      <div
        className="absolute left-0 bottom-0 h-0.5 bg-tedx-red transition-[width] duration-150 ease-out"
        style={{ width: `${progress}%` }}
        aria-hidden="true"
      />
    </header>
  );
}
