"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";
import {
  Settings,
  MessageSquare,
  Bell,
  User,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  QrCode,
  Zap,
  Lock,
} from "lucide-react";

export default function SettingsPage() {
  const [whatsappConnected, setWhatsappConnected] = useState(false);
  const [showQrCode, setShowQrCode] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [emailNotif, setEmailNotif] = useState(true);
  const [whatsappNotif, setWhatsappNotif] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const sections = [
    {
      id: "profile",
      label: "Profil",
      icon: User,
      description: "Firmendaten & Kontakt",
    },
    {
      id: "whatsapp",
      label: "WhatsApp",
      icon: MessageSquare,
      description: "Verbindung einrichten",
      badge: !whatsappConnected ? "Nicht verbunden" : undefined,
    },
    {
      id: "notifications",
      label: "Benachrichtigungen",
      icon: Bell,
      description: "Neue Leads & Erinnerungen",
    },
    {
      id: "security",
      label: "Sicherheit",
      icon: Lock,
      description: "Passwort & Zugangsdaten",
    },
  ];

  return (
    <div className="px-4 md:px-6 py-6 space-y-6 max-w-2xl">
      <div>
        <h1 className="text-xl font-bold text-foreground font-heading">Einstellungen</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Passen Sie Ihr Dashboard an</p>
      </div>

      {/* Profil */}
      <Card className="border border-border shadow-sm">
        <CardHeader className="px-5 pt-5 pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <User className="w-4 h-4 text-primary" />
            Firmen-Profil
          </CardTitle>
          <CardDescription className="text-xs">Diese Daten werden im Chat Widget und auf der Website verwendet.</CardDescription>
        </CardHeader>
        <CardContent className="px-5 pb-5 space-y-4">
          <FieldGroup>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field>
                <FieldLabel htmlFor="company">Firmenname</FieldLabel>
                <Input id="company" defaultValue="Meisterbetrieb Müller" />
              </Field>
              <Field>
                <FieldLabel htmlFor="trade">Branche</FieldLabel>
                <Input id="trade" defaultValue="Elektro" />
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="phone-s">Telefonnummer</FieldLabel>
              <Input id="phone-s" type="tel" defaultValue="089 123 456 78" />
            </Field>
            <Field>
              <FieldLabel htmlFor="email-s">E-Mail</FieldLabel>
              <Input id="email-s" type="email" defaultValue="info@meisterbetrieb-mueller.de" />
            </Field>
          </FieldGroup>

          {/* Chat Widget Variant */}
          <div>
            <p className="text-sm font-medium text-foreground mb-2">Chat-Widget-Variante</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: "solid", label: "Premium Modern", desc: "Klares Design" },
                { key: "glass", label: "Glasmorphism", desc: "Premium Look" },
                { key: "minimal", label: "Minimal", desc: "Sehr dezent" },
              ].map((v) => (
                <button
                  key={v.key}
                  className="p-3 rounded-xl border border-border text-left hover:border-primary/50 hover:bg-primary/5 transition-all group"
                >
                  <p className="text-xs font-semibold text-foreground">{v.label}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{v.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* WhatsApp Integration */}
      <Card className="border border-border shadow-sm">
        <CardHeader className="px-5 pt-5 pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-green-600" />
                WhatsApp-Integration
                <Badge
                  variant="outline"
                  className={whatsappConnected ? "bg-green-100 text-green-700 border-green-200" : "bg-red-100 text-red-700 border-red-200"}
                >
                  {whatsappConnected ? "Verbunden" : "Nicht verbunden"}
                </Badge>
              </CardTitle>
              <CardDescription className="text-xs mt-1">
                Empfangen Sie Benachrichtigungen über neue Leads direkt per WhatsApp. Powered by Unipile.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          {!whatsappConnected ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-muted/40 space-y-3">
                <p className="text-sm font-medium text-foreground">So verbinden Sie WhatsApp:</p>
                <ol className="space-y-2 text-sm text-muted-foreground">
                  {[
                    "Klicken Sie auf 'QR-Code anzeigen'",
                    "Öffnen Sie WhatsApp auf Ihrem Handy",
                    "Tippen Sie auf Verknüpfte Geräte",
                    "Scannen Sie den QR-Code",
                  ].map((step, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>

              {showQrCode ? (
                <div className="flex flex-col items-center p-6 rounded-xl bg-white border border-border">
                  <div className="w-44 h-44 bg-muted rounded-xl flex items-center justify-center mb-3">
                    <QrCode className="w-20 h-20 text-muted-foreground/40" />
                  </div>
                  <p className="text-xs text-muted-foreground">QR-Code scannen mit WhatsApp</p>
                  <div className="flex items-center gap-1.5 mt-2">
                    <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
                    <span className="text-[11px] text-muted-foreground">Warte auf Verbindung...</span>
                  </div>
                  {/* Demo: simulate connection */}
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-3 text-xs"
                    onClick={() => { setWhatsappConnected(true); setShowQrCode(false); setWhatsappNotif(true); }}
                  >
                    Verbindung simulieren (Demo)
                  </Button>
                </div>
              ) : (
                <Button
                  className="w-full gap-2"
                  onClick={() => setShowQrCode(true)}
                >
                  <QrCode className="w-4 h-4" />
                  QR-Code anzeigen
                </Button>
              )}

              <p className="text-[11px] text-muted-foreground text-center">
                EU-Server, GDPR-konform &bull; Powered by Unipile &bull; 5 EUR/Monat
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-green-50 border border-green-200">
                <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-green-800">WhatsApp verbunden</p>
                  <p className="text-xs text-green-700">Bereit für Benachrichtigungen</p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="text-destructive border-destructive/30 hover:bg-destructive/5 text-xs"
                onClick={() => { setWhatsappConnected(false); setWhatsappNotif(false); }}
              >
                Verbindung trennen
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card className="border border-border shadow-sm">
        <CardHeader className="px-5 pt-5 pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Bell className="w-4 h-4 text-primary" />
            Benachrichtigungen
          </CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-5 space-y-4">
          {[
            {
              label: "E-Mail-Benachrichtigungen",
              desc: "Bei neuen Leads",
              value: emailNotif,
              onChange: setEmailNotif,
              icon: "📧",
            },
            {
              label: "WhatsApp-Benachrichtigungen",
              desc: whatsappConnected ? "Bei neuen Leads & Notfällen" : "Erst WhatsApp verbinden",
              value: whatsappNotif,
              onChange: setWhatsappNotif,
              disabled: !whatsappConnected,
              icon: "💬",
            },
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-muted/30">
              <div className="flex items-center gap-3">
                <span className="text-xl leading-none">{item.icon}</span>
                <div>
                  <p className="text-sm font-medium text-foreground">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </div>
              </div>
              <Switch
                checked={item.value}
                onCheckedChange={item.onChange}
                disabled={item.disabled}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Security */}
      <Card className="border border-border shadow-sm">
        <CardHeader className="px-5 pt-5 pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Lock className="w-4 h-4 text-primary" />
            Sicherheit
          </CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-5 space-y-4">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="current-pw">Aktuelles Passwort</FieldLabel>
              <Input id="current-pw" type="password" placeholder="••••••••" />
            </Field>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field>
                <FieldLabel htmlFor="new-pw">Neues Passwort</FieldLabel>
                <Input id="new-pw" type="password" placeholder="••••••••" />
              </Field>
              <Field>
                <FieldLabel htmlFor="confirm-pw">Bestätigen</FieldLabel>
                <Input id="confirm-pw" type="password" placeholder="••••••••" />
              </Field>
            </div>
          </FieldGroup>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex items-center justify-between">
        <Button onClick={handleSave} className="gap-2 min-w-[140px]">
          {saved ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              Gespeichert!
            </>
          ) : (
            <>
              <Zap className="w-4 h-4" />
              Änderungen speichern
            </>
          )}
        </Button>
        <p className="text-xs text-muted-foreground">Version 1.0.0</p>
      </div>
    </div>
  );
}
