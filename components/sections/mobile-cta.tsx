"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/config";
import { Phone, MessageCircle, Calendar } from "lucide-react";

export function MobileCTA() {
  const [isVisible, setIsVisible] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      // Show after scrolling down 300px
      if (currentScrollY > 300) {
        // Hide when scrolling up fast, show when scrolling down or slow scroll
        if (currentScrollY < lastScrollY - 50) {
          setIsVisible(false);
        } else {
          setIsVisible(true);
        }
      } else {
        setIsVisible(false);
      }
      
      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 z-40 md:hidden transition-transform duration-300 ${
        isVisible ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="bg-card/95 backdrop-blur-lg border-t shadow-2xl px-4 py-3 safe-area-inset-bottom">
        <div className="flex gap-2">
          {/* Call Button */}
          <Button
            asChild
            variant="outline"
            className="flex-1 h-12"
          >
            <a href={`tel:${siteConfig.contact.phone.replace(/\s/g, "")}`}>
              <Phone className="w-4 h-4 mr-2" />
              Anrufen
            </a>
          </Button>

          {/* Primary CTA */}
          <Button
            asChild
            className="flex-[2] h-12"
          >
            <a href="#kontakt">
              <Calendar className="w-4 h-4 mr-2" />
              Kostenlos anfragen
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}
