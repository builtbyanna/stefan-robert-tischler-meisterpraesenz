"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Phone,
  MessageSquare,
  Clock,
  Zap,
  CheckCircle2,
  ChevronRight,
  Search,
  Filter,
  Inbox,
  Calendar,
  MapPin,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { siteConfig } from "@/lib/config";
import { cn } from "@/lib/utils";

interface Lead {
  id: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  service: string | null;
  urgency: string | null;
  status: string;
  message: string | null;
  problem_description: string | null;
  postal_code: string | null;
  city: string | null;
  desired_date: string | null;
  created_at: string;
  photos: string[];
}

const statusConfig = {
  new: { label: "Neu", color: "bg-blue-100 text-blue-800 border-blue-200" },
  contacted: { label: "Kontaktiert", color: "bg-yellow-100 text-yellow-800 border-yellow-200" },
  offer_sent: { label: "Angebot", color: "bg-purple-100 text-purple-800 border-purple-200" },
  won: { label: "Gewonnen", color: "bg-green-100 text-green-800 border-green-200" },
  lost: { label: "Verloren", color: "bg-gray-100 text-gray-600 border-gray-200" },
};

const urgencyConfig = {
  emergency: { label: "Notfall", icon: Zap, color: "text-red-600" },
  week: { label: "Diese Woche", icon: Clock, color: "text-orange-600" },
  flexible: { label: "Flexibel", icon: Calendar, color: "text-green-600" },
};

export default function AnfragenPage() {
  const router = useRouter();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("new");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const res = await fetch("/api/leads");
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const data = await res.json();
      setLeads(data.leads ?? []);
    } catch (error) {
      console.error("Failed to fetch leads:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      await fetch(`/api/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      setLeads((prev) =>
        prev.map((lead) => (lead.id === id ? { ...lead, status } : lead))
      );
    } catch (error) {
      console.error("Failed to update status:", error);
    }
  };

  const filteredLeads = leads
    .filter((lead) => {
      if (filter === "all") return true;
      if (filter === "urgent") return lead.urgency === "emergency";
      return lead.status === filter;
    })
    .filter((lead) => {
      if (!searchQuery) return true;
      const query = searchQuery.toLowerCase();
      return (
        lead.name?.toLowerCase().includes(query) ||
        lead.phone?.includes(query) ||
        lead.service?.toLowerCase().includes(query) ||
        lead.city?.toLowerCase().includes(query)
      );
    })
    .sort((a, b) => {
      // Notfälle zuerst, dann nach Datum
      if (a.urgency === "emergency" && b.urgency !== "emergency") return -1;
      if (b.urgency === "emergency" && a.urgency !== "emergency") return 1;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  const counts = {
    new: leads.filter((l) => l.status === "new").length,
    contacted: leads.filter((l) => l.status === "contacted").length,
    urgent: leads.filter((l) => l.urgency === "emergency" && l.status !== "won" && l.status !== "lost").length,
    all: leads.length,
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `vor ${diffMins} Min.`;
    if (diffHours < 24) return `vor ${diffHours} Std.`;
    if (diffDays < 7) return `vor ${diffDays} Tagen`;
    return date.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground font-heading flex items-center gap-2">
            <Inbox className="w-6 h-6" />
            Anfragen
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {counts.new} neue Anfragen warten auf Bearbeitung
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 mb-4">
        {[
          { key: "new", label: "Neu", count: counts.new },
          { key: "urgent", label: "Dringend", count: counts.urgent },
          { key: "contacted", label: "Kontaktiert", count: counts.contacted },
          { key: "all", label: "Alle", count: counts.all },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={cn(
              "px-4 py-2 rounded-xl text-sm font-medium transition-all",
              filter === tab.key
                ? "bg-primary text-primary-foreground"
                : "bg-muted/50 text-muted-foreground hover:bg-muted"
            )}
          >
            {tab.label}
            {tab.count > 0 && (
              <span className={cn(
                "ml-2 px-1.5 py-0.5 rounded-full text-xs",
                filter === tab.key ? "bg-primary-foreground/20" : "bg-background"
              )}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Suche nach Name, Telefon, Service oder Ort..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Anfragen Liste */}
      <div className="space-y-3">
        {filteredLeads.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground bg-card rounded-2xl border border-border">
            <Inbox className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">Keine Anfragen gefunden</p>
            <p className="text-sm mt-1">
              {filter === "new" ? "Alle neuen Anfragen wurden bearbeitet" : "Keine Ergebnisse für diesen Filter"}
            </p>
          </div>
        ) : (
          filteredLeads.map((lead) => {
            const urgency = urgencyConfig[lead.urgency as keyof typeof urgencyConfig];
            const status = statusConfig[lead.status as keyof typeof statusConfig] ?? statusConfig.new;
            const UrgencyIcon = urgency?.icon ?? Clock;

            return (
              <div
                key={lead.id}
                className={cn(
                  "bg-card rounded-2xl border border-border p-4 hover:shadow-md transition-all",
                  lead.urgency === "emergency" && lead.status === "new" && "ring-2 ring-red-200 border-red-200"
                )}
              >
                <div className="flex items-start gap-4">
                  {/* Avatar */}
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 font-bold text-lg",
                    lead.urgency === "emergency" ? "bg-red-100 text-red-700" : "bg-primary/10 text-primary"
                  )}>
                    {lead.name?.charAt(0)?.toUpperCase() ?? "?"}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-foreground">
                          {lead.name ?? "Unbekannt"}
                        </h3>
                        <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                          {urgency && (
                            <span className={cn("flex items-center gap-1", urgency.color)}>
                              <UrgencyIcon className="w-3.5 h-3.5" />
                              {urgency.label}
                            </span>
                          )}
                          <span>•</span>
                          <span>{formatDate(lead.created_at)}</span>
                          {lead.city && (
                            <>
                              <span>•</span>
                              <span className="flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {lead.postal_code} {lead.city}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                      <Badge variant="outline" className={status.color}>
                        {status.label}
                      </Badge>
                    </div>

                    {/* Service & Message */}
                    {lead.service && (
                      <p className="mt-2 text-sm font-medium text-foreground">
                        {lead.service}
                      </p>
                    )}
                    {(lead.problem_description || lead.message) && (
                      <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                        {lead.problem_description ?? lead.message}
                      </p>
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-2 mt-3">
                      {lead.phone && (
                        <Button
                          size="sm"
                          variant="default"
                          className="h-8 gap-1.5"
                          asChild
                        >
                          <a href={`tel:${lead.phone.replace(/\s/g, "")}`}>
                            <Phone className="w-3.5 h-3.5" />
                            Anrufen
                          </a>
                        </Button>
                      )}
                      {lead.phone && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 gap-1.5"
                          asChild
                        >
                          <a href={`https://wa.me/${lead.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener">
                            <MessageSquare className="w-3.5 h-3.5" />
                            WhatsApp
                          </a>
                        </Button>
                      )}
                      {lead.status === "new" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 gap-1.5"
                          onClick={() => updateStatus(lead.id, "contacted")}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Erledigt
                        </Button>
                      )}
                      <Link
                        href={`/dashboard/kontakte/${lead.id}`}
                        className="ml-auto flex items-center gap-1 text-sm text-primary hover:underline"
                      >
                        Details
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
