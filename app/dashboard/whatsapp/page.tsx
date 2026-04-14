"use client";

import { useState } from "react";
import useSWR from "swr";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  MessageSquare,
  Phone,
  Send,
  CheckCheck,
  Bell,
  Clock,
  Star,
  Zap,
  ArrowRight,
  Check,
  Image as ImageIcon,
  FileText,
  Calendar,
  Globe,
  Bot,
  Sparkles,
  TrendingUp,
  Users,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

// Quick Reply Templates
const quickReplies = [
  { id: "30min", label: "In 30 Min da", text: "Ich bin in ca. 30 Minuten bei Ihnen." },
  { id: "tomorrow", label: "Morgen", text: "Ich kann morgen vorbeikommen. Passt Ihnen vormittags oder nachmittags besser?" },
  { id: "offer", label: "Angebot folgt", text: "Vielen Dank für Ihre Anfrage. Ich erstelle Ihnen ein Angebot und sende es Ihnen zeitnah zu." },
  { id: "thanks", label: "Danke", text: "Vielen Dank für Ihren Auftrag! Bei Fragen melden Sie sich gerne." },
];

// Feature Phasen für Teaser
const featurePhases = [
  {
    phase: "Sofort verfügbar",
    badge: "MVP",
    badgeColor: "bg-green-100 text-green-700",
    features: [
      { icon: Bell, title: "Lead-Alert via WhatsApp", desc: "Sofortige Benachrichtigung bei neuen Anfragen", effect: "+40% schnellere Reaktion" },
      { icon: CheckCheck, title: "Auto-Bestätigung an Kunde", desc: "Professionelle Eingangsbestätigung automatisch", effect: "-20% Kundenabspringer" },
      { icon: Zap, title: "Quick-Reply Buttons", desc: "Vorgefertigte Antworten mit einem Klick", effect: "+15% Effizienz" },
      { icon: ImageIcon, title: "Foto-Empfang", desc: "Kundenfotos direkt im Lead-Datensatz", effect: "+25% bessere Diagnostik" },
      { icon: MessageSquare, title: "Chat-Verlauf im Dashboard", desc: "Alle Nachrichten zentral dokumentiert", effect: "+100% Dokumentation" },
    ],
  },
  {
    phase: "Standard Features",
    badge: "Phase 2",
    badgeColor: "bg-blue-100 text-blue-700",
    features: [
      { icon: Calendar, title: "Termin-Erinnerung", desc: "24h vor Termin automatische Erinnerung", effect: "-40% No-Shows" },
      { icon: Clock, title: "Status-Update 'unterwegs'", desc: "Kunde weiß, wann Sie ankommen", effect: "-60% Rückfragen" },
      { icon: Star, title: "Bewertungs-Anfrage", desc: "Nach Abschluss automatisch um Review bitten", effect: "+200% Google-Bewertungen" },
      { icon: Globe, title: "Mehrsprachigkeit", desc: "Automatische Übersetzung für internationale Kunden", effect: "+30% neue Märkte" },
    ],
  },
  {
    phase: "Premium Features",
    badge: "Phase 3",
    badgeColor: "bg-amber-100 text-amber-700",
    features: [
      { icon: FileText, title: "Angebots-Versand (PDF)", desc: "Angebote direkt via WhatsApp senden", effect: "+50% schnellere Konvertierung" },
      { icon: TrendingUp, title: "Rechnungs-Link", desc: "Zahlungslink direkt in WhatsApp", effect: "+180% schnellere Zahlung" },
      { icon: Calendar, title: "Kalender-Sync", desc: "Termin direkt im Kunden-Kalender", effect: "+25% Pünktlichkeit" },
      { icon: Bot, title: "AI-WhatsApp-Bot", desc: "24/7 automatische Qualifizierung", effect: "+400% Lead-Qualität" },
    ],
  },
];

// Mock Conversations (später aus DB)
const mockConversations = [
  {
    id: "1",
    name: "Thomas Meier",
    phone: "0170 123 4567",
    lastMessage: "Können Sie heute noch kommen?",
    time: "10:32",
    unread: 1,
    leadId: "lead-1",
    messages: [
      { from: "customer", text: "Hallo, ich habe einen Notfall. Stromausfall.", time: "10:28" },
      { from: "bot", text: "Ihre Anfrage wurde erfolgreich eingegangen. Ein Mitarbeiter wird sich kurzfristig melden.", time: "10:28" },
      { from: "customer", text: "Können Sie heute noch kommen?", time: "10:32" },
    ],
  },
  {
    id: "2",
    name: "Sandra Weber",
    phone: "0151 987 6543",
    lastMessage: "Danke für das Angebot!",
    time: "09:15",
    unread: 0,
    leadId: "lead-2",
    messages: [
      { from: "customer", text: "Ich brauche eine neue Elektroinstallation.", time: "08:50" },
      { from: "team", text: "Guten Morgen! Wir kommen gerne vorbei für eine kostenlose Besichtigung.", time: "09:00" },
      { from: "customer", text: "Danke für das Angebot!", time: "09:15" },
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════════════════
// TEASER COMPONENT - Für Kunden ohne WhatsApp Feature
// ═══════════════════════════════════════════════════════════════════════════════
function WhatsAppTeaser() {
  return (
    <div className="px-4 md:px-6 py-6 max-w-4xl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground font-heading">WhatsApp Business</h1>
            <p className="text-sm text-muted-foreground">Professionelle Kundenkommunikation</p>
          </div>
        </div>
      </div>

      {/* Hero Card */}
      <Card className="border-green-200 bg-gradient-to-br from-green-50 to-white mb-8 overflow-hidden">
        <CardContent className="p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-center gap-6">
            <div className="flex-1">
              <Badge className="bg-green-600 text-white mb-3">Jetzt verfügbar</Badge>
              <h2 className="text-2xl font-bold text-foreground mb-3">
                Mehr Aufträge durch WhatsApp
              </h2>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Reagieren Sie sofort auf Anfragen, automatisieren Sie Routine-Nachrichten und 
                steigern Sie Ihre Kundenzufriedenheit. WhatsApp ist der schnellste Weg zum Kunden.
              </p>
              <div className="flex flex-wrap gap-3 mb-6">
                <div className="flex items-center gap-2 text-sm text-green-700 bg-green-100 px-3 py-1.5 rounded-full">
                  <TrendingUp className="w-4 h-4" />
                  <span>+40% schnellere Reaktion</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-green-700 bg-green-100 px-3 py-1.5 rounded-full">
                  <Users className="w-4 h-4" />
                  <span>-20% Kundenabspringer</span>
                </div>
              </div>
              <Button size="lg" className="bg-green-600 hover:bg-green-700 gap-2">
                <Sparkles className="w-4 h-4" />
                WhatsApp-Feature anfragen
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
            <div className="hidden md:block w-48 h-48 bg-green-100 rounded-2xl flex items-center justify-center">
              <MessageSquare className="w-20 h-20 text-green-300" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Feature Phases */}
      <div className="space-y-6">
        {featurePhases.map((phase, phaseIdx) => (
          <Card key={phaseIdx} className="border border-border">
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-4">
                <Badge className={phase.badgeColor}>{phase.badge}</Badge>
                <h3 className="font-semibold text-foreground">{phase.phase}</h3>
              </div>
              <div className="grid md:grid-cols-2 gap-3">
                {phase.features.map((feature, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors"
                  >
                    <div className="w-9 h-9 rounded-lg bg-background flex items-center justify-center flex-shrink-0 border border-border">
                      <feature.icon className="w-4 h-4 text-green-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">{feature.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{feature.desc}</p>
                      <p className="text-xs text-green-600 font-medium mt-1">{feature.effect}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* CTA Footer */}
      <Card className="mt-8 border-dashed border-2 border-green-300 bg-green-50/50">
        <CardContent className="p-6 text-center">
          <h3 className="font-bold text-lg text-foreground mb-2">
            Bereit für professionelle WhatsApp-Kommunikation?
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            Kontaktieren Sie uns für ein Upgrade Ihres Pakets.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button variant="outline" className="gap-2">
              <Phone className="w-4 h-4" />
              Beratung anfragen
            </Button>
            <Button className="bg-green-600 hover:bg-green-700 gap-2">
              <Sparkles className="w-4 h-4" />
              Jetzt upgraden
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ACTIVE WHATSAPP COMPONENT - Für Kunden mit WhatsApp Feature
// ═══════════════════════════════════════════════════════════════════════════════
function WhatsAppActive() {
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [conversations] = useState(mockConversations);

  const selectedConv = conversations.find((c) => c.id === selectedConvId);
  const unreadCount = conversations.reduce((sum, c) => sum + c.unread, 0);

  const handleQuickReply = (text: string) => {
    setReply(text);
  };

  return (
    <div className="px-4 md:px-6 py-6 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground font-heading">WhatsApp</h1>
            <p className="text-sm text-muted-foreground">
              {unreadCount > 0 ? `${unreadCount} ungelesene Nachricht${unreadCount > 1 ? "en" : ""}` : "Alle Nachrichten gelesen"}
            </p>
          </div>
        </div>
        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
          <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse" />
          Verbunden
        </Badge>
      </div>

      {/* Main Content */}
      <div className="grid md:grid-cols-5 gap-4 flex-1 min-h-0">
        {/* Conversation List - 2/5 */}
        <Card className="md:col-span-2 border border-border overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b bg-muted/30">
            <p className="text-sm font-semibold text-foreground">Gespräche</p>
          </div>
          <div className="overflow-y-auto flex-1">
            {conversations.length === 0 ? (
              <div className="p-8 text-center">
                <MessageSquare className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">Keine Gespräche</p>
              </div>
            ) : (
              conversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => setSelectedConvId(conv.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-muted/40 transition-colors border-b border-border/50 text-left ${
                    selectedConvId === conv.id ? "bg-green-50" : ""
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-green-700">{conv.name.charAt(0)}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-foreground">{conv.name}</span>
                      <span className="text-[11px] text-muted-foreground">{conv.time}</span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">{conv.lastMessage}</p>
                  </div>
                  {conv.unread > 0 && (
                    <span className="w-5 h-5 bg-green-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center flex-shrink-0">
                      {conv.unread}
                    </span>
                  )}
                </button>
              ))
            )}
          </div>
        </Card>

        {/* Chat View - 3/5 */}
        <Card className="md:col-span-3 border border-border overflow-hidden flex flex-col">
          {selectedConv ? (
            <>
              {/* Chat Header */}
              <div className="flex items-center gap-3 px-4 py-3 border-b bg-muted/30">
                <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center">
                  <span className="text-sm font-bold text-green-700">{selectedConv.name.charAt(0)}</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold">{selectedConv.name}</p>
                  <p className="text-xs text-muted-foreground">{selectedConv.phone}</p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="gap-1 h-8 text-xs" asChild>
                    <a href={`tel:${selectedConv.phone}`}>
                      <Phone className="w-3.5 h-3.5" />
                      Anrufen
                    </a>
                  </Button>
                  <Button size="sm" variant="outline" className="h-8 text-xs" asChild>
                    <Link href={`/dashboard/kontakte/${selectedConv.leadId}`}>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </Button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-muted/10">
                {selectedConv.messages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.from === "customer" ? "justify-start" : "justify-end"}`}>
                    <div className={`max-w-[75%] px-3 py-2 rounded-xl text-sm leading-relaxed ${
                      msg.from === "customer"
                        ? "bg-card border border-border rounded-bl-sm"
                        : msg.from === "bot"
                        ? "bg-muted text-muted-foreground text-xs rounded-br-sm"
                        : "bg-green-600 text-white rounded-br-sm"
                    }`}>
                      <p>{msg.text}</p>
                      <p className={`text-[10px] mt-1 flex items-center gap-1 ${
                        msg.from === "customer" ? "text-muted-foreground" : 
                        msg.from === "bot" ? "text-muted-foreground" : "text-white/70"
                      }`}>
                        {msg.time}
                        {msg.from !== "customer" && <CheckCheck className="w-3 h-3" />}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Replies */}
              <div className="px-3 py-2 border-t bg-muted/30 flex gap-2 overflow-x-auto">
                {quickReplies.map((qr) => (
                  <Button
                    key={qr.id}
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs flex-shrink-0 hover:bg-green-50 hover:border-green-300"
                    onClick={() => handleQuickReply(qr.text)}
                  >
                    {qr.label}
                  </Button>
                ))}
              </div>

              {/* Input */}
              <div className="flex gap-2 p-3 border-t">
                <Input
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Antwort schreiben..."
                  className="flex-1 text-sm"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && reply.trim()) {
                      // TODO: Send message
                      setReply("");
                    }
                  }}
                />
                <Button 
                  size="icon" 
                  className="flex-shrink-0 bg-green-600 hover:bg-green-700"
                  disabled={!reply.trim()}
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-center p-8">
              <div>
                <MessageSquare className="w-12 h-12 text-muted-foreground/20 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground mb-1">Gespräch auswählen</p>
                <p className="text-xs text-muted-foreground/70">Wählen Sie links ein Gespräch aus</p>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Quick Actions Footer */}
      <div className="mt-4 flex flex-wrap gap-3">
        <Card className="flex-1 min-w-[200px] border border-border">
          <CardContent className="p-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center">
              <Bell className="w-4 h-4 text-blue-600" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-medium text-foreground">Lead-Alerts</p>
              <p className="text-[11px] text-muted-foreground">Sofort benachrichtigt werden</p>
            </div>
            <Badge variant="outline" className="text-[10px] bg-green-50 text-green-700 border-green-200">
              <Check className="w-3 h-3 mr-1" />
              Aktiv
            </Badge>
          </CardContent>
        </Card>
        <Card className="flex-1 min-w-[200px] border border-border">
          <CardContent className="p-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center">
              <Clock className="w-4 h-4 text-amber-600" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-medium text-foreground">Auto-Bestätigung</p>
              <p className="text-[11px] text-muted-foreground">Kunden automatisch informieren</p>
            </div>
            <Badge variant="outline" className="text-[10px] bg-green-50 text-green-700 border-green-200">
              <Check className="w-3 h-3 mr-1" />
              Aktiv
            </Badge>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN PAGE COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
export default function WhatsAppPage() {
  const { data: settingsData, isLoading } = useSWR("/api/tenant/settings", fetcher);
  
  // Prüfe ob WhatsApp Feature aktiv ist
  // Package "pro" oder "premium" ODER unipile_connected = true
  const settings = settingsData?.settings;
  const hasWhatsAppFeature = settings?.unipile_connected || 
    settings?.package === "pro" || 
    settings?.package === "premium";

  if (isLoading) {
    return (
      <div className="px-4 md:px-6 py-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-48" />
          <div className="h-64 bg-muted rounded" />
        </div>
      </div>
    );
  }

  // Zeige Teaser wenn kein WhatsApp Feature
  if (!hasWhatsAppFeature) {
    return <WhatsAppTeaser />;
  }

  // Zeige aktive WhatsApp UI
  return <WhatsAppActive />;
}
