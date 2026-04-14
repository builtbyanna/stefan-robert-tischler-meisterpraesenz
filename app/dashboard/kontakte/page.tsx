"use client";

import { useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Phone,
  Search,
  MoreVertical,
  CheckCircle2,
  XCircle,
  MessageSquare,
  TrendingUp,
  AlertCircle,
  Clock,
  ChevronRight,
  Inbox,
} from "lucide-react";
import { Button } from "@/components/ui/button";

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

function formatTimeAgo(ts: string) {
  const diff = Date.now() - new Date(ts).getTime();
  const m = Math.floor(diff / 60000);
  const h = Math.floor(diff / 3600000);
  const d = Math.floor(diff / 86400000);
  if (m < 60) return `vor ${m} Min.`;
  if (h < 24) return `vor ${h} Std.`;
  return `vor ${d} Tag${d > 1 ? "en" : ""}`;
}

export default function KontaktePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [localUpdates, setLocalUpdates] = useState<Record<string, { status?: string }>>({});

  const { data, mutate } = useSWR("/api/leads", fetcher, { refreshInterval: 15000 });
  const rawLeads = data?.leads ?? [];
  const leads = rawLeads.map((l: typeof rawLeads[0]) => ({ ...l, ...localUpdates[l.id] }));

  const filteredLeads = leads.filter((lead: typeof leads[0]) => {
    const matchesSearch =
      (lead.name?.toLowerCase() ?? "").includes(searchQuery.toLowerCase()) ||
      (lead.phone ?? "").includes(searchQuery) ||
      (lead.service?.toLowerCase() ?? "").includes(searchQuery.toLowerCase());
    const matchesFilter = activeFilter === "all" || lead.status === activeFilter;
    return matchesSearch && matchesFilter;
  });

  const counts = {
    all: leads.length,
    new: leads.filter((l: typeof leads[0]) => l.status === "new").length,
    contacted: leads.filter((l: typeof leads[0]) => l.status === "contacted").length,
    qualified: leads.filter((l: typeof leads[0]) => l.status === "qualified").length,
    converted: leads.filter((l: typeof leads[0]) => l.status === "converted").length,
  };

  const updateStatus = async (id: string, status: LeadStatus) => {
    setLocalUpdates((prev) => ({ ...prev, [id]: { ...prev[id], status } }));
    try {
      await fetch(`/api/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      mutate();
    } catch {
      setLocalUpdates((prev) => { const n = { ...prev }; delete n[id]; return n; });
    }
  };

  const filters = [
    { key: "all", label: "Alle" },
    { key: "new", label: "Neu" },
    { key: "contacted", label: "Kontaktiert" },
    { key: "qualified", label: "Qualifiziert" },
    { key: "converted", label: "Gewonnen" },
  ];

  return (
    <div className="px-4 md:px-6 py-6 pb-24 md:pb-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-xl font-bold text-foreground font-heading">Alle Kontakte</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{counts.all} Kontakte gesamt</p>
        </div>
        {counts.new > 0 && (
          <Button variant="default" size="sm" asChild className="gap-2">
            <Link href="/dashboard/anfragen">
              <Inbox className="w-4 h-4" />
              {counts.new} neue Anfragen
            </Link>
          </Button>
        )}
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Name, Telefon oder Leistung suchen..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 bg-card"
        />
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 mb-5 overflow-x-auto pb-1 scrollbar-hide">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setActiveFilter(f.key)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
              activeFilter === f.key
                ? "bg-primary text-primary-foreground"
                : "bg-card border border-border text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            {f.label}
            {f.key !== "all" && counts[f.key as keyof typeof counts] > 0 && (
              <span className={`text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center ${
                activeFilter === f.key ? "bg-white/20" : "bg-muted-foreground/20"
              }`}>
                {counts[f.key as keyof typeof counts]}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Lead List */}
      <div className="space-y-2">
        {filteredLeads.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <MessageSquare className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">Keine Kontakte gefunden</p>
          </div>
        ) : (
          filteredLeads.map((lead: typeof leads[0]) => {
            const status = statusConfig[lead.status as LeadStatus] ?? statusConfig.new;
            const urgency = urgencyConfig[lead.urgency] ?? urgencyConfig.flexible;
            const UrgencyIcon = urgency.Icon;

            return (
              <div
                key={lead.id}
                className={`group flex items-center gap-3 p-4 rounded-xl border transition-all hover:shadow-sm ${
                  lead.status === "new"
                    ? "border-blue-200 bg-blue-50/40 hover:bg-blue-50"
                    : "border-border bg-card hover:bg-muted/30"
                }`}
              >
                <Link
                  href={`/dashboard/kontakte/${lead.id}`}
                  className="flex items-center gap-3 flex-1 min-w-0"
                >
                  {/* Avatar */}
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-primary">{lead.name?.charAt(0) ?? "?"}</span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-semibold text-foreground">{lead.name ?? "Unbekannt"}</span>
                      {lead.status === "new" && (
                        <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full border ${status.color} ${status.bg} ${status.border}`}>
                        {status.label}
                      </span>
                      <span className={`inline-flex items-center gap-1 text-[10px] font-medium ${urgency.color}`}>
                        <UrgencyIcon className="w-3 h-3" />
                        {urgency.label}
                      </span>
                      {lead.whatsapp_consent && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-green-700 font-medium">
                          <MessageSquare className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                      <span className="truncate">{lead.service ?? "-"}</span>
                      <span>•</span>
                      <span className="flex-shrink-0">{formatTimeAgo(lead.created_at)}</span>
                    </div>
                  </div>

                  <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                </Link>

                {/* Quick Actions */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      className="w-8 h-8 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-muted transition-all flex-shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <MoreVertical className="w-4 h-4 text-muted-foreground" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem onClick={() => updateStatus(lead.id, "contacted")}>
                      <Phone className="w-4 h-4 mr-2 text-amber-500" />
                      Als kontaktiert markieren
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => updateStatus(lead.id, "qualified")}>
                      <CheckCircle2 className="w-4 h-4 mr-2 text-purple-500" />
                      Qualifizieren
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => updateStatus(lead.id, "converted")}>
                      <TrendingUp className="w-4 h-4 mr-2 text-green-500" />
                      Als gewonnen markieren
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => updateStatus(lead.id, "lost")}
                      className="text-destructive focus:text-destructive"
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Als verloren markieren
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
