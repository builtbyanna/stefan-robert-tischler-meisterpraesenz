"use client";

import { siteConfig } from "@/lib/config";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";
import Image from "next/image";
import {
  Shield,
  Clock,
  Star,
  CheckCircle2,
  ArrowRight,
  Play,
  ChevronDown,
  User
} from "lucide-react";

const iconMap: Record<string, React.ReactNode> = {
  shield: <Shield className="w-4 h-4" />,
  clock: <Clock className="w-4 h-4" />,
  star: <Star className="w-4 h-4" />,
  check: <CheckCircle2 className="w-4 h-4" />,
  user: <User className="w-4 h-4" />,
};

export function Hero() {
  const [ref, isInView] = useScrollAnimation<HTMLDivElement>();

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `url(${siteConfig.hero.backgroundImage})`,
          filter: 'brightness(0.35) saturate(0.9)',
        }}
      />
      
      {/* Overlay Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-background/80 via-background/60 to-background/40" />

      {/* Grid Pattern */}
      <div 
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)`,
          backgroundSize: '60px 60px'
        }}
      />

      <div className="container mx-auto px-4 py-32 relative z-10">
        <div 
          ref={ref}
          className={`max-w-5xl mx-auto text-center transition-all duration-1000 ${
            isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
          }`}
        >
          {/* Logo */}
          <div className="flex justify-center mb-10">
            <div className="relative w-36 h-36 md:w-44 md:h-44 rounded-2xl overflow-hidden bg-card/90 backdrop-blur-sm border border-white/20 shadow-2xl shadow-black/40 p-2 animate-float">
              <Image
                src={siteConfig.logo.src}
                alt={siteConfig.logo.alt}
                fill
                className="object-contain"
                priority
              />
            </div>
          </div>

          {/* Trust Badges */}
          <div className="flex flex-wrap justify-center gap-3 mb-8">
            {siteConfig.trustBadges.map((badge, index) => (
              <Badge
                key={index}
                variant="secondary"
                className="px-4 py-2 text-sm bg-card/80 backdrop-blur-sm border shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-0.5"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <span className="text-primary mr-2">
                  {iconMap[badge.icon]}
                </span>
                {badge.label}
              </Badge>
            ))}
          </div>

          {/* Headline */}
          <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-foreground leading-tight mb-4 text-balance">
            <span className="inline-block">{siteConfig.hero.headline}</span>
            <br />
            <span className="text-primary relative">
              {siteConfig.hero.subheadline}
              <svg
                className="absolute -bottom-2 left-0 w-full h-3 text-primary/30"
                viewBox="0 0 200 12"
                preserveAspectRatio="none"
              >
                <path
                  d="M0 9C50 9 50 3 100 3S150 9 200 9"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          {/* Description */}
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-10 leading-relaxed text-pretty">
            {siteConfig.hero.description}
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Button size="lg" asChild className="group text-lg px-8 py-6 shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300">
              <a href="#kontakt">
                {siteConfig.hero.ctaPrimary}
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </a>
            </Button>
            <Button size="lg" variant="outline" asChild className="group text-lg px-8 py-6 hover:bg-muted/50 transition-all duration-300">
              <a href="#leistungen">
                <Play className="mr-2 w-5 h-5 group-hover:scale-110 transition-transform" />
                {siteConfig.hero.ctaSecondary}
              </a>
            </Button>
          </div>

          {/* Stats Preview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {siteConfig.stats.map((stat, index) => (
              <div
                key={index}
                className="group relative bg-card/50 backdrop-blur-sm rounded-2xl p-6 border hover:border-primary/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <p className="text-3xl md:text-4xl font-bold text-primary mb-1 group-hover:scale-105 transition-transform">
                  {stat.value}
                </p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <a
            href="#leistungen"
            className="flex flex-col items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
          >
            <span className="text-xs uppercase tracking-wider">Mehr erfahren</span>
            <ChevronDown className="w-5 h-5" />
          </a>
        </div>
      </div>
    </section>
  );
}
