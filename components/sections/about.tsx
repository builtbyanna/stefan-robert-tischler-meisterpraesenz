"use client";

import { siteConfig } from "@/lib/config";
import { useScrollAnimation, useStaggeredAnimation } from "@/hooks/use-scroll-animation";
import { AnimatedCounter } from "@/components/animated-counter";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2 } from "lucide-react";
import Image from "next/image";

export function About() {
  const [leftRef, isLeftInView] = useScrollAnimation<HTMLDivElement>();
  const [rightRef, isRightInView] = useScrollAnimation<HTMLDivElement>();
  const [featuresRef, visibleFeatures] = useStaggeredAnimation<HTMLUListElement>(
    siteConfig.about.features.length,
    { threshold: 0.2 }
  );

  return (
    <section id="ueber-uns" className="py-24 md:py-32 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-1/2 -translate-y-1/2 -left-64 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl" />
      
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Left: Image + Stats */}
          <div
            ref={leftRef}
            className={`relative transition-all duration-1000 ${
              isLeftInView ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-20"
            }`}
          >
            {/* Main Image */}
            <div className="relative rounded-3xl overflow-hidden shadow-2xl">
              <div className="aspect-[4/3] relative bg-muted">
                <Image
                  src={siteConfig.about.image}
                  alt={siteConfig.about.ownerName}
                  fill
                  className="object-cover"
                />
                {/* Overlay Gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-transparent to-transparent" />
                
                {/* Stats Overlay */}
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center text-card">
                      <p className="text-2xl md:text-3xl font-bold">
                        <AnimatedCounter end={5.0} decimals={1} />
                      </p>
                      <p className="text-xs opacity-80">Google Sterne</p>
                    </div>
                    <div className="text-center text-card border-x border-card/20">
                      <p className="text-2xl md:text-3xl font-bold">
                        <AnimatedCounter end={11} suffix="+" />
                      </p>
                      <p className="text-xs opacity-80">Bewertungen</p>
                    </div>
                    <div className="text-center text-card">
                      <p className="text-2xl md:text-3xl font-bold">
                        <AnimatedCounter end={100} suffix="%" />
                      </p>
                      <p className="text-xs opacity-80">Zufriedenheit</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Badge */}
            <div className="absolute -top-4 -right-4 md:top-6 md:-right-6 bg-primary text-primary-foreground px-6 py-3 rounded-2xl shadow-lg transform rotate-3 hover:rotate-0 transition-transform duration-300">
              <p className="font-bold text-lg">Einzelunternehmer</p>
              <p className="text-sm opacity-90">Persönlich & Zuverlässig</p>
            </div>
          </div>

          {/* Right: Content */}
          <div
            ref={rightRef}
            className={`transition-all duration-1000 delay-200 ${
              isRightInView ? "opacity-100 translate-x-0" : "opacity-0 translate-x-20"
            }`}
          >
            <Badge variant="secondary" className="mb-4 px-4 py-1.5">
              Über mich
            </Badge>
            
            <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-6 text-balance">
              {siteConfig.about.headline}
            </h2>
            
            <p className="text-lg text-muted-foreground leading-relaxed mb-8 text-pretty">
              {siteConfig.about.description}
            </p>

            {/* Features List */}
            <ul ref={featuresRef} className="space-y-4 mb-8">
              {siteConfig.about.features.map((feature, index) => (
                <li
                  key={index}
                  className={`flex items-center gap-3 transition-all duration-500 ${
                    visibleFeatures[index]
                      ? "opacity-100 translate-x-0"
                      : "opacity-0 -translate-x-10"
                  }`}
                  style={{ transitionDelay: `${index * 100}ms` }}
                >
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-foreground">{feature}</span>
                </li>
              ))}
            </ul>

            {/* Quote */}
            <blockquote className="relative pl-6 border-l-4 border-primary italic text-muted-foreground">
              <p className="mb-2">
                &ldquo;{siteConfig.about.quote}&rdquo;
              </p>
              <cite className="text-sm not-italic font-medium text-foreground">
                — {siteConfig.about.ownerName}, {siteConfig.about.ownerTitle}
              </cite>
            </blockquote>
          </div>
        </div>
      </div>
    </section>
  );
}
