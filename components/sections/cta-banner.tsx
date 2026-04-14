"use client";

import { siteConfig } from "@/lib/config";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";
import { Button } from "@/components/ui/button";
import { Phone, ArrowRight, Sparkles } from "lucide-react";

export function CTABanner() {
  const [ref, isInView] = useScrollAnimation<HTMLDivElement>();

  return (
    <section className="py-24 md:py-32 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-primary" />
      <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-primary/80" />
      
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-foreground/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-primary-foreground/5 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      {/* Grid Pattern */}
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)`,
          backgroundSize: '40px 40px'
        }}
      />

      <div className="container mx-auto px-4 relative">
        <div
          ref={ref}
          className={`max-w-4xl mx-auto text-center transition-all duration-1000 ${
            isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
          }`}
        >
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-primary-foreground/10 backdrop-blur-sm rounded-full px-4 py-2 mb-8">
            <Sparkles className="w-4 h-4 text-primary-foreground" />
            <span className="text-sm font-medium text-primary-foreground">
              Kostenlose Erstberatung
            </span>
          </div>

          {/* Headline */}
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-primary-foreground mb-6 text-balance">
            Bereit für Ihr nächstes Projekt?
          </h2>
          
          <p className="text-lg md:text-xl text-primary-foreground/80 max-w-2xl mx-auto mb-10 text-pretty">
            Kontaktieren Sie mich noch heute für ein unverbindliches Angebot. 
            Ich berate Sie gerne zu allen Fragen rund um {siteConfig.trade}-Arbeiten.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              size="lg"
              variant="secondary"
              asChild
              className="group text-lg px-8 py-6 bg-primary-foreground text-primary hover:bg-primary-foreground/90"
            >
              <a href="#kontakt">
                Angebot anfordern
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </a>
            </Button>
            
            <Button
              size="lg"
              variant="outline"
              asChild
              className="group text-lg px-8 py-6 border-primary-foreground/50 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20"
            >
              <a href={`tel:${siteConfig.contact.phone.replace(/\s/g, "")}`}>
                <Phone className="mr-2 w-5 h-5" />
                {siteConfig.contact.phone}
              </a>
            </Button>
          </div>

          {/* Trust Points */}
          <div className="flex flex-wrap justify-center gap-6 mt-12 text-primary-foreground/70 text-sm">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 bg-primary-foreground rounded-full" />
              Unverbindlich
            </span>
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 bg-primary-foreground rounded-full" />
              Kostenlose Beratung
            </span>
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 bg-primary-foreground rounded-full" />
              Schnelle Rückmeldung
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
