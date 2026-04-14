"use client";

import { useScrollAnimation } from "@/hooks/use-scroll-animation";
import { Shield, Award, Star, BadgeCheck, ThumbsUp, MapPin } from "lucide-react";

const trustPartners = [
  { name: "MyHammer geprüft", abbreviation: "MH", Icon: BadgeCheck },
  { name: "Google Bewertung", abbreviation: "5.0★", Icon: Star },
  { name: "Einzelunternehmer", abbreviation: "EU", Icon: Shield },
  { name: "Bodenseeregion", abbreviation: "TT", Icon: MapPin },
  { name: "100% Zufriedenheit", abbreviation: "TOP", Icon: ThumbsUp },
  { name: "Qualitätsarbeit", abbreviation: "QA", Icon: Award },
];

// Duplicate for seamless loop
const allPartners = [...trustPartners, ...trustPartners, ...trustPartners];

export function TrustLogos() {
  const [ref, isInView] = useScrollAnimation<HTMLDivElement>();

  return (
    <section className="py-10 border-y border-border/60 bg-muted/20 overflow-hidden">
      <div ref={ref} className={`transition-all duration-700 ${isInView ? "opacity-100" : "opacity-0"}`}>
        <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase text-center mb-6">
          Geprüft &amp; Empfohlen – Qualität, der Sie vertrauen können
        </p>

        {/* Marquee track */}
        <div className="relative flex overflow-hidden [mask-image:linear-gradient(to_right,transparent_0%,black_10%,black_90%,transparent_100%)]">
          <div className="flex gap-6 animate-marquee hover:[animation-play-state:paused] will-change-transform">
            {allPartners.map((partner, index) => {
              const Icon = partner.Icon;
              return (
                <div
                  key={index}
                  className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-card border border-border/50 shadow-sm flex-shrink-0 group cursor-default hover:border-primary/40 hover:shadow-md transition-all duration-300"
                >
                  <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary transition-colors duration-300">
                    <Icon className="w-4 h-4 text-primary group-hover:text-primary-foreground transition-colors duration-300" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-foreground leading-none mb-0.5">
                      {partner.abbreviation}
                    </p>
                    <p className="text-[10px] text-muted-foreground leading-none whitespace-nowrap">
                      {partner.name}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
