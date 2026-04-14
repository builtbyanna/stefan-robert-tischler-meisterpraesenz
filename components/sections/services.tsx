"use client";

import { siteConfig } from "@/lib/config";
import { useScrollAnimation, useStaggeredAnimation } from "@/hooks/use-scroll-animation";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Package,
  DoorOpen,
  ArrowUpDown,
  Home,
  Utensils,
  Wrench,
  ArrowRight
} from "lucide-react";

const iconMap: Record<string, React.ElementType> = {
  package: Package,
  "door-open": DoorOpen,
  "arrow-up-down": ArrowUpDown,
  home: Home,
  utensils: Utensils,
  wrench: Wrench,
};

export function Services() {
  const [headerRef, isHeaderInView] = useScrollAnimation<HTMLDivElement>();
  const [gridRef, visibleItems] = useStaggeredAnimation<HTMLDivElement>(
    siteConfig.services.length,
    { threshold: 0.1 }
  );

  return (
    <section id="leistungen" className="py-24 md:py-32 bg-muted/30 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
      
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div 
          ref={headerRef}
          className={`max-w-3xl mx-auto text-center mb-16 transition-all duration-700 ${
            isHeaderInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
          }`}
        >
          <Badge variant="secondary" className="mb-4 px-4 py-1.5">
            Meine Leistungen
          </Badge>
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-6 text-balance">
            Professionelle {siteConfig.trade}-Lösungen für jeden Bedarf
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed text-pretty">
            Von der Planung bis zur Umsetzung – ich biete Ihnen das komplette Leistungsspektrum 
            mit höchsten Qualitätsstandards und persönlicher Betreuung.
          </p>
        </div>

        {/* Services Grid */}
        <div 
          ref={gridRef}
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
        >
          {siteConfig.services.map((service, index) => {
            const Icon = iconMap[service.icon] || Home;
            
            return (
              <Card
                key={index}
                className={`group relative overflow-hidden border-0 bg-card shadow-lg hover:shadow-2xl transition-all duration-500 ${
                  visibleItems[index] 
                    ? "opacity-100 translate-y-0" 
                    : "opacity-0 translate-y-10"
                }`}
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                {/* Hover Effect Background */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-primary/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                
                <CardHeader className="relative pb-0">
                  {/* Icon */}
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary group-hover:scale-110 transition-all duration-300">
                    <Icon className="w-7 h-7 text-primary group-hover:text-primary-foreground transition-colors" />
                  </div>
                  
                  <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">
                    {service.title}
                  </h3>
                </CardHeader>
                
                <CardContent className="relative pt-4">
                  <p className="text-muted-foreground mb-4 leading-relaxed">
                    {service.description}
                  </p>
                  
                  {/* Features */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {service.features.map((feature, i) => (
                      <Badge 
                        key={i} 
                        variant="secondary" 
                        className="text-xs bg-muted/50"
                      >
                        {feature}
                      </Badge>
                    ))}
                  </div>
                  
                  {/* Link */}
                  <button
                    onClick={() => window.dispatchEvent(new CustomEvent("open-chat", { detail: { service: service.title } }))}
                    className="inline-flex items-center text-sm font-medium text-primary opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0"
                  >
                    Mehr erfahren
                    <ArrowRight className="ml-1 w-4 h-4" />
                  </button>
                </CardContent>

                {/* Corner Decoration */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-primary/10 to-transparent rounded-bl-[100%] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </Card>
            );
          })}
        </div>

        {/* CTA */}
        <div className="mt-16 text-center">
          <Button size="lg" asChild className="group">
            <a href="#kontakt">
              Alle Leistungen anfragen
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}
