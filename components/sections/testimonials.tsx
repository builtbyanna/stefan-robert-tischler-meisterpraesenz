"use client";

import { useState, useEffect, useRef } from "react";
import { siteConfig } from "@/lib/config";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Star, Quote, ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";

export function Testimonials() {
  const [headerRef, isHeaderInView] = useScrollAnimation<HTMLDivElement>();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Autoplay
  useEffect(() => {
    if (!isAutoPlaying) return;
    
    const interval = setInterval(() => {
      setCurrentIndex((prev) => 
        prev === siteConfig.testimonials.length - 1 ? 0 : prev + 1
      );
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying]);

  const nextSlide = () => {
    setIsAutoPlaying(false);
    setCurrentIndex((prev) => 
      prev === siteConfig.testimonials.length - 1 ? 0 : prev + 1
    );
  };

  const prevSlide = () => {
    setIsAutoPlaying(false);
    setCurrentIndex((prev) => 
      prev === 0 ? siteConfig.testimonials.length - 1 : prev - 1
    );
  };

  // Touch handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.touches[0].clientX);
    setIsAutoPlaying(false);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart) return;
    const touchEnd = e.changedTouches[0].clientX;
    const diff = touchStart - touchEnd;
    if (Math.abs(diff) > 50) {
      if (diff > 0) nextSlide();
      else prevSlide();
    }
    setTouchStart(null);
  };

  return (
    <section id="bewertungen" className="py-24 md:py-32 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/20 to-background" />
      
      <div className="container mx-auto px-4 relative">
        {/* Header */}
        <div
          ref={headerRef}
          className={`max-w-3xl mx-auto text-center mb-16 transition-all duration-700 ${
            isHeaderInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
          }`}
        >
          <Badge variant="secondary" className="mb-4 px-4 py-1.5">
            Kundenstimmen
          </Badge>
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-6 text-balance">
            Was meine Kunden sagen
          </h2>
          <p className="text-lg text-muted-foreground text-pretty">
            Zufriedene Kunden sind meine beste Referenz. 
            Lesen Sie echte Google-Bewertungen.
          </p>
          
          {/* Google Rating Badge */}
          <div className="inline-flex items-center gap-3 mt-8 bg-card rounded-full px-6 py-3 shadow-lg">
            <div className="flex text-amber-500">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-current" />
              ))}
            </div>
            <div className="text-left">
              <p className="font-bold text-foreground">5.0 / 5</p>
              <p className="text-xs text-muted-foreground">11 Google Bewertungen</p>
            </div>
          </div>
        </div>

        {/* Testimonial Slider */}
        <div className="max-w-4xl mx-auto">
          <div className="relative"
            ref={containerRef}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            role="region"
            aria-label="Testimonial Slider"
          >
            {/* Main Card */}
            <Card className="border-0 shadow-2xl overflow-hidden">
              <CardContent className="p-8 md:p-12">
                {/* Quote Icon */}
                <Quote className="w-12 h-12 text-primary/20 mb-6" />
                
                {/* Testimonial Content */}
                <div className="min-h-[200px] flex flex-col justify-between">
                  <blockquote className="text-xl md:text-2xl text-foreground leading-relaxed mb-8">
                    &ldquo;{siteConfig.testimonials[currentIndex].text}&rdquo;
                  </blockquote>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      {/* Stars */}
                      <div className="flex text-amber-500 mb-2">
                        {[...Array(siteConfig.testimonials[currentIndex].rating)].map((_, i) => (
                          <Star key={i} className="w-5 h-5 fill-current" />
                        ))}
                      </div>
                      
                      {/* Author */}
                      <p className="font-bold text-foreground">
                        {siteConfig.testimonials[currentIndex].name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {siteConfig.testimonials[currentIndex].location}
                      </p>
                    </div>
                    
                    {/* Project Badge */}
                    <Badge variant="secondary" className="hidden md:block">
                      {siteConfig.testimonials[currentIndex].project}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Navigation Buttons */}
            <div className="absolute top-1/2 -translate-y-1/2 -left-4 md:-left-6">
              <Button
                size="icon"
                variant="secondary"
                onClick={prevSlide}
                className="rounded-full shadow-lg hover:scale-110 transition-transform"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
            </div>
            <div className="absolute top-1/2 -translate-y-1/2 -right-4 md:-right-6">
              <Button
                size="icon"
                variant="secondary"
                onClick={nextSlide}
                className="rounded-full shadow-lg hover:scale-110 transition-transform"
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Dots Navigation */}
          <div className="flex justify-center gap-2 mt-8">
            {siteConfig.testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  setIsAutoPlaying(false);
                  setCurrentIndex(index);
                }}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  index === currentIndex
                    ? "bg-primary w-8"
                    : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
                }`}
                aria-label={`Zur Bewertung ${index + 1}`}
              />
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center mt-12">
          <Button variant="outline" asChild className="group">
            <a href={siteConfig.social.google} target="_blank" rel="noopener noreferrer">
              Alle Bewertungen auf Google
              <ExternalLink className="ml-2 w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}
