"use client";

import { siteConfig } from "@/lib/config";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { HelpCircle } from "lucide-react";

export function FAQ() {
  const [headerRef, isHeaderInView] = useScrollAnimation<HTMLDivElement>();
  const [contentRef, isContentInView] = useScrollAnimation<HTMLDivElement>();

  return (
    <section id="faq" className="py-24 md:py-32 bg-muted/30 relative">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20">
          {/* Left: Header */}
          <div
            ref={headerRef}
            className={`lg:sticky lg:top-32 lg:self-start transition-all duration-700 ${
              isHeaderInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
            }`}
          >
            <Badge variant="secondary" className="mb-4 px-4 py-1.5">
              FAQ
            </Badge>
            <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-6 text-balance">
              Häufig gestellte Fragen
            </h2>
            <p className="text-lg text-muted-foreground mb-8 text-pretty">
              Hier finden Sie Antworten auf die häufigsten Fragen. 
              Sollten Sie weitere Fragen haben, kontaktieren Sie uns gerne.
            </p>
            
            {/* Contact Info */}
            <div className="bg-card rounded-2xl p-6 shadow-lg border">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <HelpCircle className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground mb-1">
                    Noch Fragen?
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    Ich helfe Ihnen gerne persönlich weiter.
                  </p>
                  <a
                    href={`tel:${siteConfig.contact.phone.replace(/\s/g, "")}`}
                    className="text-primary font-medium hover:underline"
                  >
                    {siteConfig.contact.phoneDisplay}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Accordion */}
          <div
            ref={contentRef}
            className={`transition-all duration-700 delay-200 ${
              isContentInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
            }`}
          >
            <Accordion type="single" collapsible className="space-y-4">
              {siteConfig.faq.map((item, index) => (
                <AccordionItem
                  key={index}
                  value={`item-${index}`}
                  className="bg-card rounded-xl border-0 shadow-sm overflow-hidden data-[state=open]:shadow-md transition-shadow"
                >
                  <AccordionTrigger className="px-6 py-4 text-left text-foreground hover:text-primary hover:no-underline [&[data-state=open]]:text-primary">
                    <span className="text-base md:text-lg font-medium">
                      {item.question}
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="px-6 pb-4 text-muted-foreground">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </div>
    </section>
  );
}
