"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Phone,
  Mail,
  MessageSquare,
  CheckCircle2,
  XCircle,
  TrendingUp,
  AlertCircle,
  Clock,
  Camera,
  ChevronDown,
  Send,
  StickyNote,
  ArrowLeft,
  MapPin,
  Calendar,
  FileText,
  Image as ImageIcon,
  ExternalLink,
  MessageCircle,
  User,
  Bot,
} from "lucide-react";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

type LeadStatus = "new" | "contacted" | "qualified" | "converted" | "lost";

const statusConfig: Record<LeadStatus, { label: string; color: string; bg: string; border: string }> = {
  new: { label: "Neu", color: "text-blue-700", bg: "bg-blue-100", border: "border-blue-200" },
  contacted: { label: "Kontaktiert", color: "text-amber-700", bg: "bg-amber-100", border: "border-amber-200" },
  qualified: { label: "Qualifiziert", color: "text-purple-700", bg: "bg-purple-100", border: "border-purple-200" },
  converted: { label: "Gewonnen", color: "text-green-700", bg: "bg-green-100", border: "border-green-200" },
  lost: { label: "Verloren", color: "text-gray-600", bg: "bg-gray-100", border: "border-gray-200" },
};

const urgencyConfig: Record<string, { label: string; color: string; Icon: React.ElementType }> = {
  emergency: { label: "Notfall", color: "text-red-600", Icon: AlertCircle },
  week: { label: "Diese Woche", color: "text-amber-600", Icon: Clock },
  flexible: { label: "Flexibel", color: "text-green-600", Icon: CheckCircle2 },
};

function formatDate(ts: string) {
  return new Date(ts).toLocaleDateString("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatTimeAgo(ts: string) {
  const diff = Date.now() - new Date(ts).getTime();
  const m = Math.floor(diff / 60000);
  const h = Math.floor(diff / 3600000);
  const d = Math.floor(diff / 86400000);
  if (m < 60) return `vor ${m} Min.`;
  if (h < 24) return `vor ${h} Std.`;
  return `vor ${d} Tag${d > 1 ? "en" : ""}`;
}

export default function KontaktDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [noteInput, setNoteInput] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const { data, mutate, isLoading } = useSWR(`/api/leads/${id}`, fetcher);
  const lead = data?.lead;
  const chatMessages = data?.chatMessages ?? [];

  const updateStatus = async (status: LeadStatus) => {
    setIsSaving(true);
    try {
      await fetch(`/api/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      mutate();
    } finally {
      setIsSaving(false);
    }
  };

  const saveNote = async () => {
    if (!noteInput.trim()) return;
    setIsSaving(true);
    try {
      await fetch(`/api/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: noteInput.trim() }),
      });
      mutate();
      setNoteInput("");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="px-4 md:px-6 py-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-48" />
          <div className="h-64 bg-muted rounded-xl" />
        </div>
      </div>
    );
  }

  if (!lead) {
    return (
      <div className="px-4 md:px-6 py-6">
        <div className="text-center py-16">
          <p className="text-muted-foreground">Kontakt nicht gefunden</p>
          <Button variant="outline" className="mt-4" onClick={() => router.push("/dashboard/kontakte")}>
            Zurück zur Liste
          </Button>
        </div>
      </div>
    );
  }

  const status = statusConfig[lead.status as LeadStatus];
  const urgency = urgencyConfig[lead.urgency] ?? urgencyConfig.flexible;
  const UrgencyIcon = urgency.Icon;
  const photos = lead.photos ?? [];

  return (
    <div className="px-4 md:px-6 py-6 pb-24 md:pb-6">
      {/* Back Button */}
      <button
        onClick={() => router.push("/dashboard/kontakte")}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Zurück zu allen Kontakten
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header Card */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-xl font-bold text-primary">{lead.name?.charAt(0) ?? "?"}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h1 className="text-xl font-bold text-foreground mb-1">{lead.name ?? "Unbekannt"}</h1>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full border ${status.color} ${status.bg} ${status.border}`}>
                      {status.label}
                    </span>
                    <span className={`inline-flex items-center gap-1 text-xs font-medium ${urgency.color}`}>
                      <UrgencyIcon className="w-3.5 h-3.5" />
                      {urgency.label}
                    </span>
                    {lead.whatsapp_consent && (
                      <span className="inline-flex items-center gap-1 text-xs text-green-700 font-medium">
                        <MessageSquare className="w-3 h-3" />
                        WhatsApp erlaubt
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex flex-wrap gap-2 mt-5 pt-5 border-t border-border">
                <Button className="gap-2" asChild>
                  <a href={`tel:${lead.phone}`}>
                    <Phone className="w-4 h-4" />
                    Anrufen
                  </a>
                </Button>
                {lead.whatsapp_consent && (
                  <Button variant="outline" className="gap-2 border-green-300 text-green-700 hover:bg-green-50" asChild>
                    <a href={`https://wa.me/${lead.phone?.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">
                      <MessageSquare className="w-4 h-4" />
                      WhatsApp
                    </a>
                  </Button>
                )}
                {lead.email && (
                  <Button variant="outline" className="gap-2" asChild>
                    <a href={`mailto:${lead.email}`}>
                      <Mail className="w-4 h-4" />
                      E-Mail
                    </a>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Contact Details */}
          <Card>
            <CardContent className="p-6">
              <h2 className="text-sm font-semibold text-foreground mb-4">Kontaktdaten</h2>
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
                  <Phone className="w-4 h-4 text-primary flex-shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Telefon</p>
                    <p className="text-sm font-medium text-foreground">{lead.phone ?? "-"}</p>
                  </div>
                </div>
                {lead.email && (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
                    <Mail className="w-4 h-4 text-primary flex-shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground">E-Mail</p>
                      <p className="text-sm font-medium text-foreground">{lead.email}</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Request Details */}
          <Card>
            <CardContent className="p-6">
              <h2 className="text-sm font-semibold text-foreground mb-4">Anfrage-Details</h2>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-muted/40">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium mb-0.5">Leistung</p>
                  <p className="text-sm font-semibold text-foreground">{lead.service ?? "-"}</p>
                </div>
                <div className="p-3 rounded-xl bg-muted/40">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium mb-0.5">Dringlichkeit</p>
                  <p className="text-sm font-semibold text-foreground">{urgency.label}</p>
                </div>
                <div className="p-3 rounded-xl bg-muted/40">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium mb-0.5">Quelle</p>
                  <p className="text-sm font-semibold text-foreground">
                    {lead.source === "chat-widget" ? "Chat" : lead.source === "contact-form" ? "Kontaktformular" : lead.source ?? "-"}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-muted/40">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium mb-0.5">Eingegangen</p>
                  <p className="text-sm font-semibold text-foreground">{formatTimeAgo(lead.created_at)}</p>
                </div>
              </div>

              {/* Message */}
              {lead.message && (
                <div className="mt-4 p-4 rounded-xl bg-muted/40">
                  <div className="flex items-center gap-2 mb-2">
                    <FileText className="w-4 h-4 text-muted-foreground" />
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Nachricht</p>
                  </div>
                  <p className="text-sm text-foreground leading-relaxed">{lead.message}</p>
                </div>
              )}

              {/* Chat-Verlauf */}
              {chatMessages.length > 0 && (
                <div className="mt-4">
                  <div className="flex items-center gap-2 mb-3">
                    <MessageCircle className="w-4 h-4 text-muted-foreground" />
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Verlauf ({chatMessages.length} Nachrichten)
                    </p>
                  </div>
                  <div className="space-y-2 max-h-80 overflow-y-auto rounded-xl bg-muted/20 p-3">
                    {chatMessages.map((msg: { id: string; role: string; content: string; created_at: string }) => (
                      <div
                        key={msg.id}
                        className={`flex items-start gap-2 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
                      >
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                          msg.role === "user" ? "bg-primary/20" : "bg-muted"
                        }`}>
                          {msg.role === "user" ? (
                            <User className="w-3 h-3 text-primary" />
                          ) : (
                            <Bot className="w-3 h-3 text-muted-foreground" />
                          )}
                        </div>
                        <div className={`max-w-[80%] px-3 py-2 rounded-xl text-sm ${
                          msg.role === "user"
                            ? "bg-primary text-primary-foreground rounded-br-sm"
                            : "bg-card border border-border rounded-bl-sm"
                        }`}>
                          <p>{msg.content}</p>
                          <p className={`text-[10px] mt-1 ${
                            msg.role === "user" ? "text-primary-foreground/60" : "text-muted-foreground"
                          }`}>
                            {new Date(msg.created_at).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Photos */}
              {photos.length > 0 && (
                <div className="mt-4">
                  <div className="flex items-center gap-2 mb-3">
                    <ImageIcon className="w-4 h-4 text-muted-foreground" />
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Fotos ({photos.length})
                    </p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {photos.map((url: string, i: number) => (
                      <a
                        key={i}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative aspect-square rounded-lg overflow-hidden bg-muted group"
                      >
                        <img src={url} alt={`Foto ${i + 1}`} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <ExternalLink className="w-5 h-5 text-white" />
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status */}
          <Card>
            <CardContent className="p-5">
              <h2 className="text-sm font-semibold text-foreground mb-3">Status ändern</h2>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="w-full justify-between gap-2" disabled={isSaving}>
                    <span className={`inline-flex items-center gap-2 ${status.color}`}>
                      <span className={`w-2 h-2 rounded-full ${status.bg.replace("100", "500")}`} />
                      {status.label}
                    </span>
                    <ChevronDown className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-full" align="start">
                  {(Object.entries(statusConfig) as [LeadStatus, typeof statusConfig[LeadStatus]][]).map(([key, conf]) => (
                    <DropdownMenuItem key={key} onClick={() => updateStatus(key)}>
                      <span className={`w-2 h-2 rounded-full ${conf.bg.replace("100", "500")} mr-2`} />
                      {conf.label}
                      {key === lead.status && <CheckCircle2 className="w-3.5 h-3.5 ml-auto text-primary" />}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </CardContent>
          </Card>

          {/* Notes */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-3">
                <StickyNote className="w-4 h-4 text-muted-foreground" />
                <h2 className="text-sm font-semibold text-foreground">Notizen</h2>
              </div>
              {lead.notes && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 mb-3">
                  <p className="text-sm text-foreground leading-relaxed">{lead.notes}</p>
                </div>
              )}
              <div className="flex gap-2">
                <Textarea
                  placeholder="Notiz hinzufügen..."
                  rows={3}
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  className="text-sm resize-none"
                />
              </div>
              <Button
                size="sm"
                className="w-full mt-2 gap-2"
                onClick={saveNote}
                disabled={!noteInput.trim() || isSaving}
              >
                <Send className="w-4 h-4" />
                Notiz speichern
              </Button>
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-3">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <h2 className="text-sm font-semibold text-foreground">Zeitverlauf</h2>
              </div>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Anfrage eingegangen</p>
                    <p className="text-sm font-medium text-foreground">{formatDate(lead.created_at)}</p>
                  </div>
                </div>
                {lead.contacted_at && (
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground">Kontaktiert</p>
                      <p className="text-sm font-medium text-foreground">{formatDate(lead.contacted_at)}</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Meta Info */}
          <Card>
            <CardContent className="p-5">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium mb-2">Technische Infos</p>
              <div className="space-y-1.5 text-xs text-muted-foreground">
                <p>ID: <span className="font-mono">{lead.id}</span></p>
                {lead.page_url && (
                  <p className="truncate">Seite: {lead.page_url}</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
