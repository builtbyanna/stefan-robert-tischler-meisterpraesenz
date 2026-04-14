"use client";

import { useState } from "react";
import { siteConfig } from "@/lib/config";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Phone,
  MapPin,
  Send,
  AlertCircle,
  CheckCircle2,
  MessageCircle,
  Maximize2,
  X,
  Clock,
} from "lucide-react";
import { Spinner } from "@/components/ui/spinner";

export function Contact() {
  const [headerRef, isHeaderInView] = useScrollAnimation<HTMLDivElement>();
  const [formRef, isFormInView] = useScrollAnimation<HTMLDivElement>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [whatsappConsent, setWhatsappConsent] = useState(false);
  const [mapsLoaded, setMapsLoaded] = useState(false);
  const [mapsExpanded, setMapsExpanded] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const form = e.currentTarget;
    const formData = new FormData(form);

    try {
      await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          phone: formData.get("phone"),
          email: formData.get("email"),
          service: formData.get("service"),
          message: formData.get("message"),
          whatsappConsent,
          source: "contact-form",
          timestamp: new Date().toISOString(),
          page: window.location.href,
        }),
      });
      setIsSubmitted(true);
    } catch {
      setError("Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Google Maps embed URL for Tettnang
  const mapsEmbedUrl = `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d21466.93!2d${siteConfig.contact.coordinates.lng}!3d${siteConfig.contact.coordinates.lat}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x479b09c2e0c8b6d1%3A0x400b8d3d28f2c00!2sTettnang!5e0!3m2!1sde!2sde!4v1700000000000!5m2!1sde!2sde`;

  return (
    <section id="kontakt" className="py-24 md:py-32 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-background" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

      <div className="container mx-auto px-4 relative">
        {/* Header */}
        <div
          ref={headerRef}
          className={`max-w-3xl mx-auto text-center mb-16 transition-all duration-700 ${
            isHeaderInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
          }`}
        >
          <Badge variant="secondary" className="mb-4 px-4 py-1.5">
            Kontakt
          </Badge>
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-6 text-balance">
            Starten Sie Ihr Projekt
          </h2>
          <p className="text-lg text-muted-foreground text-pretty">
            Kontaktieren Sie mich für ein unverbindliches Angebot.
            Ich melde mich schnellstmöglich bei Ihnen.
          </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Left: Contact Form */}
          <div
            ref={formRef}
            className={`lg:col-span-3 order-1 transition-all duration-700 delay-200 ${
              isFormInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
            }`}
          >
            <Card className="border border-border shadow-xl overflow-hidden">
              <CardContent className="p-6 md:p-8">
                {isSubmitted ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-float">
                      <CheckCircle2 className="w-8 h-8 text-green-600" />
                    </div>
                    <h3 className="font-heading text-2xl font-bold text-foreground mb-2">Vielen Dank!</h3>
                    <p className="text-muted-foreground mb-6">
                      Ich habe Ihre Anfrage erhalten und melde mich schnellstmöglich bei Ihnen.
                    </p>
                    <Button variant="outline" onClick={() => setIsSubmitted(false)}>
                      Neue Anfrage senden
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                      <h3 className="font-heading text-xl font-bold text-foreground mb-1">Anfrage senden</h3>
                      <p className="text-sm text-muted-foreground">Kostenlos & unverbindlich</p>
                    </div>

                    <FieldGroup>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <Field>
                          <FieldLabel htmlFor="name">Name *</FieldLabel>
                          <Input id="name" name="name" placeholder="Max Mustermann" required />
                        </Field>
                        <Field>
                          <FieldLabel htmlFor="phone">Telefon *</FieldLabel>
                          <Input id="phone" name="phone" type="tel" placeholder="0170 123 456 78" required />
                        </Field>
                      </div>

                      <Field>
                        <FieldLabel htmlFor="email">E-Mail</FieldLabel>
                        <Input id="email" name="email" type="email" placeholder="max@beispiel.de" />
                      </Field>

                      <Field>
                        <FieldLabel htmlFor="service">Gewünschte Leistung</FieldLabel>
                        <select
                          id="service"
                          name="service"
                          className="w-full h-10 px-3 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-shadow"
                        >
                          <option value="">Bitte wählen...</option>
                          {siteConfig.services.map((service) => (
                            <option key={service.title} value={service.title}>
                              {service.title}
                            </option>
                          ))}
                          <option value="other">Sonstiges</option>
                        </select>
                      </Field>

                      <Field>
                        <FieldLabel htmlFor="message">Ihre Nachricht *</FieldLabel>
                        <Textarea
                          id="message"
                          name="message"
                          placeholder="Beschreiben Sie Ihr Anliegen kurz..."
                          rows={4}
                          required
                        />
                      </Field>

                      {/* WhatsApp Consent */}
                      <div className="flex items-start gap-3 p-3 rounded-xl bg-green-50 border border-green-200">
                        <Checkbox
                          id="whatsapp-consent"
                          checked={whatsappConsent}
                          onCheckedChange={(v) => setWhatsappConsent(!!v)}
                        />
                        <Label htmlFor="whatsapp-consent" className="text-sm text-green-900 leading-relaxed cursor-pointer">
                          Ich bin damit einverstanden, per WhatsApp kontaktiert zu werden.
                        </Label>
                      </div>

                      <div className="flex items-start gap-3">
                        <Checkbox id="privacy" name="privacy" required className="mt-0.5" />
                        <label htmlFor="privacy" className="text-sm text-muted-foreground leading-relaxed cursor-pointer">
                          Ich stimme der Verarbeitung meiner Daten gemäß der{" "}
                          <a href="/datenschutz" className="text-primary hover:underline font-medium">
                            Datenschutzerklärung
                          </a>{" "}
                          zu. *
                        </label>
                      </div>
                    </FieldGroup>

                    {error && (
                      <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive">
                        <AlertCircle className="w-4 h-4 flex-shrink-0" />
                        <p className="text-sm">{error}</p>
                      </div>
                    )}

                    <Button type="submit" size="lg" className="w-full font-semibold" disabled={isSubmitting}>
                      {isSubmitting ? (
                        <>
                          <Spinner className="mr-2" />
                          Wird gesendet...
                        </>
                      ) : (
                        <>
                          <Send className="mr-2 w-4 h-4" />
                          Anfrage absenden
                        </>
                      )}
                    </Button>

                    <p className="text-center text-xs text-muted-foreground">
                      Kostenlose Erstberatung | Unverbindliches Angebot | Schnelle Rückmeldung
                    </p>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right: Map + Info Cards */}
          <div className="lg:col-span-2 order-2 flex flex-col gap-5">
            {/* Google Maps */}
            <div className="rounded-2xl overflow-hidden border border-border shadow-md aspect-[4/3] lg:flex-1 relative bg-muted group/map">
              {/* Loading skeleton */}
              {!mapsLoaded && (
                <div className="absolute inset-0 bg-gradient-to-r from-muted via-muted/50 to-muted animate-pulse flex items-center justify-center z-10">
                  <div className="text-center">
                    <Spinner className="mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground">Karte wird geladen...</p>
                  </div>
                </div>
              )}

              {/* iframe */}
              <iframe
                src={mapsEmbedUrl}
                width="100%"
                height="100%"
                style={{ border: 0, minHeight: "220px", pointerEvents: "none" }}
                loading="lazy"
                title="Standort auf Google Maps"
                onLoad={() => setMapsLoaded(true)}
                className="w-full h-full"
                tabIndex={-1}
                aria-hidden="true"
              />

              {/* Expand button */}
              <div
                className="absolute inset-0 cursor-pointer z-20"
                onClick={() => setMapsExpanded(true)}
                role="button"
                aria-label="Karte vergrößern"
              >
                <div className="absolute bottom-3 right-3 opacity-0 group-hover/map:opacity-100 transition-opacity duration-200">
                  <div className="flex items-center gap-1.5 bg-background/90 backdrop-blur-sm border border-border rounded-lg px-3 py-1.5 shadow-md text-xs font-medium text-foreground">
                    <Maximize2 className="w-3.5 h-3.5" />
                    Vergrößern
                  </div>
                </div>
              </div>
            </div>

            {/* Fullscreen Map Modal */}
            {mapsExpanded && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8"
                style={{ animation: "slide-up-fade 0.25s cubic-bezier(0.16,1,0.3,1) forwards" }}
              >
                <div
                  className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                  onClick={() => setMapsExpanded(false)}
                  aria-hidden="true"
                />
                <div
                  className="relative w-full max-w-5xl bg-card rounded-2xl overflow-hidden shadow-2xl border border-border"
                  style={{ height: "min(80vh, 640px)", animation: "slide-up-fade 0.3s cubic-bezier(0.16,1,0.3,1) forwards" }}
                >
                  <div className="absolute top-0 inset-x-0 flex items-center justify-between px-4 py-3 bg-card/90 backdrop-blur-sm border-b border-border z-10">
                    <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                      <MapPin className="w-4 h-4 text-primary" />
                      {siteConfig.contact.address}
                    </div>
                    <button
                      onClick={() => setMapsExpanded(false)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted transition-colors"
                      aria-label="Schließen"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <iframe
                    src={mapsEmbedUrl}
                    width="100%"
                    height="100%"
                    style={{ border: 0, paddingTop: "49px" }}
                    loading="lazy"
                    title="Standort auf Google Maps (vergrößert)"
                    className="w-full h-full"
                  />
                </div>
              </div>
            )}

            {/* Öffnungszeiten Card */}
            <div className="relative overflow-hidden bg-primary/5 border border-primary/20 rounded-2xl p-5">
              <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center">
                  <Clock className="w-4 h-4 text-primary" />
                </div>
                <p className="font-bold text-foreground">Erreichbarkeit</p>
              </div>
              <p className="text-sm text-muted-foreground mb-3 leading-relaxed">
                {siteConfig.contact.hours}
              </p>
              <a
                href={`tel:${siteConfig.contact.phone.replace(/\s/g, "")}`}
                className="inline-flex items-center gap-2 text-base font-bold text-primary hover:underline"
              >
                <Phone className="w-4 h-4" />
                {siteConfig.contact.phoneDisplay}
              </a>
            </div>

            {/* WhatsApp Quick Contact */}
            <a
              href={`https://wa.me/${siteConfig.contact.phone.replace(/\D/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 p-4 rounded-2xl border border-green-200 bg-green-50 hover:bg-green-100 transition-colors group"
            >
              <div className="w-10 h-10 rounded-xl bg-green-500 flex items-center justify-center flex-shrink-0">
                <MessageCircle className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-bold text-green-800">WhatsApp schreiben</p>
                <p className="text-xs text-green-700">Schnelle Antwort garantiert</p>
              </div>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
