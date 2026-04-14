"use client";

import { siteConfig } from "@/lib/config";
import { MapPin } from "lucide-react";
import Image from "next/image";

const footerLinks = {
  leistungen: [
    { label: "Maßmöbel", href: "#leistungen" },
    { label: "Fenster & Türen", href: "#leistungen" },
    { label: "Treppen", href: "#leistungen" },
    { label: "Innenausbau", href: "#leistungen" },
    { label: "Küchen", href: "#leistungen" },
    { label: "Reparaturen", href: "#leistungen" },
  ],
  unternehmen: [
    { label: "Über mich", href: "#ueber-uns" },
    { label: "Projekte", href: "#projekte" },
    { label: "Bewertungen", href: "#bewertungen" },
    { label: "FAQ", href: "#faq" },
  ],
  rechtliches: [
    { label: "Impressum", href: "/impressum" },
    { label: "Datenschutz", href: "/datenschutz" },
  ],
};

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-foreground text-background relative overflow-hidden">
      {/* Top Wave */}
      <div className="absolute top-0 left-0 right-0 h-16 bg-background">
        <svg
          className="absolute bottom-0 w-full h-16 text-foreground"
          preserveAspectRatio="none"
          viewBox="0 0 1440 54"
        >
          <path
            fill="currentColor"
            d="M0 22L60 16.7C120 11 240 1.00001 360 0.700012C480 1.00001 600 11 720 16.7C840 22 960 22 1080 19.8C1200 17 1320 11 1380 8.3L1440 5.7V54H1380C1320 54 1200 54 1080 54C960 54 840 54 720 54C600 54 480 54 360 54C240 54 120 54 60 54H0V22Z"
          />
        </svg>
      </div>

      <div className="container mx-auto px-4 pt-24 pb-8">
        {/* Main Footer Content */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 lg:gap-12 mb-12">
          {/* Company Info */}
          <div className="col-span-2 md:col-span-4 lg:col-span-2">
            {/* Logo */}
            <div className="flex items-center gap-3 mb-6">
              <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-card/90">
                <Image
                  src={siteConfig.logo.src}
                  alt={siteConfig.logo.alt}
                  fill
                  className="object-contain"
                />
              </div>
              <div>
                <p className="font-bold leading-none">{siteConfig.companyName}</p>
                <p className="text-sm opacity-70">{siteConfig.slogan}</p>
              </div>
            </div>

            <p className="text-sm opacity-80 mb-6 max-w-sm leading-relaxed">
              Ihr zuverlässiger Partner für {siteConfig.trade}
              im Waldviertel & der Region Horn. Maßgefertigte Holzarbeiten mit persönlicher Betreuung.
            </p>

            {/* Contact Quick Info */}
            <div className="space-y-2 text-sm">
              <p className="opacity-80">{siteConfig.contact.address}</p>
              <p>
                <a 
                  href={`tel:${siteConfig.contact.phone.replace(/\s/g, "")}`}
                  className="hover:text-primary transition-colors"
                >
                  {siteConfig.contact.phoneDisplay}
                </a>
              </p>
              <p>
                <a 
                  href={`mailto:${siteConfig.contact.email}`}
                  className="hover:text-primary transition-colors"
                >
                  {siteConfig.contact.email}
                </a>
              </p>
            </div>
          </div>

          {/* Links: Leistungen */}
          <div>
            <h3 className="font-bold mb-4">Leistungen</h3>
            <ul className="space-y-2">
              {footerLinks.leistungen.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    className="text-sm opacity-70 hover:opacity-100 hover:text-primary transition-all"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Links: Unternehmen */}
          <div>
            <h3 className="font-bold mb-4">RST Stefan</h3>
            <ul className="space-y-2">
              {footerLinks.unternehmen.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    className="text-sm opacity-70 hover:opacity-100 hover:text-primary transition-all"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Links: Rechtliches */}
          <div>
            <h3 className="font-bold mb-4">Rechtliches</h3>
            <ul className="space-y-2">
              {footerLinks.rechtliches.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    className="text-sm opacity-70 hover:opacity-100 hover:text-primary transition-all"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>

            {/* External Links */}
            <div className="flex gap-3 mt-6">
              <a
                href={siteConfig.social.google}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Google Maps"
                className="w-10 h-10 rounded-lg bg-background/10 flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-all duration-300"
              >
                <MapPin className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-background/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm opacity-60 text-center md:text-left">
            © {currentYear} {siteConfig.companyName}. Alle Rechte vorbehalten.
          </p>
          
          <div className="flex items-center gap-4 text-sm opacity-60">
            <span>Meiseldorf</span>
            <span>|</span>
            <span>Waldviertel</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
