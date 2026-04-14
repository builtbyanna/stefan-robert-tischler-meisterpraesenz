import { Navbar } from "@/components/sections/navbar";
import { Hero } from "@/components/sections/hero";
import { TrustLogos } from "@/components/sections/trust-logos";
import { Services } from "@/components/sections/services";
import { About } from "@/components/sections/about";
import { Projects } from "@/components/sections/projects";
import { Testimonials } from "@/components/sections/testimonials";
import { CTABanner } from "@/components/sections/cta-banner";
import { FAQ } from "@/components/sections/faq";
import { Contact } from "@/components/sections/contact";
import { Footer } from "@/components/sections/footer";
import { ChatWidget } from "@/components/chat/chat-widget";
import { MobileCTA } from "@/components/sections/mobile-cta";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "name": "RST - Robert Stefan Tischlerei",
  "alternateName": "RST Tischlerei",
  "description": "Tischlerei Robert Stefan in Meiseldorf: Maßmöbel, Fenster, Türen, Treppen und Innenausbau. Handwerk seit 2009 – persönlich, zuverlässig und solide.",
  "telephone": "+436645106690",
  "email": "robert.stefan@aon.at",
  "foundingDate": "2009",
  "priceRange": "€€",
  "image": "https://images.herold.at/optimize?url=https%3A%2F%2Fwww.herold.at%2FFS%2Fpicture%2F5%2F2%2F9%2F31403925.gif&format=webp&width=320",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Kattau 85",
    "addressLocality": "Meiseldorf",
    "postalCode": "3730",
    "addressRegion": "Niederösterreich",
    "addressCountry": "AT"
  },
  "geo": {
    "@type": "GeoCoordinates",
    "latitude": 48.6783,
    "longitude": 15.8071
  },
  "openingHoursSpecification": [
    {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      "opens": "07:00",
      "closes": "18:00"
    }
  ],
  "sameAs": [
    "https://www.herold.at/gelbe-seiten/meiseldorf/f8Ww7/rst-robert-stefan-rundum-solide-tischlerarbeiten/"
  ],
  "hasOfferCatalog": {
    "@type": "OfferCatalog",
    "name": "Tischlerarbeiten",
    "itemListElement": [
      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Maßmöbel" } },
      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Fenster & Türen" } },
      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Treppen" } },
      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Innenausbau" } },
      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Küchen" } },
      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Reparaturen" } }
    ]
  }
};

export default function Home() {
  return (
    <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
    <main className="relative">
      <Navbar />
      <Hero />
      <TrustLogos />
      <Services />
      <About />
      <Projects />
      <Testimonials />
      <CTABanner />
      <FAQ />
      <Contact />
      <Footer />
      
      {/* Chat Widget & Mobile CTA */}
      <ChatWidget />
      <MobileCTA />
    </main>
    </>
  );
}
