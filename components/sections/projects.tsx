"use client";

import { useState } from "react";
import { siteConfig, projectCategories } from "@/lib/config";
import { useScrollAnimation, useStaggeredAnimation } from "@/hooks/use-scroll-animation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";

export function Projects() {
  const [headerRef, isHeaderInView] = useScrollAnimation<HTMLDivElement>();
  const [gridRef, visibleItems] = useStaggeredAnimation<HTMLDivElement>(siteConfig.projects.length);
  const [activeCategory, setActiveCategory] = useState("Alle");

  const filteredProjects = activeCategory === "Alle"
    ? siteConfig.projects
    : siteConfig.projects.filter(p => p.category === activeCategory);

  return (
    <section id="projekte" className="py-24 md:py-32 bg-muted/30 relative overflow-hidden">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div
          ref={headerRef}
          className={`max-w-3xl mx-auto text-center mb-12 transition-all duration-700 ${
            isHeaderInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
          }`}
        >
          <Badge variant="secondary" className="mb-4 px-4 py-1.5">
            Meine Projekte
          </Badge>
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-6 text-balance">
            Referenzen, die überzeugen
          </h2>
          <p className="text-lg text-muted-foreground text-pretty">
            Entdecken Sie eine Auswahl meiner erfolgreich abgeschlossenen Projekte 
            und überzeugen Sie sich von meiner Qualitätsarbeit.
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {projectCategories.map((category) => (
            <Button
              key={category}
              variant={activeCategory === category ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveCategory(category)}
              className="rounded-full"
            >
              {category}
            </Button>
          ))}
        </div>

        {/* Projects Grid */}
        <div 
          ref={gridRef}
          className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          {filteredProjects.map((project, index) => (
            <div
              key={index}
              className={`group relative bg-card rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 ${
                visibleItems[index]
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-10"
              }`}
            >
              {/* Image Container */}
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image
                  src={project.image}
                  alt={project.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                
                {/* Overlay on hover */}
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                
                {/* Category Badge */}
                <Badge className="absolute top-3 right-3 bg-background/90 backdrop-blur-sm text-foreground">
                  {project.category}
                </Badge>
                
                {/* Hover Content */}
                <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                  <p className="text-card text-sm">
                    {project.description}
                  </p>
                </div>
              </div>

              {/* Content */}
              <div className="p-4">
                <div className="flex items-start justify-between">
                  <h3 className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                    {project.title}
                  </h3>
                  <Button size="icon" variant="ghost" className="rounded-full h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                    <ArrowUpRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-16 text-center">
          <Button size="lg" variant="outline" asChild className="group">
            <a href="#kontakt">
              Ihr Projekt besprechen
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}
